# A controller everywhere

Status: **built Dec 4** (owner: "can we make the game fully playable with a
controller, menus and drag racing? I'm liking doing the circuit racing
with the controller and will likely use controller for a lot of dev
testing").

## What it does (`www/js/pad.js`, `DR.Pad`)
- **Menus:** the D-pad or the left stick moves a highlight (a yellow
  outline drawn inside the button's edge) to the nearest pressable thing
  in that direction (straight ahead counts most; held, it repeats after
  0.35 s, every 0.12 s). A presses it; B goes back (`UI.goBack`: closes
  the card on top, else the screen's back); LB / RB step through the tab
  bar nearest the top (a row of buttons with one lit); the right stick
  scrolls. The highlight starts on the screen's main button (or the first
  one on screen, not the back arrow); a card over the screen (a modal)
  keeps it inside the card. A touch or a click hides it.
- **The drag race** (`DR.Race.padIn` in race.js, set while the run is on,
  cleared with the race): RT is the gas, as far as you press it (it takes
  over only while pressed, so touch still works); A, X or RB the race
  button (stage, burnout, shift); Y the nitrous. The timeslip and any card
  over the run are menus (A on its main button).
- **The 3D races** read the pad themselves while you drive (drive3d.js:
  RT or A gas, LT or X brake, LB / RB shift, Y camera, B rewind, Start
  pause). Their pause menu is a menu here; B or Start drives on (Start not
  in the moment the menu opened).
- What's pressable: buttons, links, inputs and anything with an onclick
  (the game's `h()` sets them), visible and not disabled.
- The Guide's Settings topic lists the buttons.

## Tests
`tools/tests/pad/pad.js` with a pretend pad (`navigator.getGamepads`
stubbed): moving, pressing, back, tabs, a card, a drag race with the pad
alone to the timeslip, the 3D pause menu.
