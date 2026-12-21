import { spawn } from "child_process";
import { once } from "events";
import { mkdirSync, writeFileSync, rmSync } from "fs";
const FF = process.env.FFMPEG ?? "ffmpeg";
const SONG = process.env.SONG ?? "song.m4a";
const OUT = "Merry Christmas from Mosquito.mp4", TMP = ".render", N = 9, FPS = 30;
const run = (cmd: string, args: string[]) => new Promise<void>((ok, no) => spawn(cmd, args, { stdio: "inherit" }).on("exit", c => c ? no(new Error(`${cmd} exited ${c}`)) : ok()));
const [seg] = process.argv.slice(2);
const { frame, DUR } = await import("./frame");
const total = Math.ceil(DUR * FPS);
if (seg !== undefined) {
  const i = +seg, a = Math.floor(total * i / N), b = Math.floor(total * (i + 1) / N);
  const p = spawn(FF, ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "1920x1080", "-r", `${FPS}`, "-i", "-",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-threads", "2",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-video_track_timescale", "15360", `${TMP}/${i}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const done = once(p, "exit");
  for (let f = a; f < b; f++) if (!p.stdin.write(Buffer.from(frame(f / FPS).data()))) await once(p.stdin, "drain");
  p.stdin.end();
  const [code] = await done; process.exit(code ?? 1);
}
mkdirSync(TMP, { recursive: true });
const t0 = Date.now();
await Promise.all([...Array(N)].map((_, i) => run("bun", ["src/render.ts", `${i}`])));
writeFileSync(`${TMP}/list.txt`, [...Array(N)].map((_, i) => `file '${i}.mp4'`).join("\n"));
await run(FF, ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${TMP}/list.txt`, "-i", SONG, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
  "-metadata", "title=Merry Christmas from Mosquito", "-metadata", "artist=miskaone", "-movflags", "+faststart", OUT]);
rmSync(TMP, { recursive: true });
console.log(`${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${OUT}`);
