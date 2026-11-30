# Dragon Trainer: status against the original brief

Rating: ✅ done · 🟡 partly done · ❌ not done.

| # | Requirement (from the original brief) | Status | Notes |
|---|---|---|---|
| 1 | Always start from an egg | ✅ | Pick 1 of 10 eggs (1 in 16 chance of a shiny). |
| 2 | About 1 hour to hatch, with ways to speed it up (heat lamp, pig sitting on it, more) | ✅ | Speed-ups: heat lamp, Truffles the pig, rocking, singing, warm stones, tapping. Takes about 40 min with the lamp alone, about 20 min actively. |
| 3 | Really great graphics, super cute dragons | 🟡 | All art is custom illustration in one style: 10 species × 5 ages, eggs, villagers, animals, maps, home, arena, minigames. **Gap:** each age has one drawing, animated with bounce, squash and tilt. There are no separate eating, sleeping or happy drawings, and no attack drawings yet. |
| 4 | Dragons age over time, realistic life (~1 month) | ✅ | 1 real day = 1 dragon year, 30-year life. 5 visible stages, birthday celebrations, Legend retirement and an heirloom egg. |
| 5 | Features unlock progressively; start simple (shop for food) | ✅ | Market, docks and jobs from day 0. Forest and Tailor at 1. Training and Carpenter at 2. Moves and sparring at 3. Cliffs at 4. Arena at 7. Leagues at 12, 18 and 24. |
| 6 | Travel around town; walk the dragon, controlling yourself and the dragon | ✅ | Free roaming on layered maps with collision. The dragon follows. Joystick or keyboard, plus tapping action bubbles. **Limit:** you control yourself and the dragon follows; you can't steer the dragon on its own. |
| 7 | Customize your own look, like Pokémon | ❌ | Levi is drawn as himself, but the **wardrobe isn't built yet**. The Tailor says "coming soon". This is the biggest gap. |
| 8 | Like Pokémon: explore and unlock new places | 🟡 | 3 areas (village, forest, cliffs) plus building menus. Could use 2–3 more areas and walk-in building interiors. |
| 9 | 7 days old: battle in the arena against other dragons | ✅ | Turn-based battles with 4 moves, a 10-type chart, status effects, 4 leagues + Champion, a daily challenge and rematches. |
| 10 | A place to train and buy new moves | ✅ | Training Grounds (4 tap minigames plus sparring) and the Sage's moves shop (about 45 moves). |
| 11 | Pokémon meets Tamagotchi in a How To Train Your Dragon-like Viking village | ✅ | Original Viking village (no copied IP). Care loop, exploring and battles are all in. |
| 12 | Progression that makes sense; reasons to come back each day | ✅ | Daily gift streak, 3 daily jobs, birthdays, hoard income, regrowing bushes and gems, daily mushrooms and sparkles, unlock countdowns. |
| 13 | Reasonable ways to make money; moves and upgrades a reasonable stretch | 🟡 | The economy is designed (see the design doc) but **not play-tested over real days**. Balance may need tuning after Levi plays a week. |
| 14 | Multiplayer-ready save structure | ✅ | Player and dragon UUIDs, schema versioning, pluggable storage adapter, `dragonSnapshot()` for async PvP. |
| 15 | Saves; playable offline as a PWA | ✅ | Autosaves locally. A service worker precaches all 160+ files. Installable via Add to Home Screen. **Limit:** saves stay on that device, except by manual save code. |
| 16 | Research Pokémon, Tamagotchi, Animal Crossing, Cookie Clicker | ✅ | `docs/dragon-trainer-design.md` |
| 17 | "Feel like a real triple-A game" | 🟡 | Art and layering are now at the right level. Gaps: real music and sound effects (currently a simple synth), dragon expression art, battle effects polish, the wardrobe, and more areas. |
| — | iPad / mobile | ✅ | Tested with touch on iPad landscape, iPad portrait and iPhone: joystick, tap-to-interact, layout, and no zoom or bounce. |

## Biggest remaining gaps (suggested order)
1. **Wardrobe / customization.** Outfit sheets (ninjas first), hairstyles, glasses and beards, all as walk-frame sheets.
2. **Dragon expression art** (eat, sleep, happy, sad, attack, hurt) per species and age, so care and battles feel alive.
3. **Audio.** Real recorded music and sound effects instead of the synth.
4. **More world.** One or two more areas, building interiors, seasonal events (December snow festival).
5. **Balance pass** after Levi plays for a week.
6. **Cloud save** so progress survives a lost or new iPad. This is also the first step toward multiplayer.
