TRUE LOVE TESTER — browser conversion

Open index.html in a modern browser. No build step or server is required.

Files:
- index.html: page structure
- style.css: layout and visual styling
- script.js: LoveLogic calculation, result messages, session cache, themes, animation

Font:
The Roblox project uses the Fredoka One family. This version loads Fredoka One from Google Fonts, so an internet connection is needed for the exact font. If offline use is required, place a licensed Fredoka One .woff2/.ttf file in this folder and change the stylesheet to use @font-face.

Porting notes:
- Roblox DataStoreService is intentionally omitted. Pair results are cached for the current browser session only.
- The original server roll used a 55% random component blended with the deterministic LoveLogic base (45%). That behaviour is retained; a player's Roblox UserId is unavailable on a standalone site, so the deterministic LoveLogic salt uses the names' hashes.
- Game passes, badges, Roblox teleportation, RemoteEvents, Discord webhook calls and player identity are Roblox-only integrations and are not reproduced. Their dependencies have been removed.
- The promo tile Play button opens https://vyzone.dev in a new tab. Replace assets/promo-image.svg with your own image (keep the same filename, or update the img src in index.html).
- Themes, name input, percentage count-up, result text and confetti work locally.
