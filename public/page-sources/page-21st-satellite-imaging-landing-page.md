# Earth Limb Landing

Live demo: https://kedhar-components.pages.dev/#earth-limb-landing

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

The template is `src/components/ui/earth-limb-landing.tsx`; `src/App.tsx` renders it.
React + Vite + Tailwind CSS v4.

License: MIT. Author: Kedhareswer Naidu (https://kedhar.pages.dev).

---

A complete home page for an Earth-imaging satellite company, shown the way its own
fleet sees the planet.

**The hero is the limb of the Earth from low orbit.** One fragment shader draws an
ocean under fbm cloud decks, sun glint, the terminator and a thin, physical
atmosphere: a hairline of Rayleigh blue, white haze and an amber dawn line. The view
rides with one satellite. Its ground point holds still in the frame, its ground track
runs along the limb, and its label shows where it is over the ground right now, while
the Earth turns slowly beneath it. Other satellites cross the frame when they are
really there. Hover, focus or tap any of them for its plane, sensor, ground point,
daylight or eclipse, and its next pass over your city.

**It runs on a real orbit model.** Circular sun-synchronous orbits, sidereal time
and the sun's position place all 18 satellites from the clock. The same model drives
the rest of the page:

- **Live strip.** Fleet size, a countdown to the next pass over your city (chosen
  from your time zone, never from a location prompt, and changeable), scenes imaged
  since midnight UTC, and the archive.
- **Use cases.** A tablist (arrow keys work) with a drag-to-compare on each one:
  true colour against NDVI, radar, short-wave infrared, or a later date with the
  changes outlined. Drag it, or focus the handle and use the arrow keys.
- **The spacecraft.** An isometric line drawing projected from the satellite's real
  proportions, with numbered parts, specs and two calls to action.
- **Ground-track map.** Every satellite on a flat map with the next 30 minutes of its
  track, the night side shaded, the sun overhead and your cities marked. Satellites are
  buttons with a tooltip; the same positions are one click away as a list.
- **Archive.** A scroll-snap carousel with previous and next buttons.
- **Tasking form.** Area (a city or coordinates), date window, product, use and
  email. It shows the earliest collection for that place and sensor (optical waits
  for daylight, radar does not), validates inline, and has sending, error and
  success states.
- **Footer.** An imagery band fading into a deep navy sitemap, a newsletter form
  and legal links.

The header sticks, turns solid as you scroll, and becomes a full-screen menu on
phones (focus is kept inside, Escape closes it).

## Usage

```tsx
import EarthLimbLanding from "@/components/ui/earth-limb-landing"

export default function Page() {
  return <EarthLimbLanding />
}
```

Everything is a prop with a working default: `brand`, `tagline`, `kicker`,
`headline`, `lede`, `cta`, `secondaryCta`, `nav`, `utility`, `accent`, `preset`
(`"day"`, the default, rides a morning optical plane over sunlit ocean; `"dawn"` rides
the dawn-dusk radar plane along the terminator), `theme` (`"dark"` by default, or `"light"` / `"system"`, for the pages below
the hero; the hero is always space), `themeToggle` (off by
default), `planes`, `fleet`, `featuredPlane`, `cities`, `imagesPerDay`, `archiveStat`,
`labels`, `statement`, `rhythm` (the facts under the statement), `card`, `uses`,
`usesTitle`, `spacecraft`, `rosterTitle`, `archive`, `archiveTitle`, `tasking`,
`footer` (with `footer.band`, the imagery strip on top), `swath` (the strip between
the use cases and the spacecraft), `photo` (a photo of the limb to use instead of
the rendered one), `seed` and `height` (a definite length, default `100svh`).

The spacecraft name and the footer default to your `brand`, and the footer's
Solutions column lists your `uses`. `sections` picks what renders below the hero,
for example `sections={["stats", "uses", "tasking", "footer"]}`. The full list is
`stats`, `intro`, `uses`, `fleet`, `archive`, `tasking` and `footer`.

`onTask(request)` and `onSubscribe(email)` receive the form data. Return `false`,
throw, or reject to show the error state.

Images are generated (farmland and NDVI, a flood in radar, a burn scar in
short-wave infrared, a container port with ships in optical and radar, a
construction site before and after, a beach before and after a storm, dunes, salt
ponds). Pass `image` / `compareImage` on a use case, `image` on an
archive story, or `card.image` to use your own pictures instead.

`demo-light.tsx` shows light pages under the same hero. `demo-dawn.tsx` shows the same page as a maritime imaging company: the dawn view, a
coral accent, dark pages, its own fleet of twelve, port cities, use cases, spacecraft
and footer.

## Notes

- No dependencies beyond React. No fonts, no network requests unless you pass image
  URLs.
- The limb repaints ten times a second on a real GPU, inside a pixel budget that
  drops below 1x on very large screens. On a software renderer, or with reduced
  motion, it paints once and holds a finished frame. Without WebGL a CSS limb takes
  its place.
- Under `prefers-reduced-motion` the satellites update every ten seconds, the
  compare does not wipe, and nothing else animates.
- The orbit model is honest but simple (circular orbits, no perturbations). Replace
  `fleet` and `planes` with your own constellation.


MIT License

Copyright (c) 2026 Kedhareswer Naidu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
