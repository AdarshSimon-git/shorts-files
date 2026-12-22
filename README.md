# Free design files

A download page for the files from my YouTube Shorts, easy to use on a phone. It's front end only.

- Every file is stored in a **GitHub release**. The Download buttons link straight to it, so the file goes from GitHub to the visitor's device.
- GitHub counts every download of a release file. `stats.html` reads those counts from GitHub's public API and adds them up. One person downloading twice counts twice.
- Nothing else is tracked: no cookies and no analytics.

## Add a project or a new version

1. Make a release with its files, for example:
   `gh release create ball-mouse-v2 ball.stl stick.stl stickers_A4.pdf --repo AdarshSimon-git/shorts-files --title "3D mouse files v2"`
2. Add the project to `projects.json`, or change its `tag`. Each file's `name` must match the file name in the release exactly.
3. Push. GitHub Pages updates in about a minute.

A new tag starts counting from zero, so keep the old release up to keep its counts.

## Pictures

`tools/thumbs.py` draws a preview picture of an STL (needs numpy and opencv-python):
`python tools/thumbs.py ../camera-ball-mouse/ball.stl img/ball.png`

## Try it locally

`python -m http.server 8877 --directory downloads-site`, then open http://localhost:8877.
