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
| `css/touch.css` | Phones and tablets only: bigger reading text, 44 px tap areas. `--read` (top of the file) sets how big the reading text gets on a phone, in screen px |
| `js/device.js` | Phones and tablets only (laptops skip it): detects the device, shows the "turn your phone sideways" nudge in portrait and pauses the site while it's up |
| `js/village-logic.js` | Maps, collision grids, sprites, scenes, dialogue, hot takes, the dojo game, and the `Village` class (state + handlers) |
| `js/village-view.js` | `renderVillage(v)`: the markup drawn from `Village.renderVals()` |
| `js/experience-menu.js` | The Experience menu (café → "Yes"). Its dishes are the `EXPERIENCE_MENU` array at the top: edit roles, dates and the ingredient bullets there |
| `js/projects-clipboard.js` | The Projects clipboard (garage → the mechanic with the clipboard). Its sheets are the `PROJECTS` array at the top: add an entry to add a project; the arrows follow on their own |
| `js/game-host.js` | `GameLogic` (state is applied immediately) and `GameHost` (the React component that runs it) |
| `js/main.js` | Mounts the game and handles window scaling |
| `assets/` | Art, sprite sheets and the resume PDF |

## Projects

Fill in `PROJECTS` at the top of `js/projects-clipboard.js`: `title`, `tagline` (short), `problem` and `fix` (a couple of sentences each; numbers come out in red, words in CAPITALS in bold), `hook` (the button at the bottom), and `link`. Until `link` is a real `https://` address the button reads "Click here to read" and does nothing; with the link in, it shows the `hook`, pulses, and opens the link in a new tab. An entry written as `{ job: "02", empty: true }` is a blank sheet with a pencil note: "The next project is still undergoing an overhaul. It'll be ready soon."

## Contact details

The email, LinkedIn link and resume used by the Contact Me station are in `CONTACT` near the top of `js/village-logic.js`.

## Test keys

The test keys are switched off: **G** (collision overlay in a scene), **P** (copies the map) and **U** (unlocks Whiskey in the dojo). Set `DEBUG_KEYS` to `true` near the top of `js/village-logic.js` to use them while editing.

## Testing phones and tablets

Phones are landscape-only (portrait shows a "turn your phone sideways" nudge); tablets too, unless they're naturally landscape.
Chrome's device mode only counts as a touch device below 768 px wide, so for wider phones and tablets add `?touch=1` to the
address (http://127.0.0.1:8420/?touch=1) to force touch mode. Laptops and desktops never run any of the touch code.
