# Merry Christmas from Mosquito

A cartoon music video about a Power Platform admin on Christmas Eve, starring Mosquito: an actual mosquito in a red hoodie, a Santa hat and a gold "M" chain.

[![Mosquito on stage with Santa, Mrs. Claus, Frosty and a mosquito choir](docs/poster.jpg)](https://github.com/miskaone/merry-christmas-from-mosquito/raw/main/video/merry-christmas-from-mosquito-720p.mp4)

**The video (4:58, with sound):**

- [720p, 51 MB](https://github.com/miskaone/merry-christmas-from-mosquito/raw/main/video/merry-christmas-from-mosquito-720p.mp4), in this repo under `video/`
- [1080p, 287 MB](https://github.com/miskaone/merry-christmas-from-mosquito/releases/download/v1.0/merry-christmas-from-mosquito-1080p.mp4), direct download from the [release page](https://github.com/miskaone/merry-christmas-from-mosquito/releases/latest) because it is over GitHub's file size limit

![Six scenes from the video](docs/scenes.jpg)

## How it works

There is no video editor, stock art or footage. Every frame is drawn by TypeScript: `frame(t)` takes a time in seconds and returns a finished 1920x1080 picture, using [`@napi-rs/canvas`](https://github.com/Brooooooklyn/canvas).

| File | What it does |
|---|---|
| `src/lyrics.ts` | Lyrics with start and end times |
| `src/prep.ts` | Finds the beat and loudness of the song and times each word, then writes `src/data.json` |
| `src/kit.ts` | Colors, easing, drawing helpers and the characters |
| `src/props.ts` | Trees, sleighs, server racks, windows, snow |
| `src/scenes.ts` | Every shot, and the list of when each one starts |
| `src/frame.ts` | Puts a shot, the camera and the captions together |
| `src/render.ts` | Renders nine pieces in parallel and adds the song |
| `src/check.ts` | Checks the finished file for sync, black frames and picture match |
| `timing/` | Word times from on-device speech recognition |

## Render it yourself

You need a Mac (it uses the built-in Phosphate, Avenir Next Condensed and Snell Roundhand fonts), [Bun](https://bun.sh) and ffmpeg with libx264.

The song is not stored separately. Download the 1080p video from the release and pull the audio out of it:

```bash
ffmpeg -i merry-christmas-from-mosquito-1080p.mp4 -vn -c copy song.m4a
```

Then install and render:

```bash
bun install && bun run render
```

To preview single moments without rendering, give times in seconds. This writes `sheet0.png`:

```bash
bun run sheet "17.8,76,226.5"
```

Set `FFMPEG` or `SONG` to use a different ffmpeg or audio file.

## Credits

Song: "Merry Christmas from Mosquito" by miskaone. Animation code written with Claude Code.
