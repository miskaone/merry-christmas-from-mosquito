import { spawnSync } from "child_process";
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { frame } from "./frame";
const FF = process.env.FFMPEG ?? "ffmpeg";
const V = "Merry Christmas from Mosquito.mp4", SONG = process.env.SONG ?? "song.m4a", OUT = process.argv[2] ?? ".";
const ff = (a: string[]) => { const r = spawnSync(FF, a, { maxBuffer: 2 ** 30 }); return { out: r.stdout as Buffer, err: r.stderr.toString() }; };
console.log(ff(["-hide_banner", "-i", V]).err.split("\n").filter(l => /Duration|Stream/.test(l)).join("\n"));
const pcm = (f: string) => { const b = ff(["-v", "error", "-i", f, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]).out; return new Int16Array(new Uint8Array(b).buffer); };
const A = pcm(SONG), B = pcm(V);
console.log("audio seconds: song", A.length / 8000, "video", B.length / 8000);
for (const at of [20, 150, 285]) {
  let best = -2, lag = 0; const s = at * 8000, n = 16000;
  for (let k = -1600; k <= 1600; k++) { let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i += 2) { const x = A[s + i], y = B[s + i + k]; ab += x * y; aa += x * x; bb += y * y; } const c = ab / Math.sqrt(aa * bb); if (c > best) { best = c; lag = k; } }
  console.log(`audio offset at ${at}s: ${(lag / 8).toFixed(1)} ms, match ${best.toFixed(3)}`);
}
const d = ff(["-hide_banner", "-i", V, "-an", "-vf", "scale=320:-2,blackdetect=d=0.2:pix_th=0.08,freezedetect=n=0.0001:d=1", "-f", "null", "-"]).err;
console.log("black/frozen:", d.split("\n").filter(l => /black_start|freeze_start/.test(l)).map(l => l.replace(/^.*\] /, "")).join(" | ") || "none", "| frames", [...d.matchAll(/frame=\s*(\d+)/g)].pop()?.[1]);
const ts = [6.9, 17.8, 18.9, 33.6, 62.2, 76, 111, 134, 172, 184.3, 222, 236, 258, 284.2, 296.9], sheet = createCanvas(1920, 5 * 360), c = sheet.getContext("2d");
ts.forEach((t0, i) => {
  const f = Math.round(t0 * 30), raw = ff(["-v", "error", "-ss", `${f / 30 - 0.01}`, "-i", V, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgba", "-"]).out;
  const want = frame(f / 30).data(); let e = 0, n = 0; for (let k = 0; k < want.length; k += 68) { e += Math.abs(want[k] - raw[k]); n++; }
  console.log(`frame ${f} (${t0}s): mean red-channel difference ${(e / n).toFixed(1)} of 255`);
  const im = createCanvas(1920, 1080), q = im.getContext("2d"), id = q.createImageData(1920, 1080); id.data.set(raw); q.putImageData(id, 0, 0); c.drawImage(im, i % 3 * 640, Math.floor(i / 3) * 360, 640, 360);
});
writeFileSync(`${OUT}/final.png`, sheet.toBuffer("image/png"));
