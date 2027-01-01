# Bub Bounce

A pixel-art bubble platform game for one or two players, in the browser. Trap enemies in bubbles, pop them, or pump them up until they burst.

Created by Jonas Lund 2027.

![Stage 94 with a new enemy](docs/gameplay.jpg)

## Play

Open `index.html` in a browser. Everything is in that one file, so it also works offline.

## What's in it

- 300 stages in 30 worlds, each with its own layout and background ([see them all](docs/all-300-stages.jpg))
- 30 enemy types, introduced from stage 1 to 295, and a boss every 10th stage
- 30 songs, with separate volume and on/off for music and sound effects
- Four heroes: Kit, Bolt, Pogo and Luna
- Easy, Normal and Hard, with five lives per player
- Keyboard, game controller and touch

## Controls

| | Move | Jump | Bubble | Pump |
|---|---|---|---|---|
| 1 player | Arrows or A/D | Up or W | Space, X or Enter | C, L or Shift |
| Player 1 of 2 | A/D | W | Space or F | G or Q |
| Player 2 of 2 | Left/Right arrows | Up arrow | Enter or right Shift | Period or M |

Down + jump drops through a platform. Esc, P or Start pauses. The game's own help screen lists the controller buttons.

## Change the game

Edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`. No other tools are needed.

| File | Contents |
|---|---|
| `1-audio.js` | Songs and sound effects |
| `2-levels.js`, `2a-stages.js` | Worlds, enemy order, bosses and stage layouts |
| `3-art.js` to `3d-scenery.js` | Enemies, items and backgrounds |
| `4-game.js`, `4a-pixel.js` | Game rules and drawing |
| `5-main.js` | Input, menus and screen layout |

The favicon and phone icons are in `icons/` and are built into `index.html` too.

## Fonts

Press Start 2P and VT323, both under the SIL Open Font License. The licences are in `fonts/`.
