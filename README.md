# Ghost Plate

Get a dish right at home: one you miss, one someone still makes (record it before it's gone), or a restaurant favourite. Describe it, cook the recipe, say what was off, and try again until it tastes right.

1. Describe the memory, add a photo if you have one, and rate how strong each flavor was.
2. Cook batch 1. Every ingredient is marked as from your memory, the photo, tradition, or a guess.
3. Taste it (or send it to the cook as a link so they can rate it on their phone) and say how close it was, nudge each flavor, and strike any ingredient that doesn't belong.
4. Each new version changes only what you flagged, until it tastes right. Simple feedback (more heat, less sweet, crossing something out) is handled on the phone with no AI. Written notes go to the AI, which only sends back what changed.

Also: tell it what to leave out (allergies), scale a recipe, switch between cups and grams, get a shopping list, send a recipe to someone, and back up your dishes to move phones.

Single-page app (`index.html`). The AI (Google Gemini) runs through your own small Cloudflare relay with a daily cap, so there's no key in the app and nobody needs an account. Until `RELAY_URL` is set, the AI is off and quick changes from ratings still work. Styles are Tailwind, built ahead of time into `tw.css` so the page loads fast. After changing classes in `index.html`, rebuild it with:

```
npm install && npm run css
```

 Dishes are saved in the browser on your device (photos in IndexedDB). Use Back up / Load a backup on the home screen to keep them safe.

Setting up the AI relay: see `relay/README.md`.

## Recipe collections

If a dish has a name (and no written notes), version 1 comes from free recipe collections, with no AI:

- [TheMealDB](https://www.themealdb.com): dishes from 195 countries. Uses the free test key `1`, which is meant for development and testing; buy a supporter key before a public launch and put it in `MEALDB`.
- [Wikibooks Cookbook](https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents): thousands of recipes from around the world, shared under CC BY-SA 4.0. The app credits and links the original on the recipe and in anything sent from it.

- Wikibooks recipe books in German, French, Spanish, Italian, Portuguese and Dutch (CC BY-SA 4.0). Searched only when the English sources have nothing, using the dish's name in that language when Wikidata knows it.
- [MyMemory](https://mymemory.translated.net) translates those recipes into English: free, no account, about 5,000 characters a day per internet connection. Translated once and stored with the dish. If it's used up, the recipe shows in its own language with a "Translate it" button (try again later) and an "Open in Google Translate" link. Note: people on the same mobile network can share one connection address, and so one allowance.
- [Wikidata](https://www.wikidata.org): not recipes, but it knows dishes by their names in many languages and local spellings (CC0). If nothing matches, the app asks Wikidata for the dish's other names (Benachin is jollof rice) and searches again.

The collections are asked at once and the closest name match wins. Vague names (like just "chicken") are not matched.

## Turning it into a phone app

The site is built to be wrapped as an iPhone and Android app with Capacitor, without a rewrite:

- Fonts and styles are stored with the app, and `sw.js` keeps the website working offline.
- Links people send (rating links, answers) always point at the website, so the person receiving one doesn't need the app.
- If an answer link opens in the browser instead of the app, the page offers "Copy this answer", and the dish has a "Got their answer? Paste it here" box.
- The AI goes through the relay, which accepts the app's origins as well as the website.
- Sharing uses the phone's own share sheet when the Capacitor Share plugin is installed.

When it's time (needs a computer; a Mac for iPhone):

```
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios @capacitor/share
npm run app:add      # copies the site into www/ and creates android/ and ios/
npm run app:sync     # after each change
```

Set your own `appId` in `capacitor.config.json` before the first build; it can't change after publishing.


