# Wheek World redesign: handoff

This is the brief for the session that takes the art redesign from proof of concept to the whole game. It was written by the "Wheek World updates" session on branch `claude/determined-johnson-98i2hr`.

## The goal

Replace all of the game's current art with sprite sheets in Geoff's pastel-crayon style. That means the procedural guinea SVG, the emoji used as sprites, and the simple vector scenes. The game in `wheek/` must keep working exactly as it does today:
- the same hit boxes and tap targets;
- no animation overlap or clipping;
- every scene, mini-game and flow still works.

Fix anything that was already broken along the way.

## How the art is made

The flow has been proven on 7 sheets:
1. Generate each sheet in **Geoff's ChatGPT account**, through his browser, using the prompt template below. **Attach `src/01-turnaround-8.png` as the reference every time.** For a non-guinea asset, attach the matching reference instead.
2. Cut the sheet into frames:
   - Find the frames by connected components against the white background.
   - Sort them into rows by their centre y.
   - Line every frame up by its lowest point (the ground) and its horizontal centre.
3. Recolour by code instead of generating every coat (`tools/recolor.py`). Each pixel is softly sorted by colour distance into body yellow `(.94,.88,.69)`, white blaze `(.97,.96,.95)` or pink `(.95,.80,.80)`. The outline is found by darkness. Each group is repainted with a new colour, keeping the original lightness ratio so the crayon grain survives.
   - `tools/poses.py` adds a **keep mask**: colours that don't belong to the guinea are left as drawn (lettuce, tear, hearts, bandage, sick cheeks). That covers anything far from all three colours, green, or blue. Dark outline pixels are excluded from the keep mask so outlines still recolour.
4. Timing is done in code, not baked into the sheet. Geoff's preferences:
   - **Idle:** mostly still. A breath is rare and irregular, about 5 to 12 seconds apart. Blinks are random, 1.5 to 5 seconds apart, with an occasional double blink. Every guinea gets its own random timing.
   - **Popcorn hop:** the frames give the pose and code lifts the guinea along an arc. Hops come at random, 1.5 to 5 seconds apart, and are double about 35% of the time.
   - **Walk:** about 10 frames a second. Scale the guinea up as it moves down the screen (toward the camera) and draw characters in y order.

The tools are Python (PIL, numpy, scipy) and were written for previews. They expect `../recolor.py` next to them and the sheet in the working directory. The **game** needs the same logic in JavaScript on canvas:
- Recolour once when a coat loads.
- Cache the result per coat.
- Draw the frames from the cached sheet.

### Prompt rules that worked

- 3 rows of 6 frames per sheet works. A "mega sheet" with every cycle at once won't: ChatGPT's resolution caps at about 1500 pixels, and consistency falls apart.
- Every prompt must say all of these:
  - every frame the same size and scale;
  - each row on its own straight ground line;
  - evenly spaced, with clear white space between frames;
  - plain white background, no text, no shadows.
- Every prompt must include the colour rule:
  > Keep exactly the same flat colors as the reference: butter-yellow fur, white face blaze, pale pink feet and tongue, brown outline. No extra colors, no gradients.
- ChatGPT often draws near-duplicate frames, for example the last two eating frames, or landing and squash in the hop. Work around that in code: reuse frames, or add a small scale or squash.

### Template

> Using the attached character sheet as the exact character and art style, draw a sprite sheet with 3 rows of 6 frames each (18 frames total), read left to right. Row 1 … Row 2 … Row 3 … Every frame the same scale, each row on its own straight ground line, evenly spaced with clear white space between all frames. Keep the same flat colors as the reference: butter-yellow fur, white face blaze, pale pink feet and tongue, brown outline. No gradients. Plain white background, no text, no shadows.

## Butter: what's done (in `src/`)

| File | Contents |
|---|---|
| 01-turnaround-8 | 8 stills, 4×2: front, front-¾ R, side R, back-¾ R / back, back-¾ L, side L, front-¾ L |
| 02-walk-side-8 | 8-frame side walk facing right (subtle waddle). **Geoff picked this one.** A livelier version was **rejected**; don't use it. |
| 03-idle-blink-4 | front: neutral, breathe, blink, neutral |
| 04-popcorn-hop-6 | side: crouch, push off, rise, top, land, settle (the last two are nearly the same) |
| 05-walk-3dir-3x6 | row 1 side R (mirror for left), row 2 toward the camera (front), row 3 away (back). All three match. |
| 06-eat-sleep-faces-3x6 | row 1 eating lettuce, row 2 sleeping (barely breathes; add a swell in code), row 3 faces: happy ^^, surprised, sad with tear, sleepy or yawn, love (heart eyes and blush), sick (bandage and green cheeks) |
| 07-sit-swim-poses-3x6 | row 1 sitting sway (front), row 2 swim paddle (side R; clip the bottom under a water band), row 3: hanging from paws, rolled into a ball (side), shake-dry fluffed, big yawn, sneeze, begging |
| 00-ref-* | Geoff's original drawings. The host bunny is the black-outline one. **The carrot bunny is dropped.** |

## The game today

This is a summary of a full read-only audit. Verify the details in the code.

- **One guinea drawing for everything.** `guineaSVG()` in `js/guinea.js:107-195` draws a symmetric 200×198 front view. Nothing has a side or back view. "Flip" just mirrors that SVG, and the home facing class in `pet-anim.js:68` has no CSS behind it.
- **Characters move up and down the screen as well as sideways, all with the front view:**
  - Outings: `makeActor.walkTo` in `js/outings.js:66-73` sets facing only from dx. Park, café and beach scale characters by y.
  - World map: the "me" guinea in `ui-world.js:113,130`.
  - Farm: a top-down grid. The herd glides about and babies trail mom (`farm.js:100-113`, `.duckling`).
  - Conga Line: 4 directions (`conga-line.js:322,445-521`).
  - Bog Hop: 4 directions (`bog-hop.js:342,612`).
  - Popcorn Hop, Fart Rocket and Guinea Races use the flipped front view as a "side" view; Fart Rocket also rotates it.
  - Walking today is a CSS bob (`app.css:599-602`).
- **Faces and states are CSS classes on layered parts:**
  - Eyes: normal, happy, wow, sleepy, sad, blink, look left/right.
  - Mouth: normal, open, tongue. Cheeks puff when chewing and swell when stuffed.
  - About 30 CSS body animations: munch, chomp, stuffed, gulp, lick, sneeze, toot, shake-dry, groom, yawn, spin, popcorn, melt, nap, floaty, dancing, shine and more.
  - Squishy effects: zero-g, ghosty, rainbowfur, giant, tiny, goldfur, roar, hot, sour, toastpop.
  - Status: sick, pregnant (wider body), messy tufts, glitter, ghost glow.
  - Ages: baby and kid get bigger eyes and `growScale` 0.56 to 1.0; elders go grey with brows and lids; ancient guineas add a beard and glasses.
- **Customisation:**
  - 10 fur colours plus c2. Patterns: self, patches, dutch, himalayan, roan, brindle.
  - Hair (changes the outline): smooth, teddy, abyssinian, lionhead, peruvian, skinny.
  - Eyes: dark, ruby, blue. Mutants: golden, slime, ghost, rainbow, galaxy, disco. 7 dyes plus glitter.
  - About 60 outfits in 5 slots (hat, face, neck, back, feet), in `data.js` and `outfits2.js`. Layer order is in `guinea.js:163-194`.
  - Power auras come from `powers.js`.
- **Scenes:**
  - Home hutch: wallpapers, floors and rugs are CSS; about 37 decor items are emoji; there's a squishy shelf and buddy guineas.
  - Farm: a top-down 6-column grid. All structures are emoji; crops are 🌱 then the crop emoji; plus 💩.
  - World map: one SVG with 11 front-facing buildings, the secret flag tree and Lucky Hollow (prize wheel and wishing well).
  - Outings each have their own SVG art: park, café, beach, arcade, and the walk-there street.
- **NPCs are emoji** (`data.js` NPCS/COURIERS). Idea from Geoff: the host bunny plays every NPC role in different outfits.
- **Other characters:** 32 squishies (`art-legacy.js`), slimes, 22 mini-games in `games/` (most reuse guinea poses), animals (ducks, gulls, crab, rat, cat, skunk).

## What's still to make, in order

1. **Butter:** the remaining states that aren't covered yet:
   - groom or lick;
   - toot;
   - being petted (head tilt);
   - pregnant (wider; may be doable in code);
   - messy fur;
   - baby (its own base: bigger head and eyes).

   ¾ diagonal walks are optional. **Default to 4 directions.**
2. **Hair types:** teddy, abyssinian, lionhead, peruvian, skinny, and baby. For each one, a turnaround plus walking in 3 directions, then poses as needed.
3. **Patterns:** Dutch and patches. Recommended: generate pattern versions of the main sheets only, and get Geoff's OK before doing the rest. Colours always come from recolouring.
4. **Outfits:** draw each outfit **alone** as a 3-view sheet (front, side, back), then pin it in code to head, back, neck or feet anchors on every frame. Track the anchors with the walk bob, for example via the eye position or the top of the silhouette.
5. **Farm** (this is the most emoji-heavy screen):
   - tiles (grass, soil, fence);
   - 5 crops × 4 growth stages;
   - homes, shops, hay rack, fountain, fun items and decor, all drawn from one consistent slightly-above view;
   - poop and golden poop.
6. **World map:** 11 buildings and the background. **Outings:** a background and a prop sheet each for park, café, beach and arcade.
7. **NPCs:** host bunny portraits plus an idle for about 15 roles.
8. **Later:** squishies, slimes, home decor, food and item icons, and each mini-game's props.

## Constraints and preferences

- **No Figma AI.** Geoff doesn't want Figma credits used. Use ChatGPT through his browser; Gemini is the fallback.
- When Geoff sends a sprite sheet, he wants it animated straight away and wants to see the animation.
- Geoff's earlier rejections were about a drawing that "doesn't look like my art". Trace and keep the style; never redraw it procedurally.
- **This repo is public.** The game deploys from it (GitHub Pages), so art committed here is public.
  - `*.png` is gitignored; use `git add -f`.
  - Don't edit `data/usage.json`.
  - Follow CLAUDE.md.
- **Test thoroughly.** Use Playwright with real taps on phone sizes, including iPhone SE and a tablet. Check:
  - hit boxes match the old ones;
  - no overlap or clipping between animations or layers;
  - every scene, outing, mini-game, farm action, outfit, coat, age and state renders;
  - Back and refresh still work.

  Look at the screenshots. Compare against `main` to make sure nothing regresses.
- Style option 1 (the "drawn" ink style in `style-lab/drawn.html`) is kept only as an alternative. The pastel-crayon style is the chosen direction.
