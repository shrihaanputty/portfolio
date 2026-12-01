# Shrihaan's Village

A pixel-art portfolio you walk around: About Me, Experience, Projects, Hot Takes, the Dojo and Contact Me.
It's a static site with no build step. React 18.3.1 is included in `js/vendor/`.

## Run it locally

```bash
python3 -m http.server 8420
```

Then open http://127.0.0.1:8420. Opening `index.html` straight from disk won't work, because browsers block its scripts on `file://`.

## Deploy

Upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages). There's nothing to build. Leave out `Village Map-project updated.zip`, which is the design export the site was built from.

## Where things live

| File | What it holds |
| --- | --- |
| `index.html` | Page shell, fonts and script order |
| `css/site.css` | Fits the 1920 × 1080 scene to the window and letterboxes it |
| `css/village.css` | All of the game's styles |
| `js/village-logic.js` | Maps, collision grids, sprites, scenes, dialogue, hot takes, the dojo game, and the `Village` class (state + handlers) |
| `js/village-view.js` | `renderVillage(v)`: the markup drawn from `Village.renderVals()` |
| `js/experience-menu.js` | The Experience menu (café → "Yes"). Its dishes are the `EXPERIENCE_MENU` array at the top: edit roles, dates and the ingredient bullets there |
| `js/game-host.js` | `GameLogic` (state is applied immediately) and `GameHost` (the React component that runs it) |
| `js/main.js` | Mounts the game and handles window scaling |
| `assets/` | Art, sprite sheets and the resume PDF |

## Before you publish

Contact details are still placeholders. Set them in `CONTACT` near the top of `js/village-logic.js`:

```js
const CONTACT = {
  EMAIL: "[your email]",
  LINKEDIN: "[your LinkedIn URL]",
  ...
};
```

Brownrice Capital's one-line description in `EXPERIENCE_MENU` (`js/experience-menu.js`) is still a placeholder.

The collision debug overlay is still switched on: pressing **G** in a scene opens it, and **P** copies the map. Turn it off in `onKey` in `js/village-logic.js` if visitors shouldn't be able to open it.
