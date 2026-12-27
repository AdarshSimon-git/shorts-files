# Free design files

Live at https://files.opensourceeng.com (the `files` CNAME record in Squarespace DNS points to adarshsimon-git.github.io; the `CNAME` file here tells GitHub Pages the address).

A download page for the files from my YouTube Shorts, easy to use on a phone. It's front end only.

- Every file is stored in a **GitHub release**. The Download buttons link straight to it, so the file goes from GitHub to the visitor's device.
- GitHub counts every download of a release file. `stats.html` reads those counts from GitHub's public API and adds them up. One person downloading twice counts twice.
- Nothing else is tracked: no cookies and no analytics.

## Add a project or a new version

1. Make a release with its files, for example:
   `gh release create ball-mouse-v2 spacemouseV1.stl stickers_A4.pdf --repo AdarshSimon-git/shorts-files --title "3D mouse files v2"`
2. Add the project to `projects.json`, or change its `tag`. Each file's `name` must match the file name in the release exactly.
3. Push. GitHub Pages updates in about a minute.

A new tag starts counting from zero, so keep the old release up to keep its counts.

## Upload files without touching the code

A project with an `upload` entry (`{"repo": ..., "tag": ...}`) lists every file in that GitHub release by itself:
pictures (png, jpg, webp) join the project's picture strip, everything else becomes a Download button named after the file
(`outer_knob.step` shows as "Outer knob", with "STEP file" under it). The stats page counts those downloads too.

The knob project uses release `knob-v1`: add or remove files at
https://github.com/AdarshSimon-git/shorts-files/releases/edit/knob-v1 (drag them into the box, then Update release).
The site picks them up within 10 minutes (sooner for a new visitor).

## Pictures

Each project's pictures are the `images` list in `projects.json`, shown in that order. Visitors swipe through them (or drag with a mouse, or tap the arrows on the sides). No captions are shown.

To change a picture, put the file in `img/` (a photo of the real print works well) and point `src` at it:

```json
"images": [
  { "src": "img/ball-photo.jpg", "alt": "The printed ball in my hand", "caption": "The real thing" },
  { "src": "img/spacemouseV1.png", "alt": "The ball model", "caption": "SpaceMouse V1" }
]
```

- Pictures fill a square frame with no borders, so crop the edges of a non-square picture; keep the subject in the middle. Around 1200 px wide is plenty; keep photos under about 300 KB so the page stays quick on mobile data.
- `alt` describes the picture for screen readers. `caption` is optional and only used when `alt` is missing.
- An empty list shows no picture.

`tools/thumbs.py` draws a preview picture of an STL (needs numpy and opencv-python):
`python tools/thumbs.py ../camera-ball-mouse/spacemouseV1.stl img/spacemouseV1.png`

## Try it locally

`python -m http.server 8877 --directory downloads-site`, then open http://localhost:8877.
