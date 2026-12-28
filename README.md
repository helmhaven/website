# helmhaven.app

The website of [Helmhaven](https://github.com/helmhaven/helmhaven).

Plain HTML, CSS and JavaScript in `public/`. Cloudflare puts every change on `main` online by itself.

- `public/index.html`: the page
- `public/demo.js`: the parts that can be pressed, with made-up data
- `public/roadmap/`: what works and what's next
- `public/demo/`: the full demo. It's built from the app's own code, so don't change it here. Everything in it runs in the visitor's browser
- `public/_headers`: what browsers may load, which is only this site's own files

To see it on your own computer: `python3 -m http.server -d public`, then open `http://localhost:8000`.

The font is [Inter](https://github.com/rsms/inter), under the SIL Open Font License (`public/fonts/inter-license.txt`).

Helmy, the character, is not open source. All rights to him are reserved: his pictures and 3D model may not be used anywhere else.
