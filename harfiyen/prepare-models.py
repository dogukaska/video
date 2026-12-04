"""Prepare the pinned Duyu and Seda assets using Harfiyen's own converters."""

import argparse
import importlib.util
import shutil
import sys
import tempfile
import urllib.request
from pathlib import Path


DUYU_REVISION = "a9aa79751ea6e99c1e035fcb056318d5c1b67f13"
SEDA_REVISION = "032365c4fbe10411e3ae367b5f2e8eabb0711a82"


def download(repo, revision, files, cache):
    for remote_name, local_name in files.items():
        destination = cache / local_name
        if destination.is_file():
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        url = f"https://huggingface.co/{repo}/resolve/{revision}/{remote_name}"
        print(f"Downloading {repo}/{remote_name}", flush=True)
        temporary = None
        try:
            with urllib.request.urlopen(url, timeout=60) as response, tempfile.NamedTemporaryFile(
                dir=destination.parent, prefix=f".{destination.name}.", delete=False
            ) as out:
                temporary = Path(out.name)
                shutil.copyfileobj(response, out)
            temporary.replace(destination)
        finally:
            if temporary is not None:
                temporary.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkout", type=Path, help="pinned Harfiyen source checkout")
    parser.add_argument("cache", type=Path, help="cache for the two pinned model snapshots")
    args = parser.parse_args()
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("harfiyen_models", args.checkout / "scripts/prepare_models.py")
    upstream = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(upstream)

    duyu_cache = args.cache / DUYU_REVISION
    duyu_files = [*(f"int8/{name}" for name in upstream.DUYU_GRAPHS), "engine.json", "fbank.npz", "passes.npz", "spm.model"]
    download(upstream.DUYU_REPO, DUYU_REVISION, {name: name for name in duyu_files}, duyu_cache)
    upstream.prepare_duyu(duyu_cache)

    seda_cache = args.cache / SEDA_REVISION
    download(upstream.REPO, SEDA_REVISION, upstream.FILES, seda_cache)
    upstream.OUT.mkdir(parents=True, exist_ok=True)
    for original, converted in [
        ("encoder.int8.onnx", "encoder.webgpu.onnx"),
        ("final/encoder.int8.onnx", "encoder.final.webgpu.onnx"),
    ]:
        target = upstream.OUT / converted
        upstream.convert_matmul_integer(seda_cache / original, target)
        upstream.simplify_static(target)
        upstream.externalize_pad_mask(target)
    for name in ("decoder.onnx", "joiner.int8.onnx", "tokens.txt", "silero_vad.onnx"):
        shutil.copyfile(seda_cache / name, upstream.OUT / name)
    shutil.copyfile(seda_cache / "lm/rnnlm.int8.onnx", upstream.OUT / "rnnlm.int8.onnx")
    upstream.convert_fst(seda_cache / "lm/2gram.fst", upstream.OUT / "lodr.bin")
    upstream.write_config(seda_cache)
    upstream.prepare_formatter(seda_cache)


if __name__ == "__main__":
    main()
