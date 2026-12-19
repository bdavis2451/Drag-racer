// The Guide (QoL round 2b, Nov 29): the Help, rewritten as short topics in
// seven groups, with search and a glossary. Glossary words are tappable in
// the Guide and in "?" cards (one level: a word's card has no links). Each
// "?" card links to its topic ("More in the Guide"). The Tune settings'
// topics are built from DR.TUNE_DEFS, so they always match the Tune screen.
// Writing follows docs/guides/writing.md.
(function () {
  'use strict';
  var DR = window.DR;

  DR.GUIDE_GROUPS = [
    ['start', 'Getting started', '🏁'], ['race', 'Racing', '🚦'], ['money', 'Money & sponsors', '💵'],
    ['build', 'Building', '🔧'], ['tune', 'Tuning', '⚙'], ['circuit', 'Circuit & team', '🏎'], ['more', 'Glossary & more', '📖']
  ];

  // { id, g: group, t: title, p: paragraphs, see: related topics, cards: "?" titles that link here }
  DR.GUIDE = [
    // ---------------------------------------------------------------- getting started
    { id: 'firstrace', g: 'start', t: 'Your first race', cards: ['Dash lights'], see: ['wheelspin', 'licenses', 'garage'], p: [
      "Every race starts in the burnout box with the line lock on. Hold GAS to spin the rear tires and heat them: slicks need heat to grip (watch the tire temperature meter).",
      "Tap STAGE to end the burnout and roll up to the line. Tap it straight away to skip the burnout and race on cold tires.",
      "Your opponent does their own burnout and stages when they're ready. The tree comes down once both cars are staged.",
      "Hold GAS to rev the engine and keep the rpm in the green launch zone (a 2-step holds it there for you).",
      "When the light turns green, tap LAUNCH. Go too early and it's a red light: you lose.",
      "Keep holding GAS and tap SHIFT when the shift lights on the dash flash blue. If the tires go up in smoke, ease off the gas for a moment.",
      "Got nitrous? Tap NOS to spray. Big wheelies can flip the car: lift off the gas, or fit wheelie bars.",
      "The timeslip comes up a couple of seconds after the finish. Tap WATCH to slide it away and see the cars coast down the shutdown. The back button (or Esc) always takes you back a screen.",
      "Beside the slip: WIN or LOSE, the money, and the one thing that matters most (after a loss, a tip). Details has the rest: the money line by line, wear, notes. Share sends the slip as a picture (the dyno sheet has one too).",
      "Automatics: the torque converter sets how high the engine revs on the line (low, medium or high stall). Without a transbrake you're on the foot brake, which only holds so much: the game eases off the throttle for you (BRAKES AT LIMIT) and the launch is a little softer. A transbrake holds full throttle and boost, and lets go instantly.",
      "The lights on the dash: LCK line lock, TB transbrake, 2ST 2-step, NOS nitrous spraying, TC traction control cutting power, BRK the foot brake can't hold the car. The \"?\" by the dash says the same until you touch the gas."
    ] },
    { id: 'streetstart', g: 'start', t: 'The street start', cards: ['The street'], see: ['street', 'dragcareer', 'ccareer', 'parts'], p: [
      "A new game opens with Ray's builds: one quarter-mile pass in Uncle Ray's 9.5-second turbo Nova and two laps of Pixel Raceway in his Sport-class C5 Corvette, with help on (or skip it). Then you pick your own car. His two cars stay in his shop as your goals (Ray's builds, in the garage): he texts when your own car runs a 9 in the quarter, and when it rates Sport (B) or quicker on the circuit.",
      "A new game starts on the street, at night, before the strip and the track: two street nights and two night sprints (Race > Street). A save from before keeps its career as it was.",
      "Street nights (Friday nights, an eighth mile on the street): a list of callouts, three on the first night and four on the second, slowest first. One race against each; lose one at most. Every callout you beat pays $50, and there's nothing to enter. Win both nights and the strip's drag career opens (class 1).",
      "Night sprints (Saturday nights): 2 laps against five street racers, Bayview Airfield first, then the Downtown Grand Prix, from a handicap start (slowest first). Drive it yourself or send Danny. $80 to win, $50, $30, $20 and $10 behind, nothing to enter. Win both and your team's circuit career opens (Club).",
      "Your car starts on stock parts, and each street win opens a group of first-level (Street) parts in the shop: street night 1 the engine bolt-ons; night 2 the 25- and 50-shot nitrous kits and the drivetrain basics; sprint 1 wheels, tires and brake pads; sprint 2 the suspension and weight basics. A locked part's tag says which race opens it.",
      "Lose a street night and you can run it again at once; a sprint runs again next Saturday night. Practice, the street spots and the open circuit races are open all along."
    ] },
    { id: 'garage', g: 'start', t: 'The garage', see: ['work', 'shelf', 'style'], p: [
      "The garage is home. Along the bottom: Upgrade (parts, packages, shelf, setup, dyno, logbook), Style (body kits and paint), Dealer, Team and Race.",
      "Use the arrows to switch cars; tap the car's name for My Cars, where you can sell a car or strip its parts.",
      "Drag the garage, dealer, body shop or paint shop view to look around the car up close. Pinch or scroll to zoom, double-tap to reset.",
      "The \"?\" in the top bar opens this Guide; the gear opens Settings."
    ] },
    { id: 'clock', g: 'start', t: 'Time and the clock', see: ['calendar', 'home', 'work'], p: [
      "The career runs on a clock, from Friday, March 3 2006. It only moves when you do something that takes time: race (each run about half an hour, a street race an hour), wrench, sleep or wait.",
      "Go on This Week jumps the clock straight there. It asks first only when the jump passes the 1st with bills due, or leaves garage work waiting. Racing something that isn't on yet asks before it jumps.",
      "The clock in the top bar opens Home."
    ] },
    { id: 'home', g: 'start', t: 'Home', see: ['bills', 'work', 'messages'], p: [
      "Home is your room, by where you live: the bed (sleep till 8, nap, or wait), the garage work, the bills, the bank and the calendar on the wall. Open it from the clock in the top bar, or Home on the garage.",
      "You live where the cars live, like Test Drive Unlimited's houses. You start on Uncle Ray's couch with one bay of his shop. Rent an apartment with a 2-car garage, a house with four, a shop with six or a hillside house with eight (Move house).",
      "Moving in takes a month's rent as a deposit, which you get back when you move out.",
      "A car won on a pink slip with no free bay goes into a storage unit. Leave storage unpaid for two months and it's sold at a lien sale."
    ] },
    { id: 'messages', g: 'start', t: 'Messages', see: ['home', 'settings'], p: [
      "The story comes in texts, Underground 2 style (📱 in the top bar). Uncle Ray, whose couch and shop you start in, has something to say at the moments that matter: your first slip, your first win, a new class, your first hire, a King, a ticket, an eviction.",
      "Texts come one at a time, never mid-race or over a dialog. A card slides in below the top bar for a few seconds: tap it to read. The message stays in the phone either way.",
      "Messages keeps a conversation for each sender, with the day each came in; the number shows what's unread.",
      "The new-career tour (four pointers: Upgrade, your phone, Race and Next up) can be replayed in Settings."
    ] },
    { id: 'work', g: 'start', t: 'Garage work', cards: ['Garage work'], see: ['shelf', 'clock'], p: [
      "Fitting parts takes time, at book time: a cold-air intake half an hour, a turbo kit 14 hours, a cage 30, an engine swap a day or more.",
      "Fit a part, a package, body work or paint and the car's work waits for your call (fit a few and they're one job). Then pick one of two ways.",
      "Do it yourself: free, and the clock moves while you wrench (up to 10 hours a day, sleeping between; once a month you'll pull a 14-hour day to finish a job). It tells you if that means missing a race day.",
      "Or have the shop do it: $110 an hour of book time, two techs and a lift, open Monday to Saturday 8 to 6. The car is theirs till then, so carry on or wait for it.",
      "The car doesn't race, dyno or see a tuner till the work is done. Repairs always go to the shop."
    ] },
    { id: 'settings', g: 'start', t: 'Settings', see: ['tuners', 'firstrace'], p: [
      "Text size: Large draws the whole game about 15% bigger. It's kept on the device, not in the save.",
      "Difficulty: for the circuit races you drive yourself (and those you watch your driver race in 3D). Normal: a good drive in a car at its class's limit wins about half the time. Easy: slower rivals, a good drive wins most of the time, prizes 20% less. Hard: quicker rivals, it takes a very good drive, prizes 25% more. At every setting the rivals get tougher as you move up the classes: Club's are a little slower, Touring's and Sport's a bit less so, and from GT Pro you meet the full field. Your hired drivers' races in the background don't change.",
      "Gas pedal: Hold is full throttle while you hold it; Slide sets the throttle by how high you touch the pedal, so you can feather it to stop wheelspin.",
      "Shifting: Auto shifts at the shift rpm in your tune. Automatics shift themselves unless they have a manual valve body.",
      "Christmas tree: Sportsman counts down amber by amber; Pro flashes all the ambers at once, with the green 0.4 s later.",
      "Sim mode (off by default): no coaching or plain-English diagnosis. You get the gauges, timeslips and numbers, and the reading of them is up to you.",
      "Auto-repair fixes and pays for anything you break right after the race, when you have the cash. Undo last race puts everything back to just before your last race.",
      "Bug report copies the build, your phone's details and your save as one text: paste it in a message with what happened, and the game you were in can be loaded as it was. Restore save takes a pasted bug report too.",
      "The build at the bottom of Settings is the version of the game you have, with its date: if it's older than the latest one, close the game and open it again.",
      "A controller works everywhere. Menus: the D-pad or left stick moves the highlight, A presses (and ticks a box), left and right step a slider or a list, B goes back, LB and RB switch tabs, the right stick scrolls. Drag races: RT is the gas (as far as you press it), A, X or RB the race button (stage, burnout, shift), Y the nitrous. The 3D races: RT (or A) gas, LT (or X) brake, LB and RB shift, Y the camera, B rewinds, Start pauses (B or Start drives on).",
    ] },

    // ---------------------------------------------------------------- money & sponsors
    { id: 'bills', g: 'money', t: 'Bills and the bank', cards: ['Bills'], see: ['home', 'costs'], p: [
      "Bills come on the 1st: rent, your tuners' salaries (drivers are paid by the race), car storage and loan payments. They're paid from your cash by themselves; short that day and they're owed, and you can pay them at Home any time.",
      "Rent left unpaid is owed with a 10% late fee. Still owed on the next 1st and you're evicted back to the couch. Tuners you can't pay walk.",
      "The bank (the desk at Home) lends at a rate and limit set by your credit score (2026 US rates: about 11% with excellent credit, 36% with bad), paid monthly. On-time payments raise your score; missed ones sink it, and three missed send collections for your most valuable car.",
      "A title loan against a car pays 40% of its value now, with 25% more due in 30 days (about 300% a year: the FTC's own example). If you can only cover the fee it rolls over; if you can't, the car is repossessed.",
      "In the red: the first time your bank goes below zero, Uncle Ray covers it with $4,000. Once. After that it's on you: a bank loan, or sell a car (My Cars) or the parts on your shelf (Upgrade > Shelf)."
    ] },
    { id: 'costs', g: 'money', t: 'Race costs, bets and bonuses', see: ['style', 'bracket'], p: [
      "After every race against someone you pay for the fuel and any nitrous you sprayed (the tires wear instead). More power and race fuel cost more per pass. It comes out by itself, never more than you have. Test passes are free.",
      "Side bets: before some career races the other driver puts money on it. Take it, raise it (they don't always go for it), halve it or pass. It's settled on the timeslip.",
      "A quick launch pays: a career win with a reaction time of 0.05 s or better earns a 15% perfect-launch bonus, 0.15 s or better a 5% good-launch bonus.",
      "Style pays too: every star of visual rating adds 3% to your career winnings (+30% at 10 stars)."
    ] },
    { id: 'sponsors', g: 'money', t: 'Sponsors', cards: ['Sponsors'], see: ['associates', 'kings'], p: [
      "Sign one sponsor per class (Race > Drag > Sponsors). You get a signing bonus, a stipend every event you race, a bonus for every event you win and a discount on what they sell while you're signed.",
      "Fulfill the contract for a big payout and a free car. A contract names ladder events to win (Heads-Up, Bracket, No-Prep, street list nights; in classes 1 and 2, Shootouts, Test & Tunes and Grudge Nights in their place), and some also want a star rating and a car show. No deadlines.",
      "Some sponsors want their product on the car (drag tires, a turbo, race fuel) for strip events to count. A contract counts each race once, won while you're signed; a race you won before signing counts when you rerun it. The race card says when a win would count.",
      "The class King only races you once your contract is done. Season (beside the class's name on the Road) shows the contract as a bar; Terms has the rest.",
      "The free car: pick it at the dealer from the cars marked Take free (cars up to a price that grows each class; Pro race cars are cash only), when you have a bay for it. Every contract you fulfill also opens another garage slot. An unclaimed sponsor car waits for you; a sponsor car sells for its parts only."
    ] },
    { id: 'associates', g: 'money', t: 'Associates and contingency', see: ['sponsors'], p: [
      "Associates are two more decal slots, for brands of your class or the ones before. Each pays every race day, and a bonus when you win an event or finish runner-up (with their product on the car, if they sell parts). Drop or sign them any time.",
      "Win three events in a class with an associate on the car and they offer to be your class sponsor in the next class, on better terms.",
      "Contingency: parts brands pay when you win, or finish runner-up, with their product on the car and their decals on (free; one brand for each kind of part; never a rival of your class sponsor's parts). Their parts discount grows with your wins: 5%, 10% after 5, 15% after 12.",
      "At Heads-Up and Bracket events the track pays for the quickest 60-foot of the day, and a hard-luck award to a first-round loser."
    ] },
    { id: 'style', g: 'money', t: 'Looks, stars and covers', see: ['shows', 'costs'], p: [
      "Your visual rating (up to 10 stars) comes from Body Shop parts: bumpers, skirts, spoilers, hoods, roof scoops, rims, tint, neon, paint finishes and vinyls.",
      "Every star adds 3% to your career winnings (+30% at 10 stars). Each new star level puts your car on the cover of Pixel Tuner magazine, with a small bonus.",
      "Stars never block career races; only the sponsor who wants a car that looks the part asks for a rating."
    ] },

    // ---------------------------------------------------------------- racing
    { id: 'racemenu', g: 'race', t: 'The Race menu', see: ['dragcareer', 'ccareer', 'street'], p: [
      "Race opens on This Week: what's on today and in the next week, with a Next Up card for the next thing you can race (Go takes you there; Month view is the full calendar). Event cards show the essentials; tap Details on a card for its rules, field and pay. The garage shows the next race too, with its Go.",
      "Drag is the strip: the Road, Practice (practice passes and the license tests), Clubs & series, and the Track Kings. The Road is your class as picture cards: the races you can enter, soonest first, the next section face down, and the King's car as the last card (tap it for King nights). Season, beside the class's name, has its sponsors and standings. NEW marks a race you haven't looked at yet.",
      "Circuit is your team's side: the Road (the circuit career as picture cards, one for each race you can enter with its track, and the Championship's rival and their car last; The field shows who races the class), Open races (Pixel Raceway, the street circuits, the Night Series and invitations), Test laps and the Circuit King.",
      "Street is the city at night: a new game's first races (until they're won), Midnight Madness on Wednesdays, the four spots, and the rumors. Events are car shows and your own events.",
      "The red numbers on the rail say what's on right now. Your drivers and tuners are on the garage: Team."
    ] },
    { id: 'dragcareer', g: 'race', t: 'The drag career', cards: ['The ladder'], see: ['fields', 'raceday', 'kings', 'ccareer'], p: [
      "The drag career has six classes, from backroad beaters to Pro Mods. Each class is a ladder: sections of four events (three sections in class 1, five after), then the King event. Beat the King and the next class opens.",
      "Class 1 starts where most racers do. Test & Tune on Wednesday nights: three passes against the clock, the best counts; beat the target (the middle regular's time) to clear it. A Grudge Night the same nights: one heads-up race against each regular on the card, slowest first, on a prepped eighth. A Shootout on Saturdays: one time trial pairs you with the regular nearest your time, then best of three, heads-up. And Street on Fridays.",
      "Class 2 brings your first Brackets on Sundays (8 cars, one time trial, then 3 rounds on dial-ins) and No-Prep nights on Saturday nights (8 cars, an unprepped strip, 1/8 mile from a dig, chips pick the pairs every round, and nobody shows times), with a Shootout or a Grudge Night each section and Street on Fridays.",
      "From class 3: a Heads-Up shootout on Saturdays (two qualifying passes set a 16-car ladder, quickest against slowest); Brackets on Sundays (two time trials, then 16-car eliminations on dial-ins); No-Prep on Saturday nights (16 cars); a Street list night on Fridays (one race against each callout, slowest first).",
      "Clear 3 of a section's 4 events to open the next (win the race, or beat a Test & Tune's target). Eliminations and Shootouts have to be won outright; on a list night or a Grudge Night you can lose one race.",
      "Every event runs every week at its time, one entry a week. Lose one and you can run it again at once, for its entry (a Street, Grudge or Test & Tune night costs nothing to enter); a rerun scores only the races you win in the standings. Eliminations pay by the round you reach (winner, runner-up, semifinal, quarterfinal), and finished events can be raced again for the money and the points.",
      "The career road shows each section with two events above the road and two below, and the King at the end. TT is Test & Tune, GR Grudge Night, SO Shootout, HU Heads-Up, BKT Bracket, NP No-Prep, ST Street; a class name marks an event with a class rule. Tap a stop to see it: what it is, its field, the money, and whether you're in it now.",
      "The circuit is a career of its own, run by your team. The two careers don't wait on each other: run either, or both."
    ] },
    { id: 'fields', g: 'race', t: 'Fields, standings and class rules', see: ['dragcareer'], p: [
      "The fields are the class's regulars: the same faces all season, their cars stepping up from one section to the next.",
      "Standings: 20 points for racing an event, 10 more for every round or callout won, and 1 for the win. The top three when you beat the King get a bonus.",
      "Some events have a class rule, like real heads-up classes: four cylinders only, all motor, street tires, 275 radials, small blocks and more. Only a car built to the rule can enter, and its field is built to it too. There's at most one per section, so you can always skip it."
    ] },
    { id: 'raceday', g: 'race', t: 'Race days', see: ['pitgear', 'dragcareer', 'getthere'], p: [
      "Race days run by the clock. Entering an event takes you to your pit: the day's schedule (qualifying or time trials, then the rounds), the next call to the lanes and when the lanes close.",
      "Miss a call and the session goes on without you: no time from a qualifying pass, and in the rounds your opponent makes a solo run and you're out.",
      "Races at the same place and time are one race day (Sunday at Pixel Dragway, Saturday at the strip, Friday street night). Its page lists every race on, and you can enter as many as your car fits, coming back to it after each.",
      "Between passes the engine cools: slowest with the hood up, faster with electric fans and an electric water pump, fastest with an engine chiller. A hot engine loses a little power and knocks sooner.",
      "Break in qualifying and can't fix it before round 1: take half the entry as track credit or the 20 points, and an alternate races in your place. An engine that lets go on the strip oils it down: a cleanup fine and 10 standings points. On the street, a breakage ends the night.",
      "The class's biggest shows (the last section's Heads-Up and No-Prep) have a vendor row: parts at shop prices, and nitrous refills.",
      "The pit shows your car only when something needs you (a warm engine, low nitrous pressure, worn tires or clutch, damage); otherwise it says Ready to race. Pit work shows when the crew can do something with what you brought."
    ] },
    { id: 'pitgear', g: 'race', t: 'Pit gear and the crew', cards: ['Pit gear'], see: ['raceday', 'getthere', 'team'], p: [
      "What you bring is picked when you enter (Upgrade > Pit gear): tools (basic, pro, or a roll cab and air tools), an engine chiller, a canopy, and spares: drive tires on their own wheels (all four on an all-wheel-drive car), axle shafts, full nitrous bottles, and any part on your shelf (a second clutch or transmission like the fitted one is a spare).",
      "It all has to fit: the car's trunk, a tow truck's bed, or a trailer. A small trailer goes behind any car with a hitch (Parts > Weight & Safety); a car trailer behind a truck of yours with a Class IV hitch, if the trailer, the car and the load are within its tow rating.",
      "In the pit the crew swaps tires and bottles, replaces an axle (pro tools), a clutch (pro tools and someone who knows clutches) or a transmission (the roll cab and a mechanic who knows them), and fits parts you brought. Engines and chassis are shop work.",
      "You do the small jobs; your drag tuner and a hired mechanic (Team, paid by the race day) do more, faster.",
      "Your drag tuner also sets the car up for the track (Set it up for this track: tire pressure and the launch, and a good one the shocks) and reads every pass in the pit: what it did, the 60-foot, what the heat cost, and at a bracket race the dial for the next round (filled in for you)."
    ] },
    { id: 'bracket', g: 'race', t: 'Bracket racing', see: ['data', 'kings'], p: [
      "Put your dial-in on the window: the ET you think you'll run. The slower dial gets the green first, by the difference, so any car can win.",
      "First to the stripe wins, unless they ran quicker than their dial: a breakout. Your logbook is where your numbers are.",
      "Ahead near the end? Lift or touch the brakes and take the stripe by a little, without running under your dial. Beaten? Ease off so you can't break out (they still might).",
      "A hired driver picks their own dial from your logbook and the weather (you can change it) and drives the stripe like that; so do the rivals from class 3 on."
    ] },
    { id: 'kings', g: 'race', t: 'The King event and the Kings', cards: ['Heads-Up King', 'Bracket King', 'No-Prep King'], see: ['dragcareer', 'bracket', 'ccareer'], p: [
      "The King event: once a class's sections are done, the class's five quickest regulars race you one at a time on King nights (the 2nd and 4th Saturday), #5 up to #1. Each win stays won; your night ends at your first loss. Beat #1 and the King races you, for their car.",
      "Any of the five can be raced for pink slips (you need a second car): win theirs, or lose yours.",
      "There's a King for each discipline: heads-up (the last class's King), brackets, no-prep, and the circuit. Each has a ladder first.",
      "The Bracket King (Brackets start in class 2): every Bracket event you race puts points on the bracket points list (yours and the field's). With 6 Bracket events finished and a top-8 spot you're invited to the King of the Track on the last Sunday: three rounds on dial-ins against the list's best (a loss ends your day), then the Bracket King, for their car.",
      "The No-Prep King (No-Prep starts in class 2): after 3 No-Prep events you can call out #10 on the no-prep list, then anyone up to two spots above you, one race a no-prep night (1/8 mile from a dig, no times). Win and you take their spot. Beat #1 and the No-Prep King races you on the last Friday night, for their car.",
      "The Circuit King: win the GT Pro Championship, then call out the Circuit King and their co-driver in one endurance race at Pixel Raceway, two of your drivers in your car, for their Porsche 911 GT racer and $120,000. A Night Series title won before still counts as the Circuit King's."
    ] },
    { id: 'street', g: 'race', t: 'Street racing', see: ['wanderers', 'getthere', 'calendar'], p: [
      "Race > Street is the city's street-racing scene: four spots around town, each with its own distance, surface and bets (Downtown Lights $100-$500, Route 99 $250-$1,000, Harbor Docks $500-$2,500, the Airfield Runway $1,000-$5,000). More open as you move up the drag classes.",
      "Each spot has a crew of three regulars and a boss, in cars from the class above: call them out for the spot's middle bet. A first win pays a purse (the second regular pays an early part instead: one part from the next level up, before you've opened it). Beat all three and the boss texts you; beat the boss for a bigger early part and a purse. A loss costs the bet; call them out again another night.",
      "The wall (Street) lists the street's names from the bottom up: the spot bosses, the wanderers and the Kings. The crews, bosses and wanderers text you after a race.",
      "Each night a spot has three challengers, sized up in that night's conditions: Easy runs a little slower than your car, Even about the same, Tough a little quicker. A win pays half the bet, the bet, or double; a loss costs the bet. Each races you once a night.",
      "Street spots run Monday, Tuesday, Thursday and Friday nights, 9 PM to 3 AM. Wednesday is Midnight Madness at the strip (6 to 11 PM): street beefs settled legally on the prepped eighth, the same three for a stake. Street races have no tech, and a breakage ends your night."
    ] },
    { id: 'wanderers', g: 'race', t: 'Wanderers, clubs and series', see: ['street', 'calendar'], p: [
      "Wanderers are lone racers who only show up at one street spot on certain nights, and only race a certain kind of car: a factory engine, something built before 1980, a turbo, under 1,300 kg, on nitrous, a truck, 40 logged passes, about as quick as theirs, all-wheel drive...",
      "Texts from unknown numbers say where and when; the calendar lists the rumors. Beat one the first time and the crowd's side bets come your way.",
      "Car clubs: the muscle, import, truck and classic clubs each hold a monthly tournament (a three-round ladder) for cars of their kind. Win one and you're a member: bigger purses after that.",
      "Short series: each class offers two series of three Sundays (Register on the calendar). A missed round is a loss; win two of three for the title purse."
    ] },
    { id: 'calendar', g: 'race', t: 'The weekly schedule', cards: ['The weekly schedule'], see: ['clock', 'raceday'], p: [
      "Everything has its day and hour, like a real racing week. Weekdays are the garage's and the underground's; the weekend is sanctioned racing.",
      "Practice: any day the strip is open, noon to 10 PM on weekdays and 9 to 5 at weekends. The dyno shop: Monday to Saturday, 8 AM to 6 PM.",
      "Street spots and callouts: Monday, Tuesday, Thursday and Friday nights, 9 PM to 3 AM. Midnight Madness at the strip: Wednesdays, 6 to 11 PM.",
      "Friday: street night and no-prep. Saturday: the strip, afternoon and under the lights. Sunday: brackets, class races and circuit race days. Car shows: Sunday night (the Friday Night Meet on Friday).",
      "Circuit open races: Thursday nights and Sundays. The circuit career's Night races and the Night Series: Saturday nights.",
      "The class King: the 2nd and 4th Saturday night, 9 PM. The Bracket King: the last Sunday. The No-Prep King: the last Friday night."
    ] },
    { id: 'getthere', g: 'race', t: 'Getting there', see: ['pitgear', 'licenses'], p: [
      "Any car that can live in traffic is driven to the track or the street spot, Drag Week style (Race day > Getting there). No breakdowns on the way.",
      "The more illegal it is, the likelier a cop pulls it over (more so at night), and each violation they notice is a ticket: open or unmuffled exhaust, no catalytic converter, anti-lag, limo tint, underglow, racing slicks, a connected nitrous kit, a stripped interior, Lexan windows, wheelie bars. Fines are about what they run in the US.",
      "Tow it and nobody looks twice: a flatbed each trip, or your own truck (with a Class IV hitch) and a car trailer (Upgrade > Pit gear), paying only the gas. A small trailer behind a car with a hitch carries spares and tools.",
      "Pro race cars, tube chassis and builds that would overheat in traffic always go on a trailer.",
      "The load-up (how the car gets there, what goes with it) comes up the first time; after that a race day goes the way you went last time. The event card shows how as its first chip (🚗 Drive it ▾, Drive + trailer, Flatbed, Tow it): tap it to pick again."
    ] },
    { id: 'licenses', g: 'race', t: 'Licenses and tech', see: ['smallstuff', 'getthere'], p: [
      "Tech inspection at the strip works like the NHRA's: a car that runs quicker than 11.50 in the quarter needs a roll bar, quicker than 10.00 a roll cage, and open cars need the roll bar from 13.50. A car that traps over 150 mph needs a parachute (Weight & Safety). Street races have no tech.",
      "Licenses, the real NHRA rule: a car that runs 9.99 or quicker in the quarter (6.39 in the eighth), or 135 mph, needs a Competition license, and 7.49 or quicker a Pro license.",
      "Earn one at practice (Race > Drag > Practice): three clean observed passes out of five (finished, no tire shake, nothing broken), at least one at the number. Tech checks it at the strip, with the roll bar, cage and parachute."
    ] },
    { id: 'shows', g: 'race', t: 'Car shows', cards: ['Car shows'], see: ['style'], p: [
      "Park your car at a booth. Your rating, how rare and loud the build is, and the show itself decide how many people stop by. You earn a little per visitor, and the three most-visited cars take the podium and the prize money.",
      "Show judges get bored of the same build: change something between entries.",
      "Each career class also has a car show on the road: place high enough to win it. Enter from the road, or from Shows in the garage."
    ] },
    { id: 'promoter', g: 'race', t: 'Promoting your own events', cards: ['Your reputation'], see: ['calendar'], p: [
      "Host your own events (Race > Events). First get a promoter permit from City Hall: $500 a year, and no tickets in the last 30 days.",
      "Pick a venue (the Taco Shack parking lot to start; the old airfield and a weeknight rental of Pixel Dragway at 20 promoter rep; a Sunday-night invitational at 50), a date, the format (heads-up 1/8 or 1/4, a bracket, no-prep), a class rule, the entry fee, the purse and the promotion.",
      "The projection shows the field and the crowd to expect. The rental, insurance and promotion are paid when you book. The field fills by how good it looks (the purse against the fee, your rep, the promotion, the rules), and the crowd pays at the gate.",
      "On the night, race it through an eight-car ladder (write rules your car is built for), or run it from the tower and bet on a favorite. Outdoor venues can rain out (insurance pays half the rental).",
      "Full fields and a profit build your rep; a flop costs it."
    ] },

    // ---------------------------------------------------------------- building
    { id: 'parts', g: 'build', t: 'Parts, levels and unlocks', see: ['shelf', 'packages', 'risk'], p: [
      "Spend your winnings under Upgrade > Parts: engine swaps, turbos, superchargers, nitrous, gearboxes, suspension, tires and more. A part only shows for the engines and mods it goes with.",
      "Parts come in levels: Street, Sport, Pro, Race and Pro Mod (gray, green, blue, purple and orange). Higher levels unlock as you win career races. A new game starts on stock parts: the street start's wins open the Street level, a group at a time. A 🔓 on an event means winning it opens something; when it does, Uncle Ray texts you what, and the shop marks it NEW.",
      "Drag wins open the drag and shared parts (converters, transbrakes, 2-steps, big nitrous, drag radials and slicks, ladder bars and 4-links, drag coilovers and shocks, wheelie bars, drag gears and spools, Powerglides and Lencos) and the drag cars.",
      "Circuit wins open the circuit and shared parts (anti-roll bars, aero, big brakes, track tires and road-race slicks, race coilovers and shocks, race cooling, dry sump, sequential and dual-clutch boxes) and the road-course cars (M3, S2000, RX-7, Corvette Z06, GT-R, 911 Turbo). Shared parts (engine, power adders, fuel, the rest) open with whichever side gets there first.",
      "A lock tag says where a part opens. \"Class 2, section 3\": the first two events you finish in that drag section open it. \"Circuit 2, section 3\": the first win there."
    ] },
    { id: 'shelf', g: 'build', t: 'Your shelf', see: ['parts', 'garage'], p: [
      "Bought parts go on your shelf. Fit them under Upgrade > Parts: the old part comes off and goes back on your shelf, so you can swap it back, move it to another car or sell it for half price.",
      "Parts you take off go to your shelf, factory parts included. A factory part is worth a little as a used part and fits the car (or engine) it came off. Taking an aftermarket part off puts your factory one back in; if you sold it, a used one is bought for you.",
      "Engine parts are built for one engine; swapping engines takes its parts off with it.",
      "Upgrade > Shelf lists every spare part: filter by the car it fits, the kind of part and its value, sell one or everything shown, and buy back anything you sold until your next race. In My Cars you can strip a car of its parts, or strip it before you sell it."
    ] },
    { id: 'packages', g: 'build', t: 'Packages', cards: ['Packages'], see: ['parts', 'tunes'], p: [
      "In a hurry? Upgrade > Packs sells Budget, Street, Pro and Extreme kits for each group of parts, or the whole car, at 10% off.",
      "They fit a matched set of parts sized to your car and skip anything you already have that's as good. Parts they replace go to your shelf.",
      "Packages bring the ECU tune and the fuel parts their power needs. A locked tier shows where it opens."
    ] },
    { id: 'risk', g: 'build', t: 'Risk and weak links', cards: ['What limits this build'], see: ['boostheat', 'fuel', 'smallstuff'], p: [
      "Watch the risk warnings: too much power for your weakest bottom-end part (pistons, rods, crank or block), boost far past what your engine takes on its fuel (knock), or more torque than the gearbox or axles can hold can break parts mid-race. Repairs cost money.",
      "A build is only as strong as its weakest part. The shop marks the parts holding you back with a red \"!\": maxed-out injectors or pump, an ignition that misfires under boost, valve springs that float, axles that will snap. \"Why?\" under the risk boxes lists what limits the build and what fixes it.",
      "Every body has a limit: past the power the stock shell takes, it twists on the launch and can crack. Subframe connectors, a roll bar or a cage let it take more; a tube chassis takes anything.",
      "Factory fuel systems are sized for the factory engine, with about 25% to spare (less on a factory turbo engine). Add power past that and the injectors or pump can't keep up: the engine runs lean, and lean engines burn pistons. The dyno's FUEL row shows what the injectors or pump feed against what the build needs."
    ] },
    { id: 'swaps', g: 'build', t: 'Engine swaps', see: ['gearbox', 'parts'], p: [
      "An engine swap pays the shop to fit the engine, on top of the engine.",
      "An engine that sits the same way as the old one (sideways in a front-drive car, lengthways in a rear-drive car) and fits the engine bay is a bolt-in job. A sideways (transverse) engine in a rear-drive car needs an adapter kit; a lengthways engine in a front-drive car needs a RWD or lengthways AWD conversion first.",
      "A front-driver can also go AWD the way a Golf R or an Evo does, keeping its sideways engine and transaxle: the Transverse AWD Conversion adds a transfer unit, propshaft and rear diff. It's a bolt-in kit where the car had a factory AWD sibling (Civic, Integra, Golf, Metro), and fabricated where it never did.",
      "Gearboxes follow the driveline and the engine: a front-drive car (and an AWD car built from one) takes its engine's own transaxle, everything else a rear-drive gearbox; the new engine's own boxes bolt on, any other rear-drive box with an adapter. A conversion comes with a rear-drive box (a T-5, or a 4L60E for an automatic).",
      "Every size bigger than the bay was built for means cutting and fabricating, up to a tube front half for a big-block in a small car.",
      "Power is the engine's real output at the crank, as fitted in the car. Muscle cars of the 1960s were advertised with bigger \"gross\" numbers (a bare engine on a stand, no air cleaner or mufflers): the shop shows that figure beside the real one, a 426 Hemi's 350 hp (advertised 425). The dyno reads power at the wheels.",
      "Some cars come with their own factory parts that hold a shared engine back: the Camaro Z28 has the Corvette's LS1 breathing through its own exhaust and airbox (308 hp to the Corvette's 345); the automatic Camaro SS has the L99, an LS3 with a milder cam, cylinder deactivation and a 6,000 rpm limit. Upgrade those parts and they come off, like on the real car.",
      "Factory upgrades: some engines can take a better part from a higher model of their own family, like a Z06 cam in an LS1, '93 Cobra GT-40 heads on a Fox 5.0, a 440 Six Pack, or the S15's turbo on an SR20. They're marked Factory in the shop, show up only for the engines they fit, cost about what a used one does, and give the gain they gave the real car. Smaller steps than the aftermarket parts, and cheaper."
    ] },
    { id: 'boostheat', g: 'build', t: 'Boost, heat and knock', see: ['boost', 'fuel', 'nitrous'], p: [
      "Boost heats the air: the harder a compressor works, and the cheaper or smaller it is for the boost you ask, the hotter the charge. Hot air is thin (less power per psi) and knocks sooner.",
      "How much boost an engine takes depends on the engine as much as the fuel. On pump gas a low-compression (8.5:1) turbo engine takes about 20 psi with a cool intercooled charge, a 10.5:1 V8 about 12; every point of compression is about 3 psi less, and a hot charge less again.",
      "Past the knock point the tune pulls timing: each psi adds less, power stops climbing about 30% further on, and past that it detonates. Just past the knock point is safe; the closer to where power stops, the hotter the exhaust and the bigger the engine risk (about 3% a pass right where power stops).",
      "Knock is worst at peak torque and eases as the revs rise. Low-compression pistons, E85, race gas, methanol and water-meth all let an engine take more.",
      "An intercooler takes most of the heat back out (an ice-tank air-to-water core even cools below the air outside), and E85 and methanol cool the charge as they evaporate, which is why blown alcohol cars skip the intercooler. Factory turbo engines come with their own intercooler and are built for their factory boost.",
      "A hired tuner on Safe stops at the knock point; Balanced and On the edge run past it and say what risk they leave. The garage shows your intake temperature, knock point and where power stops; the dyno marks where timing gets pulled."
    ] },
    { id: 'boost', g: 'build', t: 'Turbos, blowers and boost control', see: ['boostheat', 'gearbox', 'tune-Engine'], p: [
      "A turbo's wastegate spring is the least boost it runs (the gate opens at spring pressure). With no boost controller it stays at the spring; a manual controller takes it to about twice the spring, an electronic one up to what the turbo's compressor can make.",
      "An internal gate can't dump enough exhaust when the turbo is small for the engine, so boost creeps past the target near redline, and more at a low target; a ported gate halves the creep and an external gate stops it. An external gate's spring is yours to pick (Setup, Wastegate Spring, 5 to 18 psi): a soft spring runs low boost cleanly.",
      "Factory turbos run what the ECU asks for, about 40% more with a flash. Blowers are set by the pulley. The Tune screen shows your range; the \"?\" by Boost Pressure says exactly what sets it.",
      "Boost by gear: with an electronic boost controller (or a tuned factory turbo ECU) you can cap the boost in each gear, the way racers do: less in 1st and 2nd where the tires can't take it, the full target from where they can. On a car that spins, a lower 1st-gear boost is often quicker than full boost and traction control.",
      "Head studs: factory head bolts stretch past about 22 psi and the head lifts off the gasket (a factory turbo engine holds a little more than its own boost). Studs and an MLS gasket hold about 40 psi, an O-ringed block about 75."
    ] },
    { id: 'fuel', g: 'build', t: 'Fuel, carbs and ECU tunes', cards: ['Jets'], see: ['boostheat', 'risk', 'nitrous'], p: [
      "Some parts need an ECU tune (a Street Tune Flash or a standalone ECU), just like a real car. Bigger injectors run pig-rich without one; E85 and methanol run lean; a turbo or supercharger kit only runs about 5 psi on the stock ECU; stage 2 and bigger cams surge and lose power.",
      "A stage 1 cam runs on the stock ECU, but makes only about half its gain until it's tuned. A performance chip is not a tune. Parts that need one say NEEDS TUNE in the shop.",
      "Bolt-ons (air filters, intakes, throttle bodies, headers, exhausts, ported heads, a turbo manifold or downpipe) run fine on the stock ECU but make only about two-thirds of their gain; a tune gets the rest. So a tune alone adds a little, and a tune on a car with bolt-ons adds a lot more. Carbureted engines get theirs from the jets.",
      "Older engines come carbureted (Fuel & Spark > Carburetor & Induction). The carb's airflow caps the power (about 0.82 hp per cfm), and its jets set the mixture. Bigger heads, cams and headers lean it out, so jet up after them.",
      "The Tune screen's plug reading shows where you are (a data logger adds the wideband ratio), or the tuner jets it. Vacuum secondaries open softly off the line, a double pumper hits hard, a carb far too big stumbles.",
      "Boost needs a carb built for it: a Draw-Through Kit puts the carb ahead of a turbo or centrifugal (up to 10 psi on the carb you have, no intercooler), a blow-through carb takes up to 22 psi, and Roots or screw blowers sit on blower carbs; E85 and methanol need an alcohol carb; a 2-step works through a CDI ignition box.",
      "A stock carbureted V8 has no rev limiter: it revs until the valves float. A rev limiter box (Fuel & Spark) or a CDI box gives you one to set in the tuner. The Beetle's distributor rotor cuts the spark at its redline.",
      "Or convert: a throttle-body EFI kit tunes itself (no jets), and a port EFI conversion opens up the injector, pump and ECU upgrades. A factory carb you take off is worth something to a restorer."
    ] },
    { id: 'nitrous', g: 'build', t: 'Nitrous', see: ['boostheat', 'fuel', 'tune-Nitrous'], p: [
      "Nitrous needs fuel too. A dry kit adds its fuel through your injectors, so the injectors and pump must feed the engine plus the shot; a wet kit sprays its own fuel but draws it from your pump; the big foggers bring their own. Short on fuel, the spray runs lean and can burn a piston: the dyno shows SPRAY FUEL.",
      "Nitrous on a boosted engine: the shot burns fast and adds cylinder pressure, so the tune pulls timing for it (about 2 degrees per 50 hp on a V8, more on a small engine). On boost that means it knocks sooner while it sprays, and the Tune screen says by how much. A big shot on a lot of boost needs less boost, better fuel or lower compression.",
      "Through the rounds of an elimination an unheated bottle doesn't fully recover; spares come in the pit gear (full bottles), and the biggest race days sell refills. A 15 lb bottle (Power Adders, with a kit) loses less pressure each pass.",
      "On a circuit nitrous is allowed only in the Unlimited races (the career's Unlimited class, the Circuit King and the Unlimited GP); everywhere else the bottle stays shut. Driving yourself, tap ARM (or N on a keyboard): it sprays whenever you're flat out above 3,000 rpm and stops when you lift, brake or shift. The dash shows the bottle left. A 10 lb bottle lasts only a lap or a few of spraying on every straight; it's full at the start of every race and every Drive a lap, the endurance stop swaps in a full one, and the power fades as it runs low (the Bottle Heater keeps it strong longer). A 15 lb bottle lasts half as long again. Your hired drivers ration it over the race.",
      "A best lap you set spraying nitrous (Drive a lap) is marked N2O; where the bottle's shut, your grid slot comes from your best lap without it."
    ] },
    { id: 'gearbox', g: 'build', t: 'Gearboxes and converters', see: ['boost', 'swaps', 'tune-Drivetrain'], p: [
      "Every gearbox is a real one (the TH400, the 200-4R, the T56, the V160, the GR6...), sold once. Upgrade > Parts > Gearbox lists your box first, then the boxes that bolt to your engine, the race boxes, and (folded away) any other rear-drive box: those need an adapter for your engine ($600 a manual, $700 an automatic, fitted).",
      "Each box says what it holds (lb-ft at the crank) against what your engine makes. Tap your box to build it up: Stock, then Stage 1 to 4 where real builders sell them (racing frictions and a shift kit first, then drums and sprags, then 300M shafts, then a billet case). Some boxes top out early and say what to go to next. A stage costs the build and 8 hours in the shop; stages open with the drivetrain levels (Stage 1-2 at Class 1 section 3, Stage 3 at Class 2 section 3, Stage 4 at Class 3 section 3).",
      "What's inside (in the box's window) lists its parts and what each holds; the weakest goes first. Past what it holds, every pass has a chance to break it, and a break can take more with it: burnt clutches are just the clutches, but a snapped input shaft can take its drum, and one time in four grenade the whole box (a new box). The shop bill lists what broke and what it took; while it's apart you can have it built a stage up for the difference.",
      "The rear- and mid-engine cars (Beetle, 911, Aventador) and the GT-R keep their own box (it sits at the back). The STI and R34 take their own box or the 6-speed sequential; anything else needs the RWD conversion first. A front-driver's transaxle only bolts to its own engine.",
      "Big-power gearboxes are the ones real drag cars run. Turbo and blown Pro Mod and Radial vs Tire cars mostly use converter automatics: a Powerglide built to Stage 4 (2 speeds, light, the quickest-shifting automatic) or a TH400 built to Stage 4 (an extra gear for heavy cars and big tires).",
      "Pro Stock and many nitrous cars shift a clutchless 5-speed in a few hundredths of a second; a clutched dog box is the tough sportsman choice; a heavy-duty sequential is what the 2000 hp import builds run; and the Lenco air-shift holds the most of all.",
      "Torque converters slip: a tight street converter about 3% at the top end, a loose race converter 5-7% (more with more power).",
      "A lockup race converter has a clutch inside that locks the engine to the gearbox once you're moving: a few more mph and a little ET, from the gear you pick in Tune. Like a real lockup controller it never locks at the hit: in 1st it waits until the gearbox is turning near the converter's stall speed. Locking earlier gains mph but drops the revs, which can pull a big turbo off boost. It needs an automatic with a lockup circuit: a Powerglide or TH400 built to Stage 4, or a factory electronic automatic.",
      "Match the converter to the turbo. On the transbrake the engine only revs to about the converter's stall speed, whatever the 2-step is set to, and when the car leaves the converter holds it near there. A big turbo that only makes boost at 6500 rpm behind a 5000 stall converter leaves with little boost and falls on its face. Turbo Pro Mods run converters that flash to 6000-7000 rpm; the shop marks a converter that's too tight for your turbo."
    ] },
    { id: 'traction', g: 'build', t: 'Traction control', see: ['wheelspin', 'boost', 'tune-Engine'], p: [
      "Traction control (Race ECU) works like modern drag traction management: the ECU compares the drive wheels' speed with the car's and, when they spin past your target slip, pulls ignition timing to take torque away.",
      "It comes in and out smoothly and leaves the throttle wide open, so the turbos stay lit. Spin that keeps going gets a soft cut (dropping cylinders) on top; a short spin at the hit that the tires recover from gets only a little retard.",
      "Set the target slip (radials 8-12%, slicks 10-15%) and the response: too soft lets the tires spin, too hard and it hunts and shakes.",
      "It can't make up for too much power for the tire: a car that needs it all the way down the track needs more tire, less power at the hit, or a softer launch."
    ] },
    { id: 'smallstuff', g: 'build', t: 'The small stuff, cooling and safety', see: ['boost', 'licenses'], p: [
      "The small stuff real builds have: underdrive pulleys and an electric water pump free up 1-3% of the power the accessories take. Water-methanol injection cools the charge and acts like more octane, worth a few psi more boost on pump gas. Solid engine and trans mounts put more of the hit into the tires.",
      "Cooling: the radiator is sized for the car's factory engine. Make far more power and the car runs hot over a long circuit race and loses pace as the ECU pulls timing; a bigger radiator and oil cooler fix it. Drag passes are too short to notice.",
      "Safety: tech wants a roll bar, a cage and a parachute by how quick the car is (see Licenses and tech)."
    ] },
    { id: 'wheels', g: 'build', t: 'Wheels and tires', cards: ['Wheel sizes'], see: ['wheelspin', 'wear', 'corners'], p: [
      "Each axle has its own wheel and tire (Upgrade > Parts > Wheels & Tires). A tire goes on a wheel of its diameter and one of its widths: the shop marks what fits.",
      "Tires are picked in steps: the type (its bars show grip, how long it lasts and how it does on the street), the rim size, the width, then the height. Sizes that won't fit are grayed out with the reason; another rim size comes with wheels to buy. Ray's pick on top is the tire he'd fit for that set.",
      "Taller sidewalls (a 15 in wheel) give on the hit; a wider wheel stretches the tire and steadies it. Bias slicks grow taller down the track; radial slicks don't wrinkle and repeat pass after pass.",
      "Big brakes need big wheels (drag brakes clear 15s).",
      "Wider tires need room: rolled and pulled fenders give about an inch at either end (Suspension > Front / Rear Wheel Wells), tubs make room for big rear slicks on a rear-drive car, and a front-drive car's one-piece front end takes a big front slick.",
      "Taller tires need room too: each car's wells take a tire only so tall. Fender work, mini-tubs (about 2 in) and full tubs (any height) add to it, and so does the ride height: raising the car on coilovers clears taller tires (up to 3 in more); lowering takes room away.",
      "Big 22 and 24 in wheels go on low-profile tires on a car and tall ones on a truck: they look the part and weigh a lot. A car whose wheels and tires don't fit can't race until it's fixed."
    ,
      "Two sets: each car can have a drag set and a circuit set of wheels and tires (Upgrade > Parts, a wheel or tire slot: Drag set | Circuit set). Drag races need the drag set on, circuit races the circuit set; a race offers the swap when the other is on (30 min yourself, or the shop). Circuit ratings always read the circuit set.",
      "A part can be on both sets: when the other set has a different wheel or tire in a slot, \"Use on both sets\" puts it on this one too (no part to buy). It stays on when you swap. Fitting over it asks: both sets, or only this one. A wheel on both sets with a different tire on each (or tires on both on different wheels) means the tires are remounted at every swap: an hour a pair."
    ] },
    { id: 'wear', g: 'build', t: 'Wear', see: ['wheels', 'raceday'], p: [
      "Every pass wears your drive tires (the burnout and wheelspin most) and a manual's clutch discs. Worn tires grip less (soft tires wear fastest: an Extreme or an R-compound goes much sooner than an Economy); a worn clutch holds less. On an AWD car all four tires drive, so the fronts wear too, by the weight on them.",
      "Fit fresh ones from the garage or the timeslip; the worn ones go on your shelf. The garage, the pit and the slip show wear once it's half gone.",
      "Through the rounds of an elimination the engine and an unheated nitrous bottle don't fully recover."
    ] },

    // ---------------------------------------------------------------- tuning
    { id: 'grip', g: 'tune', t: 'Grip and the launch', see: ['wheelspin', 'suspension', 'data'], p: [
      "Grip comes from tire compound, tire pressure (each tire has an ideal psi), tire temperature and weight transfer. Ladder bars and 4-links, springs and shocks change how hard the car hits the tires.",
      "Gearing, launch rpm, boost and throttle management decide whether you hook or go up in smoke.",
      "Use the Dyno to see your power curve. There are no predicted times: make a practice pass (free) to see whether a change helped."
    ] },
    { id: 'wheelspin', g: 'tune', t: 'Track, wheelspin and tire shake', see: ['traction', 'grip', 'wheels'], p: [
      "A prepped strip is sticky (drag tires love it); a no-prep surface and the street are not (slicks lose the most, street tires the least). At night the track is colder and grips less. The air temperature doesn't change the engine: it makes the same power day or night. The race intro and the timeslip show the day's conditions.",
      "Wheelspin costs. A tire turning near its peak slip barely warms; one spinning hard pours heat into the surface of the tread in tenths of a second, and past what the compound takes it goes greasy and grips less (it sheds the heat again in about a second).",
      "A drag radial is the least forgiving (they want to be dead-hooked), a slick is built to live with a little slip, a street tire keeps most of its grip even sliding. That's what the traction tools are for: the 2-step, boost by gear, traction control, a slider clutch (its base pressure and lockup timer are in Tune) or a converter.",
      "Burnouts heat the tires. Drag radials have a narrow window and go greasy when overheated; slicks take more heat.",
      "Tire shake: a radial or slick loaded right at its limit can start to shake the car early in the run. Lift (pedal it) and get back in, or ride it out and risk the driveline. Lower tire pressure makes it more likely; stiffer rear rebound damps it."
    ] },
    { id: 'suspension', g: 'tune', t: 'Suspension', see: ['fwd', 'tune-Suspension', 'grip'], p: [
      "With coilovers and adjustable shocks you can set the ride height, spring rates, bump and rebound at each end, a front travel limiter, anti-squat and the wheelie bar height.",
      "A soft, loose front lets the nose rise and pushes weight onto the rear tires; too loose and it wheelies and bounces. Too low and the rear bottoms out on the bump stops."
    ] },
    { id: 'fwd', g: 'tune', t: 'Front-drive drag cars', see: ['suspension', 'wheels'], p: [
      "Front-drive drag cars work the other way: every bit of weight that moves back comes off the drive tires.",
      "Keep weight up front (the race battery stays in the engine bay, front ballast, weight reduction strips the back half), and fit the biggest front slick the wells take (fender work makes room).",
      "Set wheelie bars low (they hold the nose down so the weight stays on the front tires), stiffen or lock out the rear so it doesn't squat, and fit a front traction bar against wheel hop.",
      "Their axles are the front halfshafts (Drivetrain > Axles)."
    ] },
    { id: 'data', g: 'tune', t: 'Data and the logbook', cards: ['The logbook'], see: ['tuners', 'bracket'], p: [
      "The Logbook (Upgrade) keeps every pass with its conditions and its timeslip. RT is your reaction time; 60', 330', 1/8 and 1/4 are the times to 60 feet, 330 feet, the eighth and the quarter mile; mph is the speed through the eighth and the quarter.",
      "A data logger (Fuel & Spark) records each pass. After a race the slip says the one thing to fix (\"Hit the rev limiter in 2nd\", \"Spun the tires from 0.4 to 1.1 s\"), the hired tuner reads your passes from it (a better tune in fewer passes; with a Race logger they rerun a pass the tires spun on), and the Logbook shows the graphs.",
      "Basic logger: rpm, speed, gear, and a wideband for carb jets. Race: adds wheelspin and boost. Pro: adds air/fuel, the timing the traction control pulled, g-force and the shocks.",
      "Dyno pulls cost money and read wheel horsepower, SAE corrected."
    ] },
    { id: 'tuners', g: 'tune', t: 'Hired tuners and drivers', see: ['data', 'team', 'testlap'], p: [
      "A tuner (Setup) does the engine on the dyno (watch every pull, or skip it), then works the car at the track the way drag tuners do.",
      "Traction first (tire pressure, the front end, the instant center, the rear shocks, wheelie bars), then the launch (boost in 1st and 2nd, the 2-step, launch throttle, traction control), then the converter and the gear (geared to cross the stripe near peak power, never taller than the factory ratio unless the car tops out), then the nitrous timing.",
      "They tune the car to run flat out from the hit to the stripe, so the driver never has to lift (that's what the 2-step, boost by gear and traction control are for), one change a pass, reading each slip for what it's worth: a consistent driver's slips say more.",
      "A local tuner sticks to the basics; a good chassis tuner works the shocks and the instant center; a pro, everything. Watch a pass, skip it, or let your driver run the rest.",
      "Book a local or pro freelancer by the day, or hire a staff tuner on the Team screen who works for their salary and gets better with every session.",
      "Your drag drivers pedal wheelspin and tire shake (further if the spin keeps going, less on a turbo: lifting costs it the boost), wait to shift if the next gear would bog the car, and short-shift when it has more than the tires can take.",
      "Sim mode (Settings) leaves the reading of all of it to you."
    ] },

    // ---------------------------------------------------------------- circuit & team
    { id: 'ccareer', g: 'circuit', t: 'The circuit career', cards: ['The circuit ladder', 'Spec rules', 'The regulars'], see: ['team', 'openraces', 'corners', 'kings'], p: [
      "The circuit is a career of its own, run by your team (Race > Circuit): six classes, each with its spec series. Club (Spec Miata), Touring (Spec E46), Sport (Corvette Cup), GT (Porsche Carrera Cup), GT Pro (Lamborghini Super Trofeo) and Unlimited (the World Final).",
      "Your drivers race them in your cars (you start with a rookie). A class allows cars whose ideal lap at Pixel Raceway is no quicker than its limit: its circuit rating letter and below (Unlimited: any car; dragsters and Pro Mods can't turn, so they stay home).",
      "Each class is a road of sections of four events, then the Championship. Club has three sections of Hot Lap, Sprint, Night and Feature; the other classes have five of Sprint, Spec, Night and Feature, with Endurance in the Feature's place in Touring's last section and in sections 3 and 5 from Sport up. A section opens when 3 of its 4 are cleared (on the circuit, won). Win the Championship and the next circuit class opens.",
      "Hot Laps (Club, Sundays): one flying lap at Pixel Raceway from a rolling start, against the clock; beat the quickest regular's lap to win, and the regulars' laps set the places behind. Driving it yourself, the target is on screen with your gap to it (and a ghost car at its pace); a lap off the track or one you rewound doesn't count, so keep going: the next lap counts.",
      "Sprints: Pixel Raceway, Sunday race days. Spec races (Sundays, from Touring): everyone in the series car, rented for the event or your own built to the series rules (Spec rules on the event card). Night races: the street circuits, Saturday nights. Features: the section's long race, about 8 minutes on a different track each section (Sundays at Pixel Raceway, Saturday nights on the street circuits), from a handicap start, paying 1.5x per minute.",
      "Drive any career race yourself (Hot Laps, Sprints, Night races, Features, Championships, Spec, Endurance, the Circuit King): on the entry screen You is picked first (no wage, no license needed; tap a driver to send them instead) and the race is yours in 3D, against the field. Sprints, Night and Spec races (and open races) are short, 2 laps (Route 99: 1), with a handicap start: the field lines up slowest first, quickest at the back, and the quicker your car the further back you start (never on pole), so every race is a fight through the pack. Features keep the handicap start over their 8 minutes; Championships (about 8 minutes too) and endurance races keep qualifying: your best lap in that car at that track (Drive a lap, in Practice) sets your place on the grid. Bumping is allowed and does no damage, and rivals leave you room when you're alongside; rewind works in races too. Retiring, or closing the game mid-race, puts you last.",
      "On the grid, rev it with the gas while the lights count down: the tach shows a green launch zone. Leave the line with the needle in the green for a clean start; too many revs and the tires spin, too few and it bogs down, either way you lose a little for about a second. With Auto-gas on, the revs sit in the green for you.",
      "Rivals make mistakes too: now and then one runs wide or brakes too early and loses one to three seconds. The entry screen shows where you stand as a bar, quicker to the left: the rivals' pace at that track, your car's ideal lap and your best driven lap there. Difficulty (Settings) makes the rivals quicker or slower, with bigger or smaller prizes.",
      "Nitrous: in the Unlimited races only, ARM by PIT sprays your shot whenever you're flat out, while the bottle lasts (the dash shows what's left).",
      "A Spec race you drive yourself: in your own car built to the spec, or in the rental. A hard hit on a wall or another car (a big thud) bends the rental, a quarter of the rental fee each, charged after the race; rewind before the hit and it never happened.",
      "Endurance yourself: you and a hired co-driver share the car (Swap who starts decides who drives first). In your stint press PIT and the stop is automatic: the car boxes at the end of that lap, takes its fuel (and tires, if you chose them), and your co-driver takes it from there; watch their stint at 1x, 4x or 8x, or skip to the flag. If they start, skip to your stint and you take over at their stop. Haven't pitted by your last lap but one? The car boxes that lap. Rewind works in your own stint only.",
      "Endurance (Sundays): the long race (about half an hour) in your own car, two of your drivers sharing it with one stop for the driver change and fuel. You pick who starts, the stop lap and new tires; your mechanic speeds the stop. Endurance races keep their length (about three times an old Sprint) and pay 1.5x per minute of a short race; so do the Features and the Championship.",
      "Each event runs once a week against ten cars: you and nine of the class's twelve regulars, quicker section by section (a Hot Lap: your lap against nine of theirs). Only the win finishes an event; the top five are paid.",
      "Your drivers need a license: the drivers' school ($495, a weekend at Pixel Raceway) gives a novice permit for class 1, and three race weekends on it the full license for class 2 up. Open races, team races and the Night Series need none."
    ] },
    { id: 'team', g: 'circuit', t: 'Your team', cards: ['Circuit drivers', 'Drag drivers', 'Tuners', 'Mechanic', 'Driver skills'], see: ['ccareer', 'tuners', 'pitgear'], p: [
      "Team (on the garage) is your people: up to three circuit drivers, two drag drivers, a drag tuner and a circuit tuner, and a mechanic. Hire from the hiring board: a signing fee, then wages (drivers and the mechanic by the race, tuners a salary on the 1st).",
      "Circuit drivers have three skills: Braking (how close to the car's braking limit they brake), Cornering (how much of its grip they use in the turns) and Consistency (how steady their laps are and how often they make a mistake). In the entry window they read B, C and K.",
      "Skills grow every race up to the driver's potential (the stars): young drivers have the most room to grow.",
      "Drag drivers can take your seat at drag race days (not King races or pink slips) and make your test passes: reaction, launch and consistency, growing as they race.",
      "Tuners: one for each side (drag and circuit), on a salary paid the 1st of the month. A staff tuner's sessions cost only the dyno time, fuel and wear.",
      "The mechanic works your pit at drag race days (tire and bottle swaps, axles, clutches, transmissions, with the tools for it) and your circuit endurance stops, where the driver change and tires go quicker by their skill. Paid by the race day.",
      "The board gets new faces every three races, or scout now for a fee. The circuit career wants licensed drivers: the board says who comes licensed (drivers averaging 50 or more); a rookie goes to the drivers' school ($495, the next weekend at Pixel Raceway) for a novice permit, and three race weekends on it earn the full license."
    ] },
    { id: 'classes', g: 'build', t: 'Car classes and ratings', see: ['ccareer', 'openraces'], p: [
      "Every car has two ratings, a number and a class letter (bigger is quicker): a circuit rating and a drag rating. They show in the garage, at the top of Upgrade > Parts, in a part's window (before and after) and on the race cards.",
      "The circuit rating comes from the car's ideal lap at Pixel Raceway (its circuit set of wheels and tires, its circuit setup). D up to 400 is Club (1:44 and slower), C Touring (to 1:38), B Sport (to 1:34), A GT (to 1:29), S GT Pro (to 1:25), R Unlimited. A class takes its letter and below; the career and the open races use the same six.",
      "The drag rating comes from the car's 1/4 mile estimate, lettered like the drag classes' fields: D 14.5 s and slower (Class 1), C to 12.5, B to 10.7, A to 9.1, S to 7.4, R quicker. It only shows where you stand: a quicker car still just wins.",
      "Too quick for a class: the Restrictor Plate Set (Bolt-Ons, opens with the first turbo) takes power away. Pick the plate in Setup (Engine): each lets in less air, so the top end drops. It comes out for drag races and goes back in for circuit races, 10 minutes each (offered when you enter). Slower tires or fewer parts work too, and a few cars built for different things work best."
    ] },
    { id: 'openraces', g: 'circuit', t: 'Open races, the Night Series and team races', cards: ['Circuit races', 'Team race', 'The season'], see: ['ccareer', 'team'], p: [
      "Open circuit races (Race > Circuit > Open races) are by class, the career's six (Club Cup D, Touring Cup C, Sport Series B, GT Challenge A, Supercar Trophy S, Unlimited GP R): a car may enter if its circuit rating is the class's letter or below, so a quick car moves up. Pick a car and a free driver, pay the entry and wage, and the race runs at 4x real time against five AI teams: a handicap start sets the grid (the quicker your car and driver, the further back), then every lap, overtake and mistake plays out on the map.",
      "Watch it live on the track map or go do something else; the speed chips run it at 4x or 8x real time. While a car is at the track it can't be drag raced, worked on, shown or sold.",
      "Or watch your driver race it in 3D: tap Watch in 3D on the entry screen (any race a driver of yours can run, wherever you could drive it: Pixel Raceway and the four street circuits). The race happens now, on screen: your driver drives on the autopilot at their own pace, with their own mistakes, and the 3D race is the result. Watch at 1x, 4x or 8x, or skip to the flag; leaving early skips to the flag too. Tell your driver how hard to go: Push is a little quicker with more mistakes and a bit more tire wear (a steadier driver makes fewer), Save it a little slower and cleaner, easier on the tires. The rivals race at your difficulty (Settings) with its prizes, as when you drive. A Night Series round can be watched the same way (Watch it in 3D on the season's card).",
      "Races run at Pixel Raceway or at four night street circuits, Underground style: Bayview Airfield (runway, cone hairpin, hangars), the Route 99 Loop (flat-out freeway and two city blocks), Canyon Run (a narrow back road with switchbacks) and the Downtown Grand Prix (square corners between the towers). Each favors different cars: power on the highway, a light, nimble car in the canyon. Night races pay 25% more.",
      "The Night Series is a championship across the four street circuits: one car and driver all season against the same five rivals, points 25-18-15-12-10-8 each round, and a title prize for the top three. Run each round when you're ready; you can work on the car in between, as long as it stays in its class.",
      "Team races come by invitation: now and then another team invites yours to a 2v2v2 (a card on the Races tab and a text), at your class, and the invitation stands for four races. They never come with fewer than two circuit drivers on the team, and more often with three.",
      "Two of your cars and drivers race two AI teams of two. Every car scores 25-18-15-12-10-8 by where it finishes, and the team with the most points wins (a tie goes to the better best finish). It costs two entries and two wages; the winning team takes 1.6x the class win prize, second 0.8x, third 0.3x.",
      "You can drive open races, Night Series seasons and team races yourself too: You is picked first on the entry screen. A season you start yourself is yours every round (Drive round 2 ▶ and so on); in a team race you drive one car and your driver the other, on track with you.",
      "Prize money goes to the same bank as drag racing, and the circuit career opens the circuit parts and road-course cars, so you can play either side of the game on its own."
    ] },
    { id: 'testlap', g: 'circuit', t: 'Test laps and setups', cards: ['Test laps'], see: ['corners', 'tuners'], p: [
      "Race > Circuit > Test laps takes your car to the test track: the team's test driver runs one flying lap of Pixel Raceway on the ideal line, braking as late as the tires allow. Watch it at 1x or 4x, or skip to the result. It's free, and each car keeps its best lap.",
      "The test lap runs your own Tune settings: the same parts and tune as the drag strip, except anti-roll bar balance, tires and brakes matter far more here.",
      "Drive a lap ▶ (at every track; the four street circuits at night) puts you behind the wheel in 3D: the same car, parts and tune, driven by you. Steer with the arrow buttons (a tap is a small correction, holding turns harder), or switch to Slide (touch the left side and slide: the further you slide, the more it steers) or Tilt; gas and brake are on the right. CAM switches between the chase and cockpit views.",
      "Test race ▶ (on the title screen, and next to Drive a lap) puts you straight into a 3D race that counts for nothing: pick the track, 6, 10 or 12 cars and 1 to 5 laps. The rivals are your car's class at your Settings difficulty. No entry fee, no prize, no tire wear, nothing saved; Again runs it with a new field.",
      "The ❚❚ menu has the assists, each on or off (steering help, ABS, traction control, automatic gears), the racing line on the road, from your car's nose on (the full line, or braking and turns only; it shows your speed: green where you can take it as you are, yellow to lift, red to brake now), pedals that press harder lower down, the ghost of the ideal lap, tilt steering and auto-gas. Hold ◀◀ to rewind up to 30 seconds: going back before a mistake undoes it. Your best clean lap is kept for each car and track; a lap doesn't count if the whole car leaves the track (unless you rewind to before it).",
      "The street circuits are at night, lit by street lamps and floodlights and your headlights (the canyon has no lamps but in its tunnel: it's a mountain road, the cliff on your left and the drop to the valley on your right). Their walls are close: a scrape costs speed, a hard hit bounces you off, and sliding along a wall is never quicker than taking the corner. Brighter night in the ❚❚ menu lifts the dark for a bright room or a dimmed screen.",
      "Circuit setups: a test day at Pixel Raceway (Test day on the Team screen, or Race > Circuit > Test laps) with your circuit tuner, or a freelancer, and one of your circuit drivers.",
      "In stints of three laps the tuner works through what the car's parts allow, in the order a test day goes: tire pressure, ride heights, roll-bar balance, then the final drive last, and keeps what the clock says is quicker.",
      "A tuner who reads data well isn't fooled by a driver's scrappy lap; a weaker one can keep a change that only looked quicker. The setup they leave is used for circuit races only, so the drag tune stays as it is."
    ] },
    { id: 'corners', g: 'circuit', t: 'Corners, grip and balance', see: ['testlap', 'wheels', 'tune-Suspension'], p: [
      "A lap is worked out like the lap simulators race teams use: the fastest speed the car can hold through every corner, braking into each one and driving out with the real engine, gearing, shift times, turbo lag and drag. The same parts and tune run the quarter mile and the lap.",
      "Corners are about grip. Drag radials and slicks hook off the line but slide in corners; street, R-compound track tires and road-race slicks corner far harder.",
      "New rear tires on a rear-drive car leave the factory fronts on: Matching Tires All Round puts the same tires on all four, and skinny front runners let go early.",
      "Springs, shocks and anti-roll bars keep the car flat, downforce presses it into the track at speed, and a big brake kit stops shorter. The shop shows what each of these parts does to cornering grip (g) and the 70-0 mph stop.",
      "Balance: when the front tires give up first the car understeers (pushes wide); when the rears do, it oversteers. Front-heavy cars understeer. Adjustable race anti-roll bars move the balance in Tune: toward the front (+) for more understeer, the rear (-) for more oversteer. Close to neutral is fastest.",
      "The Circuit screen shows the balance, the skidpad g, the 70-0 stop, and a speed trace of the lap with every corner, against the car's best."
    ] },

    // ---------------------------------------------------------------- more
    { id: 'sounds', g: 'more', t: 'Engine sounds', see: [], credits: true, p: [
      "Every engine is voiced by recordings of real cars, played the way Need for Speed Underground 2 and most racing games do it: a ladder of seamless loops, one every 10% of rpm, each holding the engine steady at one rpm, with separate pulling and coasting sounds.",
      "The two loops either side of your rpm play together, tuned to the exact rpm. Your exhaust parts change its tone; turbos, blowers, the rev limiter and backfires are added on top.",
      "Recordings from Wikimedia Commons (CC BY 3.0), the Internet Archive (CC BY 4.0) and Freesound (CC BY 4.0 and CC0):"
    ] }
  ];
})();

// ---------------------------------------------------------------- the glossary
// [term, meaning, other spellings, a topic for more]. A term in capitals
// (ET, RT, TC...) only matches in capitals.
(function () {
  'use strict';
  window.DR.GLOSSARY = [
    ['ET', 'Elapsed time: from leaving the start line to crossing the finish line. Your reaction time isn\'t in it.', ['elapsed time'], 'data'],
    ['Reaction time', 'How long after the green you leave the line (RT on the slip). Leave before the green and it\'s a red light.', ['RT'], 'firstrace'],
    ['Red light', 'Leaving the line before the green: you lose the race.', [], 'firstrace'],
    ['60-foot', 'The time to the first 60 feet: how well the car launched. Most of a good ET is made here.', ['60 ft', "60'", '60-foot time'], 'data'],
    ['Trap speed', 'The speed through the finish line (mph on the slip). It says how much power the car has; the ET says how well it used it.', [], 'data'],
    ['Quarter mile', 'The classic drag distance, 1,320 feet (1/4 on the slip). The eighth mile is half of it, 660 feet (1/8).', ['eighth mile', '1/4 mile', '1/8 mile'], 'dragcareer'],
    ['Heads-up', 'Racing with no handicap: both cars leave together and the first to the finish wins.', ['heads-up racing'], 'dragcareer'],
    ['Street start', 'A new game\'s first races: two street nights and two night sprints. They open your first upgrades, the strip\'s career and your team\'s circuit career.', ['the street start'], 'streetstart'],
    ['Test & Tune', 'A night at the strip against the clock. In the career: three passes, the best counts, and beating the target clears it.', ['test and tune', 'test & tunes'], 'dragcareer'],
    ['Grudge Night', 'A career night at the strip: a card of heads-up races against the class\'s regulars on a prepped eighth, lose one at most.', ['grudge'], 'dragcareer'],
    ['Crew', 'A street spot\'s three regulars and their boss. First wins pay a purse or an early part; beat the crew and the boss calls you out.', ['boss', 'crews'], 'street'],
    ['Early part', 'One part from the next level up, opened before the rest of its level: won from a street crew or boss.', ['early parts'], 'street'],
    ['Midnight Madness', 'Wednesday nights at the strip: street beefs settled legally, one race for a stake against an Easy, Even or Tough challenger.', [], 'street'],
    ['Shootout', 'One time trial pairs you with the regular nearest your time, then best of three, heads-up.', ['shootouts'], 'dragcareer'],
    ['Dial-in', 'In a bracket race, the ET you say you\'ll run. The slower dial leaves first, by the difference.', ['dial', 'dial-ins'], 'bracket'],
    ['Breakout', 'In a bracket race, running quicker than your dial-in. It loses the race.', ['breaks out', 'break out'], 'bracket'],
    ['No-prep', 'Racing on a strip with no traction compound: little grip, 1/8 mile from a dig, and nobody shows times.', [], 'dragcareer'],
    ['Prepped strip', 'A strip sprayed with traction compound and rubbered in: sticky, and drag tires love it.', ['prepped'], 'wheelspin'],
    ['Dig', 'A start from a standstill (not a rolling start).', [], 'dragcareer'],
    ['Callout', 'A street racer on a list night: you race each callout once, slowest first.', ['callouts', 'list night'], 'dragcareer'],
    ['Pink slips', 'Racing for the cars: the winner takes the loser\'s car.', ['pinks'], 'kings'],
    ['Burnout', 'Spinning the drive tires in the box before a run to heat and clean them.', ['burnouts'], 'firstrace'],
    ['Line lock', 'Holds the front brakes so the rear tires can spin for the burnout (LCK on the dash).', [], 'firstrace'],
    ['Staging', 'Rolling into the beams at the start line. The tree comes down once both cars are staged.', ['staged'], 'firstrace'],
    ['Christmas tree', 'The starting lights: ambers, then green. A Sportsman tree counts down amber by amber; a Pro tree flashes all the ambers at once, with the green 0.4 s later.', ['the tree', 'Pro tree'], 'settings'],
    ['2-step', 'A second rev limiter that holds the engine at your launch rpm on the line (2ST on the dash). On a turbo it builds boost too.', ['two-step'], 'traction'],
    ['Transbrake', 'Holds an automatic on the line at full throttle; let go to launch (TB on the dash).', ['transbrakes'], 'gearbox'],
    ['Torque converter', 'The fluid coupling between the engine and an automatic. It slips, which lets the engine rev at the hit.', ['converter', 'converters'], 'gearbox'],
    ['Stall speed', 'How high an automatic\'s converter lets the engine rev against the brakes or the transbrake (low, medium or high stall).', ['stall'], 'gearbox'],
    ['Lockup converter', 'A converter with a clutch inside that stops it slipping once you\'re moving: a few more mph.', ['lockup race converter'], 'gearbox'],
    ['Powerglide', 'A light 2-speed automatic, the classic drag gearbox.', [], 'gearbox'],
    ['Wastegate', 'A valve that lets exhaust bypass a turbo to hold the boost. Its spring sets the least boost the turbo runs.', ['wastegates'], 'boost'],
    ['Boost creep', 'Boost climbing past the target near redline, when the wastegate can\'t dump enough exhaust.', [], 'boost'],
    ['Boost controller', 'Raises boost above the wastegate spring: a manual one to about twice the spring, an electronic one up to what the turbo can make (and boost by gear).', ['electronic boost controller', 'boost controllers'], 'boost'],
    ['Intercooler', 'Cools the air after the compressor: cooler air is denser and knocks later.', ['intercooled'], 'boostheat'],
    ['Knock', 'The fuel going off on its own under pressure (detonation). Past the knock point the tune pulls timing; further and it breaks parts.', ['detonation', 'detonates', 'knocks'], 'boostheat'],
    ['Compression ratio', 'How much the pistons squeeze the mixture. Higher makes more power off boost and knocks sooner on boost.', ['compression'], 'boostheat'],
    ['Air/fuel ratio', 'How much air per part of fuel. Rich (more fuel) is safe; lean burns pistons. Best power on gas is about 12.5-12.8:1.', ['air/fuel', 'AFR', 'lean', 'rich'], 'fuel'],
    ['Wideband', 'A sensor that reads the exact air/fuel ratio. A data logger brings one.', [], 'data'],
    ['Jets', 'The metering holes in a carburetor: bigger jets, more fuel.', ['jet'], 'fuel'],
    ['ECU', 'The engine computer: fuel, timing, rev limit, boost. A flash tune or a standalone ECU lets it run bigger parts and get the full gain from bolt-ons.', ['ECU tune', 'standalone ECU', 'flash tune'], 'fuel'],
    ['CDI box', 'A race ignition box for carbureted engines: a rev limiter and a 2-step.', ['CDI'], 'fuel'],
    ['Valve float', 'Past a certain rpm the valve springs can\'t keep the valves on the cam: power falls away, and held there the valves can hit the pistons. A stock carbureted engine has no rev limiter to stop it.', ['floated the valves', 'valves float'], 'fuel'],
    ['Traction control', 'The ECU pulls timing when the drive wheels spin faster than the car is going (TC on the dash).', ['TC'], 'traction'],
    ['Wheelspin', 'Drive tires turning faster than the car is moving. A little is how a tire grips; a lot is smoke.', ['spin', 'spins'], 'wheelspin'],
    ['Tire shake', 'A violent shake when a drag tire is loaded right at its limit. Lift and get back in.', ['shake'], 'wheelspin'],
    ['Drag radial', 'A radial drag tire: hooks hard, has a narrow heat window and hates wheelspin.', ['drag radials', 'radials'], 'wheels'],
    ['Slick', 'A tire with no tread: the most grip on a prepped strip, once it\'s hot.', ['slicks'], 'wheels'],
    ['Tubs', 'Wider rear wheel wells for big slicks. Mini-tubs add about 2 in; full tubs take anything.', ['mini-tubs', 'full tubs'], 'wheels'],
    ['Weight transfer', 'On the launch the car\'s weight moves to the rear: onto the drive tires on a rear-drive car, off them on a front-driver.', [], 'grip'],
    ['Instant center', 'Where the rear suspension\'s links would meet. It sets the anti-squat: how hard the axle is planted at the hit.', ['anti-squat'], 'suspension'],
    ['Ride height', 'How high the car sits. Lower drops the center of gravity; higher clears taller tires.', [], 'suspension'],
    ['Rake', 'The front sitting higher than the rear.', [], 'suspension'],
    ['Spring rate', 'How stiff a spring is.', ['spring rates'], 'suspension'],
    ['Bump and rebound', 'Shock damping as the suspension compresses (bump) and as it extends (rebound).', ['rebound'], 'suspension'],
    ['Travel limiter', 'A strap that caps how far the front can rise.', [], 'suspension'],
    ['Wheelie bars', 'Bars behind the rear wheels that stop big wheelies.', ['wheelie bar'], 'suspension'],
    ['Center of gravity', 'The point the car\'s weight acts through (CG). Lower is steadier in corners; higher moves more weight at the launch.', ['CG'], 'suspension'],
    ['Anti-roll bar', 'A bar joining left and right that stiffens the car in roll. Moving the balance changes understeer and oversteer.', ['anti-roll bars', 'roll-bar balance'], 'corners'],
    ['Understeer', 'The front tires give up first: the car pushes wide.', ['understeers'], 'corners'],
    ['Oversteer', 'The rear tires give up first: the tail steps out.', ['oversteers'], 'corners'],
    ['Downforce', 'Air pressing the car into the track at speed: more grip in fast corners.', ['aero'], 'corners'],
    ['Ideal lap', 'The test driver\'s best lap of Pixel Raceway on the ideal line. It decides which circuit class a car fits.', ['test lap'], 'testlap'],
    ['Stint', 'One driver\'s part of an endurance race.', ['stints'], 'ccareer'],
    ['Spec series', 'A series where everyone races the same car, built to the same rules.', ['spec'], 'ccareer'],
    ['Novice permit', 'The first circuit license, from the drivers\' school: class 1 races only.', [], 'team'],
    ['Pit stop', 'In endurance: the stop for fuel, the driver change and, if you want, tires.', [], 'ccareer'],
    ['Dyno', 'Measures power at the wheels (wheel horsepower, SAE corrected).', ['dyno pull', 'dyno pulls'], 'data'],
    ['Book time', 'The standard hours a job takes, as shops charge it.', [], 'work'],
    ['Contingency', 'Money parts brands pay racers who win with their product and decals on the car.', [], 'associates'],
    ['Tech', 'The safety inspection at the strip: roll bar, cage, parachute and license, by how quick the car is.', ['tech inspection'], 'licenses'],
    ['Roll cage', 'A frame of tubes inside the car that protects the driver and stiffens the body. A roll bar is the smaller hoop.', ['cage', 'roll bar'], 'licenses'],
    ['Parachute', 'Slows a car that traps over 150 mph.', ['chute'], 'licenses'],
    ['Final drive', 'The gear ratio in the axle: a higher number accelerates quicker and tops out sooner.', ['final drive ratio', 'gear set'], 'tune-Drivetrain'],
    ['Quick-change', 'A rear end whose gears swap in minutes, so the final drive is adjustable.', ['quick-change rear end'], 'tune-Drivetrain'],
    ['Slider clutch', 'A clutch built to slip at the hit, set by its base pressure and lockup timer.', ['slipper clutch'], 'tune-Drivetrain'],
    ['Water-meth', 'Water-methanol injection: cools the charge and acts like more octane.', ['water-methanol'], 'smallstuff'],
    ['E85', 'An ethanol fuel: takes far more boost before it knocks and cools the charge, but needs about a third more fuel.', [], 'boostheat'],
    ['Blower', 'A supercharger: a compressor driven by the crank (Roots, screw or centrifugal).', ['blowers', 'supercharger', 'superchargers'], 'boost'],
    ['Turbo lag', 'The wait before a turbo makes boost.', ['lag'], 'boost'],
    ['Head studs', 'Stronger fasteners than the factory head bolts: they keep the head on its gasket at high boost.', [], 'boost'],
    ['Sim mode', 'A setting with no coaching: you read the gauges and slips yourself.', [], 'settings'],
    ['Difficulty', 'A setting for the circuit races you drive yourself or watch in 3D: Easy, Normal or Hard rivals, with smaller or bigger prizes. The rivals also get tougher as you move up the classes.', [], 'settings']
  ];
})();

// ---------------------------------------------------------------- the Guide screen
(function () {
  'use strict';
  var DR = window.DR, UI = DR.UI, h = UI.h, btn = UI.btn;
  var GS = { g: 'start', t: null, q: '', ret: null };

  // the Tune settings' topics, from the Tune screen's own definitions
  function tuneTopics() {
    if (tuneTopics.list) return tuneTopics.list;
    var by = {}, order = [];
    (DR.TUNE_DEFS || []).forEach(function (d) { if (!by[d.group]) { by[d.group] = []; order.push(d.group); } by[d.group].push(d); });
    tuneTopics.list = order.map(function (g) {
      return { id: 'tune-' + g, g: 'tune', t: 'Tune settings: ' + g, gen: true, cards: by[g].map(function (d) { return d.label; }),
        see: g === 'Suspension' ? ['suspension', 'fwd'] : g === 'Engine' ? ['boost', 'fuel'] : g === 'Drivetrain' ? ['gearbox'] : g === 'Nitrous' ? ['nitrous'] : ['wheelspin'],
        p: ['What each setting in Tune > ' + g + ' does. A setting shows when the car has the part for it.'].concat(by[g].map(function (d) {
          return [d.label, (d.help || '') + (d.helpFwd ? ' On a front-drive car: ' + d.helpFwd : '') + (d.req ? ' (' + d.req.replace(/^Requires /, 'Needs ') + '.)' : '')];
        })) };
    });
    return tuneTopics.list;
  }
  function topics() { return DR.GUIDE.concat(tuneTopics()); }
  function plain(x) { return Array.isArray(x) ? x.join(': ') : x; }
  function topic(id) { return topics().filter(function (t) { return t.id === id; })[0] || null; }
  function groupName(g) { return (DR.GUIDE_GROUPS.filter(function (x) { return x[0] === g; })[0] || [g, g])[1]; }

  // which topic a "?" card belongs to, by its title
  DR.guideTopicFor = function (title) {
    if (!title) return null;
    var all = topics();
    for (var i = 0; i < all.length; i++) if ((all[i].cards || []).indexOf(title) >= 0) return all[i].id;
    return null;
  };

  // ---------------------------------------------------------------- glossary words
  var GL = null;
  function glossIndex() {
    if (GL) return GL;
    var keys = [];
    DR.GLOSSARY.forEach(function (e) { [e[0]].concat(e[2] || []).forEach(function (k) { keys.push({ k: k, e: e, cs: /^[A-Z0-9][A-Z0-9/' -]*$/.test(k) && k.length <= 4 }); }); });
    keys.sort(function (a, b) { return b.k.length - a.k.length; });
    var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); };
    GL = { keys: keys, re: new RegExp('(^|[^A-Za-z0-9])(' + keys.map(function (x) { return esc(x.k); }).join('|') + ')(?![A-Za-z0-9])', 'gi') };
    return GL;
  }
  function glossEntry(word) {
    var gi = glossIndex(), lw = word.toLowerCase();
    for (var i = 0; i < gi.keys.length; i++) { var k = gi.keys[i]; if (k.cs ? k.k === word : k.k.toLowerCase() === lw) return k.e; }
    return null;
  }
  // a text with its glossary words tappable: the first of each in a card or
  // topic (seen is shared by its paragraphs)
  UI.glossText = function (text, seen) {
    if (typeof text !== 'string' || !DR.GLOSSARY) return text;
    var gi = glossIndex(), out = [], last = 0, m;
    seen = seen || {};
    gi.re.lastIndex = 0;
    while ((m = gi.re.exec(text))) {
      var word = m[2], at = m.index + m[1].length, e = glossEntry(word);
      if (!e || seen[e[0]]) continue;
      seen[e[0]] = true;
      if (at > last) out.push(text.slice(last, at));
      out.push(glossWord(word, e));
      last = at + word.length;
    }
    if (!out.length) return text;
    if (last < text.length) out.push(text.slice(last));
    return out;
  };
  function glossWord(word, e) {
    var s = h('span', { class: 'gl', role: 'button', tabindex: '0' }, word);
    s.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); UI.glossCard(e); });
    return s;
  }
  // a word's meaning, on top of whatever is open (one level: no links in it)
  UI.glossCard = function (e) {
    var m, more = e[3] && topic(e[3]) ? btn('More in the Guide ▶', function (ev) { if (ev) ev.stopPropagation(); closeAll(); UI.openGuide(e[3]); }, 'small') : null;
    m = h('div', { class: 'modal infomodal glmodal' }, h('div', { class: 'panel infocard glcard' }, h('div', { class: 'infot' }, e[0]), h('p', {}, e[1]),
      h('div', { class: 'row infofoot' }, more, h('div', { class: 'infox grow' }, 'Tap anywhere to close'))));
    m.addEventListener('click', function (ev) { ev.stopPropagation(); if (m.parentNode) m.parentNode.removeChild(m); });
    document.body.appendChild(m);
  };
  function closeAll() { document.querySelectorAll('.modal').forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); }); }

  // the "?" card: its words tappable, and its topic one tap away
  var card0 = UI.infoCard;
  UI.infoCard = function (title, body, topicId) {
    var seen = {}, list = (Array.isArray(body) ? body : [body]).map(function (x) { return typeof x === 'string' ? h('p', {}, UI.glossText(x, seen)) : x; });
    card0(title, list);
    var id = topicId || DR.guideTopicFor(title), t = id && topic(id), cards = document.querySelectorAll('.infomodal .infocard'), c = cards[cards.length - 1];
    if (t && c) {
      var x = c.querySelector('.infox');
      var go = btn('More in the Guide ▶', function (ev) { if (ev) ev.stopPropagation(); closeAll(); UI.openGuide(id); }, 'small');
      c.insertBefore(h('div', { class: 'row infofoot' }, go, x), x ? x.nextSibling : null);
      if (x) x.classList.add('grow');
    }
  };

  // ---------------------------------------------------------------- the screen
  UI.openGuide = function (id) {
    var t = topic(id);
    if (UI.cur && UI.cur.fn !== UI.Guide) GS.ret = [UI.cur.fn, UI.cur.arg];
    if (t) { GS.g = t.g; GS.t = t.id; }
    GS.q = '';
    UI.show(UI.Guide);
  };
  UI.Guide = function (back) {
    if (typeof back === 'function') GS.ret = [back, undefined];
    if (!GS.ret) GS.ret = [UI.Garage, undefined];
    var main = h('div', { class: 'smain guidemain' }), results = h('div', { class: 'guideres' }), view = h('div', { class: 'guideview' });
    var input = h('input', { type: 'search', class: 'guideq', placeholder: 'Search the Guide', value: GS.q, autocomplete: 'off', spellcheck: 'false' });
    input.addEventListener('input', function () { GS.q = input.value; draw(); });
    function draw() {
      results.innerHTML = ''; view.innerHTML = '';
      var q = GS.q.trim();
      if (q) { results.appendChild(searchView(q)); return; }
      view.appendChild(GS.t === 'glossary' ? glossView() : GS.t && topic(GS.t) ? topicView(topic(GS.t)) : groupView(GS.g));
      main.scrollTop = 0;
    }
    var rail = h('div', { class: 'srail' }, DR.GUIDE_GROUPS.map(function (g) {
      return h('div', { class: 'srail-i' + (GS.g === g[0] && !GS.q ? ' on' : ''), onclick: function () { GS.g = g[0]; GS.t = null; GS.q = ''; UI.refresh(); } }, h('span', { class: 'grail' }, g[2]), h('span', {}, g[1]));
    }));
    main.appendChild(h('div', { class: 'guidesearch' }, input, GS.q ? btn('✕', function () { GS.q = ''; UI.refresh(); }, 'small') : null));
    main.appendChild(results); main.appendChild(view);
    draw();
    var scr = h('div', { class: 'screen' }, UI.top('GUIDE', function () { UI.show(GS.ret[0], GS.ret[1]); }), h('div', { class: 'shopwrap' }, rail, main));
    return scr;
  };
  UI.Help = UI.Guide;

  function open(id) { GS.t = id; GS.q = ''; var t = topic(id); if (t) GS.g = t.g; UI.refresh(); }
  function groupView(g) {
    var list = topics().filter(function (t) { return t.g === g; });
    var out = [h('h2', {}, groupName(g))];
    if (g === 'more') out.push(h('div', { class: 'gtopic', onclick: function () { open('glossary'); } }, h('div', { class: 'acc' }, 'Glossary'), h('div', { class: 'dim gsmall' }, DR.GLOSSARY.length + ' racing words, from 2-step to wheelie bars.')));
    list.forEach(function (t) {
      var first = plain(t.p[0] || '').replace(/^(.+?[.!?:])(\s.*)?$/, '$1');
      out.push(h('div', { class: 'gtopic', onclick: function () { open(t.id); } }, h('div', { class: 'acc' }, t.t), h('div', { class: 'dim gsmall' }, first.length > 140 ? first.slice(0, 137) + '…' : first)));
    });
    return h('div', { class: 'col' }, out);
  }
  function topicView(t) {
    var cr = t.credits ? h('div', { class: 'gsmall dim credits' }, Object.keys(DR.ENG_BANKS || {}).reduce(function (a, k) { return a.concat(DR.ENG_BANKS[k].credit.split('; ')); }, []).concat(DR.ENG_POPS ? DR.ENG_POPS.credit.split('; ') : []).map(function (c) { return h('div', {}, c); })) : null;
    var see = (t.see || []).map(topic).filter(Boolean);
    return h('div', { class: 'col gtext' },
      h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } }, btn('◀ ' + groupName(t.g), function () { GS.t = null; UI.refresh(); }, 'small')),
      h('h2', {}, t.t),
      (function (seen) { return t.p.map(function (x) { return Array.isArray(x) ? h('p', {}, h('b', { class: 'acc' }, x[0] + ': '), UI.glossText(x[1], seen)) : h('p', {}, UI.glossText(x, seen)); }); })({}), cr,
      see.length ? h('div', { class: 'gsee' }, h('div', { class: 'plvl' }, 'SEE ALSO'), h('div', { class: 'schips' }, see.map(function (s) { return btn(s.t, function () { open(s.id); }, 'chip'); }))) : null);
  }
  function glossView() {
    var list = DR.GLOSSARY.slice().sort(function (a, b) { return a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1; });
    return h('div', { class: 'col gtext' }, h('div', { class: 'row' }, btn('◀ ' + groupName('more'), function () { GS.t = null; UI.refresh(); }, 'small')), h('h2', {}, 'Glossary'),
      list.map(function (e) {
        return h('div', { class: 'gloss' }, h('span', { class: 'glt' }, e[0]), (e[2] && e[2].length ? h('span', { class: 'dim gsmall' }, ' (' + e[2].join(', ') + ')') : null), h('div', {}, e[1]),
          e[3] && topic(e[3]) ? h('a', { class: 'gmore', onclick: function () { open(e[3]); } }, topic(e[3]).t + ' ▸') : null);
      }));
  }
  // search: titles, glossary words and text; every word of the query has to be there
  function searchView(q) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean), out = [];
    var gl = DR.GLOSSARY.filter(function (e) { var s = (e[0] + ' ' + (e[2] || []).join(' ')).toLowerCase(); return words.every(function (w) { return s.indexOf(w) >= 0; }); });
    var hits = topics().map(function (t) {
      var title = t.t.toLowerCase(), text = t.p.map(plain).join(' ').toLowerCase(), score = 0;
      if (!words.every(function (w) { return title.indexOf(w) >= 0 || text.indexOf(w) >= 0; })) return null;
      words.forEach(function (w) { if (title.indexOf(w) >= 0) score += 5; score += Math.min(4, text.split(w).length - 1); });
      return { t: t, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; });
    gl.slice(0, 4).forEach(function (e) { out.push(h('div', { class: 'gloss' }, h('span', { class: 'glt' }, e[0]), h('div', {}, e[1]), e[3] && topic(e[3]) ? h('a', { class: 'gmore', onclick: function () { open(e[3]); } }, topic(e[3]).t + ' ▸') : null)); });
    hits.slice(0, 12).forEach(function (r) {
      var ps = r.t.p.map(plain), para = ps.filter(function (x) { return x.toLowerCase().indexOf(words[0]) >= 0; })[0] || ps[0], i = para.toLowerCase().indexOf(words[0]);
      var a = Math.max(0, i - 50), snip = (a ? '…' : '') + para.slice(a, a + 150) + (a + 150 < para.length ? '…' : '');
      out.push(h('div', { class: 'gtopic', onclick: function () { open(r.t.id); } }, h('div', { class: 'acc' }, r.t.t, h('span', { class: 'dim gsmall' }, '  ' + groupName(r.t.g))), h('div', { class: 'dim gsmall' }, mark(snip, words))));
    });
    if (!out.length) out.push(h('div', { class: 'dim' }, 'Nothing found for "' + q + '". Try one word, like boost, license or tires.'));
    return h('div', { class: 'col' }, out);
  }
  function mark(text, words) {
    var re = new RegExp('(' + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('|') + ')', 'gi'), out = [], last = 0, m;
    while ((m = re.exec(text))) { if (m.index > last) out.push(text.slice(last, m.index)); out.push(h('mark', {}, m[0])); last = m.index + m[0].length; if (!m[0].length) re.lastIndex++; }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
})();
