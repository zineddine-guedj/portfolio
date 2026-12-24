# Zineddine Guedj portfolio

A finished one-page portfolio in plain HTML, CSS and JavaScript. No framework, no build step, no packages.
Keep the design and animation exactly as they are unless asked. Do not port it to React or another framework unless asked.

Product facts (audience, offer, languages, what the site may claim) are in [PRODUCT.md](PRODUCT.md).

## Design conventions

- **The work comes first.** Real sites, shown large, do more than a "Hi, I'm a developer" intro or a list of technologies.
- **The site has a character of its own.** It promises custom design, so looking like a template would undercut it.
- **It stays easy to use.** A business owner on their phone should understand the offer and find WhatsApp within seconds. Bold ideas can't get in the way of that.

## Run it
Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
The fonts (Macondo, Reem Kufi, Caudex, GFS Neohellenic) load from Google Fonts, so they need internet.

## Files
- `content.js`: the words. `ME` (name, bio, facts), `MENU`, `MY_PROJECTS`, `CONTACT` (also fills the footer), `SKILLS`, `LAYERS`, and `PROJECTS` (last section).
- `index.html`: page structure, plus the fixed text of the last section. Its footer links come from the contact details.
- `styles.css`: layout, type and the phone layout (`max-aspect-ratio: 9/10`).
- `star.js`: everything drawn on canvas. `GROUND` = background per section, `TILES` = star colours per section, `MENU_RED` = menu colour. `drawStar`, `drawGround` (colour change), `drawMenu`.
- `main.js`: scroll, menu, input and timing. `WIDE` and `TALL` hold the star's position and shape per section, for computers and phones.
- `icon.svg`: the "Z" in the browser tab. `icon.png` is the same logo for phone home screens.
- `zineddine-guedj-preview.jpg`: the picture shown when the link is shared. Its tags are in the head of `index.html`; the description there repeats `ME.bio`.

## How it works
- The stage is fixed; `#track` only gives the page its scroll length. Scroll position becomes a number from 0 to 5, one per section.
- Mouse and trackpad: the change follows the scroll. Touch: one swipe moves one section and the change plays on a timer (`step`, `go` and `jump` in `main.js`), whatever the swipe's speed or length.
- One star is drawn on a 2D canvas and changes shape between sections. The next colour opens through an eight-pointed star.
- Sections: Home (clay), Projects (green), Tools (cobalt), Demo (clay), Contact (honey), Work (clay).
- All-projects page: a seventh scene (index 6), reached only from "View more" or `#all-projects`, not by scrolling. `openList` and `closeList` in `main.js`; its list scrolls on its own.
- The menu has its own canvas. The star flies from the page into the menu, then into the chosen section.
- `prefers-reduced-motion` is respected: keep that working.

## Still to do
- `MY_PROJECTS` in `content.js`: the three are placeholders. Any number works: the first three show in the Projects section, all of them on the all-projects page.
- Last section: `PROJECTS` in `content.js` holds three kinds of work (Brand, Shop, App), still samples.
- French and Arabic versions: the site is in English only.
- `og:image` in `index.html`: needs the full web address once the site is online.

## After a change
Check a computer size (1440x900) and a phone size (390x844): all six sections, the all-projects page, the menu opening, hovering and choosing.
