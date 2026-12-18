# Play and Learn

A browser-based arcade and learning library. The home page loads the game and learning catalogues separately.

## Website structure

- `index.html` — home page and Games/Learning navigation.
- `games.json` — game catalogue.
- `learning.json` — learning-app catalogue.
- `games/<slug>/index.html` — independent game or learning-app page (where stored under `games/`).
- `.github/workflows/deploy-pages.yml` — the single GitHub Pages deployment workflow.

## Current games

The game list is maintained in `games.json`. Keep each game in its own folder and point its catalogue entry to that folder. Robot Rescue and Skyline Velocity X both use their local game folders.

## Current learning apps

The learning-app list is maintained in `learning.json`. Keep learning apps in this catalogue, separate from `games.json`.

## Add or update an entry

1. Create or update the app's own folder and `index.html`.
2. Add or update its entry in the appropriate JSON catalogue.
3. Use a relative path inside this repository; avoid external editor or preview URLs.
4. Validate the JSON and confirm the target file exists before publishing.

## Publish

GitHub Pages is deployed by the single workflow at `.github/workflows/deploy-pages.yml`. Configure Pages to use GitHub Actions in repository Settings → Pages.
