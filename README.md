# SHUBH WORLD

An original browser-based 3D open-world driving/action sandbox. It uses only procedural geometry and original materials—no GTA assets, characters, map data, or audio.

## Play

Open `index.html` through a local web server (the Three.js module is loaded from a public CDN):

```sh
npm run dev
```

Then open `http://localhost:4173`.

## Controls

- **WASD / Arrow keys** — move, drive, steer
- **E** — enter or leave the closest vehicle
- **F** — open / close the vehicle-summon phone
- **Space** — action: fire a non-lethal pulse while driving; it raises wanted level
- **Mouse drag** — orbit camera
- **Mobile** — on-screen movement, enter, phone, and action buttons

## MVP features

- Third-person character and camera
- Enterable, drivable cars and moving ambient traffic
- City blocks, streets, buildings, player mansion, garage, police station, military base, tank and helicopter props
- Vehicle delivery phone, money HUD, wanted stars, police pursuit, and race checkpoints
- Responsive touch controls

## Limitations

This is a compact, single-player MVP. It has simple collision avoidance, stylized procedural visuals, and no multiplayer, missions database, sound, persistence, interiors, destructible objects, or licensed real-world vehicles.
