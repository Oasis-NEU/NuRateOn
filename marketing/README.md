# Marketing

`NURateOn-promo-68s.mp4` is a 68-second vertical promo (1080×1920, 30 fps, with music). The feed
posts in it are samples and are labelled that way on screen.

## Rebuild it

The video is rendered frame by frame from `promo-source/index.html`, which exposes
`window.render(t)`. The music is an original score synthesised by `promo-source/music.mjs`, with
no samples or licensed audio. The food photos are CC0 or public-domain images from Openverse;
their credits are in `front-end/src/data/foodPhotos.js`.

From `promo-source/`, with `playwright-core` installed and Google Chrome available:

```sh
node render.mjs frames 30 68     # writes frames/f00000.jpg … f02039.jpg
node music.mjs                   # writes music.wav
ffmpeg -framerate 30 -i frames/f%05d.jpg -i music.wav -map 0:v -map 1:a \
  -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 18 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  -shortest NURateOn-promo-68s.mp4
```

`node render.mjs stills 9 25 58.5` renders single frames for checking, and
`node render-range.mjs 30 <from> <to>` re-renders a range of frames after a small edit.
