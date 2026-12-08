// tools/shots.mjs — THROUGH: render the four screenshots.
//
// Serves game/ on localhost, screenshots each ?shot=1..4 with headless
// Chromium at exactly 1280x800, then converts the PNGs to JPEG (quality
// 88, the v2 pipeline's setting) under screenshots/. Also writes 300px
// downscales next to them for the mandatory small-size check.
//
// Usage: node tools/shots.mjs  (run from the repository root)
// Requires: python3 with PIL, and the Playwright Chromium binary in
// ~/.cache/ms-playwright (chromium-1187).

import { spawn, execFile } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const gameDir = join(repoRoot, "game");
const shotsDir = join(repoRoot, "screenshots");
const tmpDir = "/tmp/through-shots";
mkdirSync(tmpDir, { recursive: true });
mkdirSync(shotsDir, { recursive: true });

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1187/chrome-linux/chrome`;
const PORT = 8123;
const SHOTS = [
  [1, "01-cover.jpg"],
  [2, "02-buildup.jpg"],
  [3, "03-split.jpg"],
  [4, "04-fulltime.jpg"],
];

function run(cmd, args, opts = {}) {
  return new Promise((resolvePromise, rejectPromise) => {
    execFile(cmd, args, { ...opts, maxBuffer: 16 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) rejectPromise(new Error(`${cmd} ${args.join(" ")} failed: ${stderr || err.message}`));
      else resolvePromise(stdout);
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], {
  cwd: gameDir,
  stdio: "ignore",
});

async function waitForServer() {
  for (let i = 0; i < 30; i++) {
    try {
      await run("curl", ["-sf", `http://127.0.0.1:${PORT}/index.html`]);
      return;
    } catch {
      await sleep(300);
    }
  }
  throw new Error("local server did not come up");
}

try {
  if (!existsSync(CHROME)) throw new Error(`Chromium not found at ${CHROME}`);
  await waitForServer();
  for (const [id, file] of SHOTS) {
    const png = join(tmpDir, `shot${id}.png`);
    await run(CHROME, [
      "--headless=new", "--disable-gpu", "--no-sandbox",
      "--window-size=1280,800", "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--virtual-time-budget=4000",
      `--screenshot=${png}`,
      `http://127.0.0.1:${PORT}/index.html?shot=${id}`,
    ]);
    console.log(`shot ${id}: PNG captured`);
    const out = join(shotsDir, file);
    const downscale = join(tmpDir, file.replace(".jpg", "-300.jpg"));
    const py = [
      "from PIL import Image",
      `im = Image.open(${JSON.stringify(png)}).convert('RGB')`,
      `assert im.size == (1280, 800), im.size`,
      `im.save(${JSON.stringify(out)}, 'JPEG', quality=88, subsampling=2)`,
      `im.resize((300, 188), Image.LANCZOS).save(${JSON.stringify(downscale)}, 'JPEG', quality=88)`,
    ].join("\n");
    writeFileSync(join(tmpDir, "convert.py"), py);
    await run("python3", [join(tmpDir, "convert.py")]);
    console.log(`shot ${id}: ${file} written`);
  }
} finally {
  server.kill();
}
console.log("done");
