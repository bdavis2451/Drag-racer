# Wide Fenders (Body Shop): wider bodywork that makes room for wider tires

Status: **plan approved Nov 30 (every item as proposed). Builds with the
new car art: it ships when the first new cars do.**
Part of the art overhaul (`art-overhaul.md`): it ships with the new car
art, because the part is a picture on each car.

## Owner (Nov 30)
"Yes, go with A here [Wide Fenders as their own Body Shop part], just make
sure it works with our tire width aspect well. Have it allow wider tires,
realistically of course. Make sure to research."

Approved (owner, Nov 30): tire room +2 in rear / +1.6 in front; one part,
$4,500; unlocks with level-3 Suspension in either ladder; the flares as
their own Gemini edit (prompts updated: `docs/art/gemini_prompts_v2.md`,
FLARES lines; the tuner race kit lost its flares; no flares picture for
the Demon).

## Research (Nov 30)
How far real kits push the fenders out (per side):
- Rocket Bunny / Pandem Nissan S15 V1: about +50 mm front, +80 mm rear
  (TRACKUZA listing). Pandem 86/BRZ V3.5: about +65 mm front, +90 mm rear,
  recommended wheels 18x9.5 -40 front, 18x11 -50 rear (stock 17x7 with
  215/45R17) (TRACKUZA listing, TRA Kyoto spec). Other Pandem kits listed
  +40-65 mm front, +70-90 mm rear (AE86, S2000, R33).
- General: widebody kits 40-80 mm per side (TunedRides widebody guide);
  bolt-on flares 1-2 in per side, wide replacement fenders 20-50 mm
  (SLR Speed flares guide); truck pocket-style flares 1.5-2.75 in of tire
  coverage (NAPA / RealTruck Bushwacker listings).
- Factory: Dodge's Challenger Hellcat Widebody: flares add 3.5 in overall,
  the tire goes from 275 to 305 on 20x11 wheels. The Demon: flares add 3.5
  in, 315/40R18 drag radials all round on 18x11 (Stellantis press release,
  The Drive, Jalopnik).

How much wider the tire really gets (what owners run under the kit, against
the widest tire the stock fenders take, rolled):
- Hellcat: stock fenders ~305 (the game: 11.8 in); Liberty Walk kit
  (+80-100 mm a side): 345 on 20x13 (+1.6 in) (TunedRides Hellcat guide).
- Mustang S550: stock ~315 (the game: 12.6 in); Clinched kit (+90 mm front,
  +120 mm rear a side): 345/25R20 on 20x13.5 (+1.2 in, maker's claim);
  RTR Spec 5 (+75 mm rear): 305/30R20 on 20x11 (Clinched / RTR listings).
- 86/BRZ: stock ~245-255 rolled; Pandem: 18x11 rears take 285-305
  (+1.6-2 in).
- Miata NA: stock 205-245 with a roll and pull; flared cars run 15x10 with
  245-275 (Rimlist cheat sheet, GRM forum).
- Why the tire gains less than the fender moves: the inside of the well
  (springs, strut, frame) doesn't move, so the tire can only grow outward,
  and most kits are also used to push the wheel out for the look (low
  offset).
- Cost: kits $1,000-5,000; with cutting the fenders, paint and fitting,
  $3,000-10,000+ (TunedRides cost guide, engineerfix, Vicrez installers).

## The game today
- Rear tire room: each car's widest rear tire in the factory wells
  (`DR.CAR_WT[car][4]`, rolled lips allowed), + 1.2 in with Rolled & Pulled
  Rear Fenders ($400), or Mini-Tubs (16.5 in, $2,500), Full Tubs (any,
  $6,000), in Suspension > Rear Wheel Wells.
- Front: the factory tire + 2 in on a rear-drive car (+1.2 with Rolled &
  Pulled Fenders, $600); a front-drive car's drive tire: the car's number
  + 1.2 rolled, or the Wide One-Piece Front End (13 in, $6,000).
- Height: rolled fenders add 0.5 in rear, 1.5 in front; mini-tubs 2 in.
- Body Shop parts are looks only (stars); none changes the physics.

## The plan (approved)
1. **One new Body Shop part, Wide Fenders, $4,500** (the kit, cutting the
   fenders, paint and fitting). +1 star, like the race-tier parts.
2. **Tire room:** the widest tire grows **+2.0 in at the rear and +1.6 in
   at the front** over the factory wells (about +50 / +40 mm; e.g. a car
   whose rear wells take a 255 takes a 305). Rolled & Pulled stays at +1.2:
   the wide fenders take its place (the fender lip is cut away for them),
   they don't add up. Height: the same as rolled fenders (+0.5 in rear,
   +1.5 in front).
3. **With tubs:** the rear room is the larger of the two (mini-tubs
   already go past what wide fenders give); full tubs still take anything.
   A front-drive car's one-piece front end still sets its front room.
4. **Where it shows:** Body Shop (its own slot, next to Side Skirts).
   Wheels & Tires and the wheel-well sections count it ("room for X in");
   a tire that's too wide lists "Wide Fenders (Body Shop)" among the fixes;
   the build sheet lists it; the Guide's tire-room topic and the glossary
   mention it.
5. **Unlock:** with level-3 Suspension parts in either ladder (the same
   time as mini-tubs and front fender work), since it's a tire-room part.
6. **Which cars:** every street car with the new art (the 15 new cars first,
   each old car as it's redone). Not on cars that come with factory flares
   (the Demon), the two cup cars, or the race cars (they have tubs).
7. **Art:** the flares as their own Gemini edit of the stock picture (one
   more picture per car), so they mix cleanly with any kit; the tuner race
   kit loses its flares.

## Left out (on purpose)
- Wide fenders and mini-tubs adding up (possible on a real car, rare; the
  numbers would pass the tubs).
- Extra drag from the wider body, extra weight (~5-10 kg of fiberglass), a
  wider track helping cornering: no Body Shop part changes the physics now,
  and the effect is small.
- Packages don't buy wide fenders (they stay on performance parts).
- Two sizes (bolt-on flares and a full widebody): one part keeps the
  catalog lean and needs one picture per car.

## Saves and rivals
- Saves: a new, empty slot; nothing on any car changes. Players already
  past level-3 Suspension see it unlocked.
- Rivals: unchanged. No rival gets wide fenders and their physics doesn't
  read the Body Shop (rival snapshot identical).

## Sources
- trackuza.com/products/rocket-bunny-nissan-s15-wide-body-kit ;
  /pandem-frs-brz-toyota-86-v3-5-widebody-kit ; /pandem-honda-s2000-ap1-widebody-kit ;
  /pandem-nissan-skyline-r33-type-m-gtr-widebody-kit ; /pandem-ae86-levin-hatchback-widebody-kit
- tunedrides.com/blog/widebody-kit-guide/ ; /blog/hellcat-widebody/ ; /blog/widebody-kit-cost-guide/
- slrspeed.com/blogs/news/fender-flares-guide
- viztunr.com/blog/wide-body-kit (Pandem GR86 numbers)
- media.stellantisnorthamerica.com (Demon release, Jan 2017) ; thedrive.com/news/7138 ; jalopnik.com/1791654143
- ebay.com/motors/blog/2018-widebody-dodge-challenger (Hellcat Widebody, Kuniskis)
- themustangsource.com (Clinched S550 kit) ; americanmuscle.com (RTR Spec 5)
- rimlist.pages.dev/guides/mazda/miata/na/wheel-tire-cheatsheet ; grassrootsmotorsports.com forum
- napaonline.com / realtruck.com (Bushwacker pocket-style coverage)
- engineerfix.com/how-much-does-a-widebody-kit-actually-cost/ ; installers.vicrez.com/guides/body-kit-installation-cost
