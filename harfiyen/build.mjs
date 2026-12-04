import { spawnSync } from "node:child_process";
import { cp, lstat, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const upstream = "https://github.com/ozcancelik/harfiyen.git";
const commit = "d7baa4ba9d0c0f9c7ad9c847efbe8efc20161098";
const base = "/video/harfiyen/studyo/";
const distributionFiles = [
  "assets", "brand", "models", "index.html", "sw.js",
  "favicon-16.png", "favicon-32.png", "icon-512.png", "apple-touch-icon.png",
];
const modelDependencies = [
  "numpy==2.5.5", "onnx==1.23.2", "onnxruntime==1.32.0",
  "onnxsim==0.8.1", "protobuf==7.36.2", "sentencepiece==0.2.3",
];

function run(command, args, cwd, env = process.env) {
  const result = spawnSync(command, args, { cwd, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.signal || result.status}`);
}

async function pathInfo(path) {
  try { return await lstat(path); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

async function build(output) {
  const previous = await pathInfo(output);
  if (previous) {
    const knownBuild = previous.isDirectory() && await pathInfo(join(output, "sw.js")) && await pathInfo(join(output, "index.html"));
    if (!knownBuild) throw new Error(`Refusing to replace a path that is not a Harfiyen build: ${output}`);
  }

  const temporary = await mkdtemp(join(tmpdir(), "harfiyen-build-"));
  const checkout = join(temporary, "upstream");
  let stage;
  let keepStage = false;
  try {
    run("git", ["init", checkout], temporary);
    run("git", ["fetch", "--depth=1", "--no-tags", upstream, commit], checkout);
    run("git", ["checkout", "--detach", "FETCH_HEAD"], checkout);
    run("git", ["apply", join(here, "upstream.patch")], checkout);

    const env = { ...process.env, VITE_HARFIYEN_MODEL_SET: "duyu-seda" };
    delete env.VITE_MODELS_BASE_URL;
    delete env.VITE_ORT_WASM_URL;
    run("npm", ["ci", "--ignore-scripts", "--cache", join(temporary, "npm-cache"), "--no-audit", "--no-fund"], checkout, env);
    run("npm", ["run", "typecheck"], checkout, env);

    const venv = join(temporary, "venv");
    let python = env.HARFIYEN_PYTHON;
    if (!python) {
      run("python3", ["-m", "venv", venv], temporary, env);
      python = process.platform === "win32" ? join(venv, "Scripts", "python.exe") : join(venv, "bin", "python");
      run(python, ["-m", "pip", "install", "--no-cache-dir", ...modelDependencies], temporary, env);
    }
    const modelCache = env.HARFIYEN_MODEL_CACHE ? resolve(env.HARFIYEN_MODEL_CACHE) : join(temporary, "model-cache");
    run(python, [join(here, "prepare-models.py"), checkout, modelCache], checkout, env);
    run(process.execPath, ["node_modules/vite/bin/vite.js", "build", `--base=${base}`], checkout, env);

    await mkdir(dirname(output), { recursive: true });
    stage = await mkdtemp(join(dirname(output), ".harfiyen-build-"));
    const next = join(stage, "next");
    const backup = join(stage, "previous");
    await mkdir(next);
    for (const name of distributionFiles) {
      await cp(join(checkout, "dist", name), join(next, name), { recursive: true });
    }
    if (previous) await rename(output, backup);
    try {
      await rename(next, output);
    } catch (error) {
      if (previous) {
        try { await rename(backup, output); }
        catch (restoreError) {
          keepStage = true;
          throw new AggregateError([error, restoreError], `Previous Harfiyen build kept at ${backup}`);
        }
      }
      throw error;
    }
    console.log(`Harfiyen built at ${output}`);
  } finally {
    await rm(temporary, { recursive: true, force: true });
    if (stage && !keepStage) await rm(stage, { recursive: true, force: true });
  }
}

if (process.argv.includes("--help")) {
  console.log("Usage: node harfiyen/build.mjs [output-directory]");
  console.log("Requires Node.js 24, Python 3.12 and Git. Optional: HARFIYEN_PYTHON for a Python environment with the pinned dependencies, and HARFIYEN_MODEL_CACHE to retain pinned model downloads.");
} else {
  await build(process.argv[2] ? resolve(process.argv[2]) : join(here, "studyo"));
}
