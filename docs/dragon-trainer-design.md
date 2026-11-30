# Dragon Trainer: game design

A digital pet game made for Levi. It mixes Tamagotchi's care loop, Pokémon's exploring and battling, and Animal Crossing's real-time daily rhythm. It's set in **Emberhold**, an original Viking island village where people and dragons live side by side (the vibe is inspired by How To Train Your Dragon, but none of its characters, names or places are used).

Play it at `/dragon-trainer/`. It installs as an offline PWA. Parent/dev tools are at `/dragon-trainer/?dev` (Trainer Book → ⚙️).

---

## 1. Research: what makes these games work

| Game | What it does well | What we took |
|---|---|---|
| **Tamagotchi** | Life stages from egg through baby, child, teen, adult and senior. How you care for it shapes how it turns out. The real-time clock never pauses, so neglect has consequences. | Egg → Hatchling → Youngling → Teen → Adult → Elder over 30 real days. Four needs (hunger, fun, energy, clean). Care sets mood, which changes XP gain and crit chance. **We left out death by neglect.** Needs never drop below 12 while you're away, and the worst case is "sick", which herbs cure. It's a kids' game, so the cost of missing a day is emotional and soft, not permanent. |
| **Pokémon** | A starter choice. A type triangle that's easy to learn. Gated areas that open up as you grow (HMs, then flags). A badge ladder of gym leaders that ends with the Champion. Turn-based battles with 4 moves. | Pick 1 of 4 elemental eggs. A 4-way type cycle (Fire > Nature > Storm > Water > Fire). Areas open with **dragon age**, so growing up *is* the key. Bronze, Silver and Gold leagues, then the Champion. 4 equipped moves bought from the Sage. A **1-in-16 shiny** chance on every egg. |
| **Animal Crossing** | Tied to the real clock: day and night, seasons, and things that refresh daily (fruit, fossils). Delayed rewards ("come back tomorrow"). Something to look forward to a day, a week and a month ahead. | Real day/night lighting, seasonal snow, autumn leaves and frosty trees. Berry bushes regrow every 2 hours. Gem rocks and mushrooms refresh daily. 2 hidden "sparkle" treasures per area per day. A shopkeeper economy, a collection journal (fish, gems, badges). Home upgrades you can see in the house. |
| **Cookie Clicker / idle games** | Income that builds up passively and is capped, so you have a reason to return. Taps feel satisfying. Upgrade tiers that multiply income. | The **Dragon Hoard**. Coins pile up in your house while you're away, up to a cap. Tap to collect, and get bonus coins per tap (60 a day). The Carpenter sells tiers (Pouch → Treasure Chest → Gem Vault → Legendary Hoard) that raise the rate and cap. |
| **Mobile retention** | A 7-day login streak with a big final day. Daily quests. Visible "next unlock" countdowns. | Daily Gift calendar (day 7 = 200 coins + Sky Candy). 3 daily jobs drawn from a pool. A "Next unlock in Xh" card on the dragon page. **Birthday celebrations** every real day with XP and coins. |

Sources consulted: Tamagotchi care & life-stage docs (tamagotchi.fandom.com/wiki/Care, en.wikipedia.org/wiki/Tamagotchi, Domus design essay); Animal Crossing time design (uxdesign.cc "The value of time in Animal Crossing", cheatcc "The wall clock is the game", The Week "joys of delayed gratification", Game Developer on Pocket Camp); Pokémon gating and difficulty curves (Bulbapedia "Badge sequence", Escapist on damage gates, NME and Dotesports on gym order).

---

## 2. Core loops

**Minute to minute (one session):** Care for the dragon at home (feed, pet, play, bathe, sleep). Walk the village with the dragon following you. Do small activities (fish, forage, mine, train, battle). Spend coins at the shops.

**Day to day:**
- Daily Gift streak and 3 Daily Jobs.
- The dragon turns one year older, with a 🎂 birthday celebration, XP and coins.
- New unlocks arrive on set ages.
- Collect the hoard before it fills up.
- Berries, mushrooms, gems and sparkles refresh.
- The Arena Daily Challenge.

**Over the month:** Grow through the 5 stages, climb the 4 arena leagues and save up for big upgrades. On day 30 the dragon becomes a **Legend**. It's added to the Hall of Legends and leaves an **heirloom egg** (+3% stats per generation). Coins, house, clothes and collections carry over, so the next run starts stronger. That's the long-term New Game+ loop.

---

## 3. Timeline (1 real day = 1 dragon year, 30-day life)

| Age | Stage | Unlocks |
|---|---|---|
| Egg (about 60 min) | Egg | Home, Market, Fishing Docks, Job Board, village exploring |
| 0 (hatch) | Hatchling | Dragon follows you on walks, care actions, naming |
| 1 | Hatchling | Whisperwood Forest (foraging), Tailor |
| 2 | Youngling | Training Grounds, Carpenter (home upgrades) |
| 3 | Youngling | Sage's Scroll Hut (moves), practice sparring |
| 4 | Youngling | Thunder Cliffs (gem mining; the dragon can fly you up) |
| 7 | Teen | **Battle Arena: Bronze League** |
| 12 | Teen | Silver League |
| 14 | Adult | (stage change) |
| 18 | Adult | Gold League |
| 24 | Elder | Champion Match (prize: Champion Crown) |
| 30 | Legend | Retirement ceremony, heirloom egg |

### Hatching (about 1 hour base, as requested)
The base rate is 1×, so 60 minutes. Ways to speed it up:
- **Heat lamp:** 30 coins, a permanent 1.5× boost.
- **Truffles the pig:** sits on the egg for 1.5× for 15 minutes. You ask her at her pen next door, and she can be asked again 35 minutes later.
- **Rocking:** +30s, once a minute.
- **Singing a lullaby:** +90s, once every 5 minutes.
- **Warm Stones:** 12 coins each, −5 minutes, up to 3.
- **Tapping the egg:** +1s per tap, up to 3 minutes total.

Passive with the lamp, it takes about 40 minutes. With active play it's about 20. Everything near the start of the game stays open while you wait, so the waiting doubles as a tutorial for earning coins.

---

## 4. Economy

Starting coins: 100.

| Source | Typical rate |
|---|---|
| Daily Gift | 25 → 200 over a 7-day streak |
| Daily Jobs | 20–70 each, 3 a day |
| Fishing | 5–25 per fish. Golden Carp sells for 120 (3%). Glow Eel only at night |
| Foraging | 2–4 berries (4 coins each) per bush, 12 bushes, regrow every 2h. Daily mushrooms |
| Gem mining | 30–300 per gem, 12 rocks a day |
| Hoard (idle) | 5/h (cap 60) → 15/h (250) → 40/h (700) → 100/h (2000) |
| Hoard taps | +1 per tap, 60 a day |
| Arena | Bronze 60–150, Silver 200–380, Gold 420–700, Champion 1500. Rematches pay ¼. Daily Challenge pays 80 |
| Birthdays | 20 coins + 35–180 XP |

A first session (fishing, selling, jobs) earns about 100–200 coins. A mid-game day of about 20 minutes earns about 400–900. So:
- Food (6–60) is an easy everyday buy.
- Moves (150–1,200) take one to three days of saving.
- Home upgrades (120–6,000) are the "big stretch" goals, timed to unlock as income grows.
- Tailor items (60–700) are optional style buys.

Energy (training 15, battle 12) limits grinding in a natural way. Sleep, Fire Peppers and the Feather Nest restore it.

Training gains are capped by age (`4 + 1.5 × age` bonus points per stat), so stats track the life story and a hatchling can't be ground into a monster.

---

## 5. Battle design
- Turn-based. The faster dragon moves first (speed can be buffed).
- 4 equipped moves, with element moves and Normal moves mixed.
- Type advantage ×1.5 / ×0.67. Same-element bonus ×1.2. Crit chance 6% + up to 8% from **bond** (care pays off in battle).
- Strong moves have a **rest cooldown** instead of PP, which is easier for a kid to read: "Ready in 2".
- Status effects: burn, stun, ATK/DEF/SPD up/down, heal.
- Losing costs nothing except energy, and still gives XP. There's always a tip toward training or better moves.
- The enemy AI prefers super-effective moves and heals when low.

---

## 6. Multiplayer-ready save design
- One save with a stable `id` (player UUID), a `schema` version, and `createdAt`/`updatedAt`. Every dragon has its own UUID. Legends are stored as records.
- `storage` adapter (`state.js`): localStorage today. A remote adapter can replace it without touching game code. Saves are merged by `updatedAt`.
- `dragonSnapshot()` makes a self-contained battle card (owner, look, dragon stats, moves). That's exactly what's needed for **async "ghost" PvP**: upload snapshots, and other players fight them with the existing `Battle` engine. The engine already takes `{name, element, stage, level, stats, moves, look}` for both sides.
- All time reads go through `now()`, so server time can be added later to stop clock-cheating.
- Export/import save codes (Settings) already let you move a save between devices.

---

## 7. Tech
- Plain ES modules, no build step (fits the Jekyll site). About 4k lines.
- All art is drawn in code on canvas (no image files): `art.js` draws the characters, `worldart.js` the environment, and the ground is prerendered at device resolution.
- WebAudio synth for sound effects and music for each area, so there are no audio files and it all works offline.
- A service worker precaches everything (stale-while-revalidate).
- Controls: arrows/WASD + Space/E on keyboard, or a floating joystick + A button on touch screens.

## 8. Ideas for later
- Seasonal events (Snow Festival in December, a dragon egg hunt in spring).
- Dragon accessories (scarves, saddles). A photo mode.
- Real async PvP using `dragonSnapshot()`. Trading eggs between friends.
- More areas: a sea-stack island (needs an Adult dragon to fly there), an Ice Caves dungeon.
- Push notifications ("Your hoard is full!", "Happy birthday!") through the service worker.
