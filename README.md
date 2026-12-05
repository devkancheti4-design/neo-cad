# Neo CAD

**Design rooms of modular furniture and show them to a customer before anything is built.**
Fifteen ready rooms, a customer brief that arranges the room live, exploded views where every
panel is identifiable, six finishes, and a price request — all rendered from the same panels the
factory will cut.

**Live demo:** https://devkancheti4-design.github.io/neo-cad/ — access code `NEO-2026`
(or open `?key=NEO-2026`).

**Free prototype (no code, no sign-up):** https://devkancheti4-design.github.io/neo-cad/free/ — one page:
the live viewer, all fifteen rooms, finishes, open / take apart / assemble / tour, live cutting-list numbers.
Link straight to a room with its id, e.g. [`/free/#kids`](https://devkancheti4-design.github.io/neo-cad/free/#kids).
Source: [`free/index.html`](free/index.html).

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-2f5cff)](LICENSE) [![Commercial licence](https://img.shields.io/badge/commercial%20use-paid%20licence-f59e0b)](COMMERCIAL-LICENSE.md)
[![Engine](https://img.shields.io/badge/engine-Cupboard%20CAD-2f5cff)](https://github.com/devkancheti4-design/cupboard-cad)

Neo CAD is the presentation and room-design layer. Rendering, catalogue, cutting lists, nesting
and pricing come from the open-source [Cupboard CAD](https://github.com/devkancheti4-design/cupboard-cad)
engine (MIT), embedded through its `?embed=1` mode and driven over `postMessage`.

## What a customer can do

- Pick one of fifteen rooms (bedrooms, kitchens, living, dining, dressing, office, foyer, bar).
- Orbit all the way round, zoom in to the edge-banding, tap any door to open it.
- **Extend the space**: drag the blue dots on the floor; the furniture stays exactly where it is.
- **Brief**: bed size, minimalist style, units to leave out → "Arrange it for me" places the bed
  footprint, grows the room if needed, switches units off and changes the finish.
- Replace any unit's design with any other catalogue style of the same size; switch units on/off;
  choose from six finishes.
- **Take it apart**: every panel, door and drawer flies out; tap one to see what it is, its size,
  laminate and edge-banding. **Watch it assemble.** Cinematic tour.
- See live panel count, square feet and board count; request a price (custom, per room).

## Design your own rooms

Rooms live in [`rooms.js`](rooms.js). A room is a size and a list of catalogue units placed
against the back, left or right wall:

```js
{id:"guest", name:"Guest Bedroom", blurb:"…", W:3600, D:3600, units:[
  {type:"wardrobe", style:"Walnut Classic",    fmt:"2400 · 4 door + loft",         wall:"back",  off:0,   label:"Wardrobe"},
  {type:"dresser",  style:"Sage Matte · Arch", fmt:"900 · floating · arch mirror", wall:"right", off:600, label:"Dressing unit"}
]}
```

`type` is an engine unit type (`wardrobe`, `sliding`, `overhead`, `tall`, `tv`, `crockery`,
`dresser`, `bookshelf`, `shoe`, `kitchen`). `style` and `fmt` are catalogue names exactly as
shown in the engine's gallery (or `"/regex/"`). `off` is the offset along the wall in mm.
`extend:false` makes a fixed layout (kitchens). Add a `rooms/<id>.jpg` thumbnail (1200×750) for
the room rail — the engine can render one for you: open the embed, post `{cmd:"room", def}` and
call `window.__cc.gl.snapshot(1600,1000)`.

To list every style and format the engine knows, post `{cmd:"catalogue"}` to the embed; it
replies with `{event:"catalogue", types:[{id, label, styles, formats}]}`.

## Engine messages used

| to the engine | effect |
|---|---|
| `{cmd:"room", id}` / `{cmd:"room", def}` | build a built-in or custom room |
| `{cmd:"finish", id}` | apply a finish to every unit |
| `{cmd:"units", on:[bool…]}` | switch units on/off |
| `{cmd:"restyle", index, style}` | replace one unit's design |
| `{cmd:"brief", brief:{bed, minimal, exclude, include, finish}}` | arrange the room from a brief |
| `{cmd:"extend", w, d}` | grow the floor plate |
| `{cmd:"doors", open}` · `{cmd:"explode", on}` · `{cmd:"assemble"}` · `{cmd:"tour", on}` · `{cmd:"reset"}` | actions |

The engine answers with `{event:"ready"}`, `{event:"stats", stats}` (units, panels, sq ft, boards,
room size, bed, per-unit pieces with available styles) and `{event:"select", item}` when a panel is
tapped in the exploded view.

## Run it

Any static server; nothing to build.

```bash
python3 -m http.server 4181 --directory .
```

For local development the page uses an engine on `http://localhost:4180/` (run the Cupboard CAD
repo there); when hosted it uses the engine's GitHub Pages build. Change `ENGINE` in `neo.js` to
point anywhere else.

Access codes are in `ACCESS_CODES` in `neo.js`. The gate is a convenience for client previews,
not security. The request form posts to a Netlify Forms endpoint (`FORM_ENDPOINT`); point it at
your own.

## Deploy

Push to `main`: GitHub Pages serves the repository root. Room images are plain files in `rooms/`.

## Contributing

Rooms, finishes, copy and motion are all welcome as pull requests (contributions are accepted under the same licence). Keep rooms to modular
furniture (the point is that everything shown can be cut); beds and sofas are shown as footprints
on the floor, not modelled.

## License

**Free for non-commercial use** under the [PolyForm Noncommercial License 1.0.0](LICENSE) — personal,
educational and research use, including designing rooms for yourself.

**Business use requires a paid commercial licence** — showrooms, dealers, factories, designers and
anyone showing rooms to customers or selling what they quote. See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md)
for the terms and how to obtain one.

The engine ([Cupboard CAD](https://github.com/devkancheti4-design/cupboard-cad)) stays MIT.
