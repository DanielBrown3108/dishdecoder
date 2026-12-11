# Ghost Plate

Get a dish right at home: one you miss, one someone still makes (record it before it's gone), or a restaurant favourite. Describe it, cook the recipe, say what was off, and try again until it tastes right.

1. Describe the memory, add a photo if you have one, and rate how strong each flavor was.
2. Cook batch 1. Every ingredient is marked as from your memory, the photo, tradition, or a guess.
3. Taste it (or send it to the cook as a link so they can rate it on their phone) and say how close it was, nudge each flavor, and strike any ingredient that doesn't belong.
4. Each new batch changes only what you flagged, until it tastes right.

Also: tell it what to leave out (allergies), scale a recipe, switch between cups and grams, get a shopping list, send a recipe to someone, and back up your dishes to move phones.

Single-page app (`index.html`) using Puter.js for AI (no API keys). Styles are Tailwind, built ahead of time into `tw.css` so the page loads fast. After changing classes in `index.html`, rebuild it with:

```
npx tailwindcss@3 -i tw.src.css -o tw.css --minify
```

 Dishes are saved in the browser on your device (photos in IndexedDB). Use Back up / Load a backup on the home screen to keep them safe.

Backup AI: if someone's Puter allowance runs out, the app can switch to a small Cloudflare relay that uses Google Gemini. See `relay/README.md`.
