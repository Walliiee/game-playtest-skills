# Does an optional view load at startup?

First check the agreed loading boundary. A static dependency may be intentional. Open the production build at the intended entry, inspect its initial scripts, styles and preload links, then open the panel. Compare with the same route on the unchanged revision. Use the actual browser network and performance tools to measure timing.

## Optional manifest check

This local helper uses Node.js 20+ and a [Vite build manifest](https://vite.dev/guide/backend-integration.html). It reads JSON and never imports the game. Keep project manifests and output paths private. For a different bundler, inspect the equivalent static and dynamic dependencies using its tools.

From this skill folder, try the [fictional manifest](../examples/manifest.json).

```sh
node scripts/trace-startup.mjs examples/manifest.json start.html assets/offers.css
node scripts/trace-startup.mjs examples/manifest.json start.html assets/hud.css
```

The first command reports a dynamic route and exits 0. Two optional panels can load the same helper. The script prints one example route. Seeing the shop in the path does not exclude a second route through the workshop. The second reports a static route and exits 1. The HUD is an intentional positive control. In a disposable copy add `"imports": ["offers"]` to the HUD object and rerun the offers command. A static route now wins, even with both dynamic routes still present.

Use the [script](../scripts/trace-startup.mjs) on one complete manifest at a time. Pass the entry **key** and exact output **path** from that build. Identify a stylesheet by the view's selector in the emitted CSS. Check all matching files. Filenames can change when rebuilding. Exit 2 means missing or invalid input, a dangling reference, or no route from this entry. Treat these as inconclusive.

A dynamic route can still execute immediately. The script follows only `imports` and `dynamicImports` to chunk files and their `css` lists. It cannot see runtime fetches, inline code, HTML preloads, service workers or bytes folded into another chunk. Validate the built page and player experience separately. Keep deterministic import checks next to the game.
