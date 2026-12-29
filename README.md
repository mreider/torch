# torch
Light shit on fire when nobody's looking

## Play
Open `index.html` from a web server (GitHub Pages works as is). No build step.

- Arrows or WASD: move, and climb the stairs
- Enter or Space: lighter
- M: sound on or off
- Phones: the view follows Torch (turn sideways for a wider one), tap to start
- Gamepads work too

## Rules
You are Torch. Find what burns and light it while nobody in the room can see you (their light cone shows how far). One life.

## Work on it
- `game.js`: rules, `ui.js`: drawing, sound, controls
- `node tests/test.js` and `node tests/bot.js`: rule checks, and a test player that shows it can be won
- `cd art && python3 art.py && python3 house.py`: redraw the pictures (needs Pillow)
