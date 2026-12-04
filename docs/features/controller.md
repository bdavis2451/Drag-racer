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
- What's pressable: buttons, links, inputs, `<summary>`, role=button and
  anything given a tap through `h()` (it marks the element `_tap`: the
  sweep found the parts list, the race menu's rail, tuner tabs, the
  dealer's groups, Guide topics, calendar days and the tire cards were all
  out of reach before, Dec 4), visible and not disabled.
- Sliders, number boxes and lists: left / right step them (`P.nudge`,
  firing input and change as a tap would); A ticks a checkbox; a text box
  takes focus (the phone's keyboard).
- The Guide's Settings topic lists the buttons.

## Tests
`tools/tests/pad/pad.js` with a pretend pad (`navigator.getGamepads`
stubbed): moving, pressing, back, tabs, a card, a drag race with the pad
alone to the timeslip, the 3D pause menu. `tools/tests/pad/sweep.js`
(the sweep, Dec 4): every main screen, each race menu tab, the tire steps,
the phone, pit gear and the title walked with the D-pad from the start
(every button reached), nothing with a tap handler left out, and the
slider / list / number / checkbox controls.
