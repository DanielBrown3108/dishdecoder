# Ghost Plate

Get a dish right at home: one you miss, one someone still makes (record it before it's gone), or a restaurant favourite. Describe it, cook the recipe, say what was off, and try again until it tastes right.

1. Describe the memory, add a photo if you have one, and rate how strong each flavor was.
2. Cook batch 1. Every ingredient is marked as from your memory, the photo, tradition, or a guess.
3. Taste it (or send it to the cook as a link so they can rate it on their phone) and say how close it was, nudge each flavor, and strike any ingredient that doesn't belong.
4. Each new version changes only what you flagged, until it tastes right. Simple feedback (more heat, less sweet, crossing something out) is handled on the phone with no AI. Written notes go to the AI, which only sends back what changed.

Also: tell it what to leave out (allergies), scale a recipe, switch between cups and grams, get a shopping list, send a recipe to someone, and back up your dishes to move phones.

Single-page app (`index.html`) using Puter.js for AI (no API keys). Styles are Tailwind, built ahead of time into `tw.css` so the page loads fast. After changing classes in `index.html`, rebuild it with:

```
npm install && npm run css
```

 Dishes are saved in the browser on your device (photos in IndexedDB). Use Back up / Load a backup on the home screen to keep them safe.

Backup AI: if someone's Puter allowance runs out, the app can switch to a small Cloudflare relay that uses Google Gemini. See `relay/README.md`.

## Turning it into a phone app

The site is built to be wrapped as an iPhone and Android app with Capacitor, without a rewrite:

- Fonts and styles are stored with the app, and `sw.js` keeps the website working offline.
- Links people send (rating links, answers) always point at the website, so the person receiving one doesn't need the app.
- If an answer link opens in the browser instead of the app, the page offers "Copy this answer", and the dish has a "Got their answer? Paste it here" box.
- Inside the app, the AI goes through the relay first (Puter's sign-in pop-up and upgrade screen aren't a good fit for app stores). The relay accepts the app's origins.
- Sharing uses the phone's own share sheet when the Capacitor Share plugin is installed.

When it's time (needs a computer; a Mac for iPhone):

```
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios @capacitor/share
npm run app:add      # copies the site into www/ and creates android/ and ios/
npm run app:sync     # after each change
```

Set your own `appId` in `capacitor.config.json` before the first build; it can't change after publishing.

