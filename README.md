# KoHs Practice, live leaderboards

The page of the ranked practice at `kohssmp.lat`: ranks, points, kills, games being played right now and every player's
history, for Crystal, Neth Pot and Sword. Java and Bedrock players share the same boards.

**https://kerlycanelita.github.io/kohs-practice/**

## How it works

- Static files, no build step: `index.html`, `css/app.css` and ES modules in `js/`.
- The Minecraft server signs every change and sends it to a small relay, which passes it on to each open page through a
  WebSocket. The page never talks to the game server.
- `data/snapshot.json` is the last known state. It is what shows while the relay answers, or if it does not.
- Player figures are drawn from their own skins with WebGL. Items, their glint, labels and official names come from the game
  itself: `tools/vanilla.py` takes them from an installed Minecraft and draws each one as the inventory does.
- English by default, Spanish in Spanish-speaking countries: by the computer's clock first, then by the country the relay sees
  (it answers with the country alone and keeps nothing). The button wins over both.

| File | What it holds |
| --- | --- |
| `js/store.js` | everything known, and how it keeps up |
| `js/ranking.js` | the champion, the podium and the boards |
| `js/live.js` | games in progress, the three sandboxes, the feed |
| `js/kits.js` | the ladder of ranks, and what ranked changes in a kit |
| `js/charts.js` | the charts, each also as a table |
| `js/player.js` | a player's page, head to head, and the search |
| `js/figure.js`, `js/geode.js` | the figures and the stone behind everything |

## Run it

```bash
python -m http.server 8791
```

Open `http://localhost:8791/?relay=http://127.0.0.1:8788` to listen to a relay of your own.
`tools/audit.js` finds words that are cut or overlap; `tools/og.html` draws the sharing picture (`assets/img/og-<n>.jpg`: a new picture needs a new name, as Discord keeps
them by address).

## Credits

Fonts: Big Shoulders Display, Instrument Sans and Tektur, under the SIL Open Font License (texts in `assets/fonts/`).
Item textures, the game's font and item names belong to Mojang and are used under the
[Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines); skins are served by Mojang's texture server.

**Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.**
