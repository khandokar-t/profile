# Khandokar Tanvir Rahman · portfolio (version 4)

A static website, ready for GitHub Pages. No build step.

| Page | What it is |
|---|---|
| `index.html` | Home. Opens with a guide sign ("Hi, I am…"), then a square intersection: click it and the 3D intersection builds itself, with cars, SUVs, pickups, vans, trucks and a bus that follow each other and signal their turns. The signal serves four stages, and each stage opens one section: Education, Research Projects, Work Experience and Skills. The ring-barrier diagram at the bottom picks a stage, and the LED message sign shows what the signal is doing. "Run pre-timed tour" steps through the stages on its own. The mouse wheel also steps through them. |
| `tour.html` | The guided tour: thirteen stops in time order, from Bangladesh in 2017 to today. Each stop has a category sign, the details and an animation; some stops have several views. A landscape strip at the bottom follows the journey (rickshaw, plane, bus). Mouse wheel, Next/Back, arrow keys, swipe, the timeline on the left or the stops on the strip. |
| `cv.html` | The plain, printable CV, including conference papers, the MDOT technical report and the poster. |
| `404.html` | "Road closed" page for broken links. |

## The tour stops
1. Bangladesh (globe) · 2. BUET (truss solved as a truck crosses) · 3. Crash forecasting paper · 4. Capstone plan · 5. Waterbus thesis and paper (waterway map, three views) · 6. Indetechs (evidence pipeline) · 7. Lecturer · 8. The move to WMU (great-circle route) · 9. Work zones for Michigan DOT (17 sites, field sensors and video, observed speeds and demand, a cell transmission model of road user cost) · 10. ITE student chapter (Safe System layers) · 11. Design award: turbo roundabout (crash history, failure to yield, the design, results; the full poster opens in a viewer) · 12. Downtown Kalamazoo video audit (method illustration) · 13. Contact.

## Edit the content
The home page cards, the CV page and the profile links come from **`js/content.js`**. The tour's text is in `tour.html`, one `<section class="scene">` per stop. The tour animations are in `js/scenes-a.js` (stops 1–8, 10 and 13) and `js/scenes-b.js` (stops 9, 11 and 12).

## Add your profile links
In `js/content.js`, fill in the `links` block, for example:

```js
links: {
  github: "https://github.com/your-name",
  scholar: "https://scholar.google.com/citations?user=...",
  researchgate: "https://www.researchgate.net/profile/...",
  orcid: "https://orcid.org/0000-0000-0000-0000",
  linkedin: "https://www.linkedin.com/in/..."
}
```
Empty links show a "coming soon" message instead of a broken link.

## Publish on GitHub Pages
The contents of this folder go at the root of the `profile` repository, branch `main`. GitHub Pages serves them at `https://<your-username>.github.io/profile/`.

## Notes
- The opening animation plays once per browser tab. Coming back from another page goes straight to the finished intersection.
- External resources: three.js r128 from cdnjs (3D scene), country outlines (Natural Earth, via the world-atlas package) from jsDelivr (globes), and fonts from Google Fonts. Without a connection the globe still shows its grid, the cities and the route.
- Maps are drawn from approximate latitude and longitude points (the waterway, the Michigan work zone sites placed by route and county), so they are simplified maps, not surveys.
- The work zone values come from MDOT final report SPR-1774. The roundabout numbers come from the poster; its yearly crash bars are read from the poster's chart. The Kalamazoo stop illustrates the method only and shows no study results.
- With "reduce motion" turned on, the animations show still frames.
- `assets/` holds the poster (PDF and a WebP for the viewer) and the favicon.
