#!/bin/bash
# The regression run: the circuit drive tests, the circuit career tests,
# the street start, the drag tests, the rivals' snapshot. Serves ../../www itself on $PORT
# (default 8150). SOAK=1 adds the long drag soaks (an hour or more).
# Results: out/all.txt (one line a test), each test's output in out/.
cd "$(dirname "$0")"; T=$(pwd); ROOT=$(cd ../.. && pwd)
export PORT=${PORT:-8150}
mkdir -p out drag/out
python3 -m http.server "$PORT" --directory "$ROOT/www" > /dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
: > out/all.txt
# the rivals (drag): every stock car's, roster regular's and rival build's ET must match the baseline
node snap_ai.js "$ROOT/www" > out/snapai.txt 2>&1
if cmp -s snapai_base.txt out/snapai.txt; then echo "rivals snapshot identical" >> out/all.txt; else echo "RIVALS SNAPSHOT CHANGED (diff snapai_base.txt out/snapai.txt)" >> out/all.txt; fi
# driving circuit races yourself (3D)
for t in web11 web12c web30 web32 web33 web34c web50 web51 web52 web53 web57 web60 web62 web70 web80_voxel web81_testrace web82_sky web83_launch web84_surface web85_landmarks web86_testauto; do
  timeout 1500 node drive/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|errors: [^n]' out/$t.txt)" >> out/all.txt
done
# the circuit career
for t in c1a c2a c3a c3ui c4a c4ui hot; do
  timeout 1500 node circuit/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# the street start (a new game's first races) and the first-time cards
for t in ss1 ss2 ss3 ray; do
  timeout 1500 node start/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# the refinement pass
for t in r1a r1b r2 r3 ideas fixes carb spares ladder drawthru boost classes trans engines oem smallshot tunebolt streetlaunch; do
  timeout 900 node refine/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# the drivable races' polish (step 5)
for t in models hud sound voices; do
  timeout 900 node polish/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# a controller everywhere
for t in pad sweep; do
  timeout 900 node pad/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# the tire shop rework
for t in catalog steps; do
  timeout 900 node tires/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# two sets of wheels and tires
for t in ws1 ws2 ws3; do
  timeout 900 node wsets/$t.js > out/$t.txt 2>&1; echo "$t exit $? errs: $(grep -ciE 'pageerror|console' out/$t.txt)" >> out/all.txt
done
# the drag side
bash drag/runall.sh; sed 's/^/drag: /' drag/out/run.txt >> out/all.txt
if [ -n "$SOAK" ]; then bash drag/runsoak.sh; sed 's/^/soak: /' drag/out/soak.txt >> out/all.txt; fi
echo ALLDONE >> out/all.txt
cat out/all.txt
