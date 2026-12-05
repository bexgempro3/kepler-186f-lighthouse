#!/usr/bin/env node
import * as fs from "node:fs";
import * as path from "node:path";
import { spawn } from "node:child_process";
import { loadPlaywright, openFilmPage, parseSize, startServer } from "./cinecode/_page.mjs";

function parseArgs(argv) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      const isBool = !next || next.startsWith("--");
      flags[k] = isBool ? true : next;
      if (!isBool) i++;
    } else {
      pos.push(a);
    }
  }
  return { flags, pos };
}

async function main() {
  const { flags, pos } = parseArgs(process.argv.slice(2));
  const filmDir = path.resolve(pos[0] || ".");
  const outPath = path.resolve(flags.out || path.join(filmDir, "out/chunk.mp4"));
  const fps = Math.max(1, Number(flags.fps || 24));
  const { width, height } = parseSize(flags.size || "1280x720");
  const startFrame = Math.max(0, Number(flags["start-frame"] || 0));
  const endFrame = Number(flags["end-frame"] || 0);
  const crf = String(flags.crf || 22);
  const preset = String(flags.preset || "fast");

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const playwright = loadPlaywright(filmDir);
  const srv = await startServer(filmDir);
  const ctx = await openFilmPage(playwright, srv.url, {
    width,
    height,
    angle: flags.angle || "swiftshader",
    query: flags.q || "",
  });

  try {
    const dur = await ctx.page.evaluate(() => Number(window.DUR));
    const totalFrames = Math.max(1, Math.ceil(dur * fps));
    const finalEnd = endFrame > 0 ? Math.min(totalFrames, endFrame) : totalFrames;
    console.log(`Rendering frames [${startFrame}, ${finalEnd}) of ${totalFrames} -> ${outPath}`);

    const ff = spawn(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-framerate",
        String(fps),
        "-c:v",
        "mjpeg",
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        preset,
        "-crf",
        crf,
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        outPath,
      ],
      { stdio: ["pipe", "inherit", "inherit"] }
    );

    const closed = new Promise((resolve, reject) => {
      ff.on("error", reject);
      ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
    });

    for (let f = startFrame; f < finalEnd; f++) {
      await ctx.page.evaluate(async (sec) => {
        await window.render(sec);
      }, f / fps);
      if (ctx.getFatal()) throw ctx.getFatal();
      const jpg = await ctx.page.screenshot({ type: "jpeg", quality: 92 });
      if (!ff.stdin.write(jpg)) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
    }
    ff.stdin.end();
    await closed;
  } finally {
    await ctx.close();
    await srv.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
