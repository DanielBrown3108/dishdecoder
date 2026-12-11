# Ghost Plate relay (backup AI)

When someone's free Puter allowance runs out, the app asks this relay instead. The relay asks Google Gemini using your key. The key lives in Cloudflare, never in the app or this repo.

## Set it up (works on a phone)

1. Open https://raw.githubusercontent.com/DanielBrown3108/dishdecoder/main/relay/worker.js, select all, copy.
2. Go to https://dash.cloudflare.com and make a free account.
3. Workers & Pages > Create > Create Worker. Name it `ghostplate-relay`. Tap Deploy.
4. Tap Edit code. Delete what's there, paste the copied code, tap Deploy.
5. Go back to the worker > Settings > Variables and Secrets > Add.
   Type: Secret. Name: `GEMINI_KEY`. Value: your Google AI Studio key. Save / Deploy.
6. Optional daily cap (recommended): Storage & Databases > KV > Create, name it `ghostplate-limits`.
   Then the worker > Settings > Bindings > Add > KV namespace. Variable name: `LIMITS`, pick `ghostplate-limits`.
   The cap is 150 answers a day for everyone together. Change it with a plain variable named `DAILY_CAP`.
7. Copy the worker address (looks like `https://ghostplate-relay.yourname.workers.dev`) and put it in `RELAY_URL` near the top of the script in `index.html`.

## Keep it safe

- Use a fresh key. Don't paste it anywhere except step 5.
- Leave billing off for that key's Google project, so the worst case is the free limit running out, never a bill.
- The relay only answers requests from the Ghost Plate site (set by `ALLOWED_ORIGINS`), only up to the daily cap, and only short recipe requests.
