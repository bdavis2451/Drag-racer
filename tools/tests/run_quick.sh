#!/bin/bash
# The quick run (owner, Dec 6: tiered testing; NOTES.md): everything but the
# 3D driving tests (drive/, polish/, circuit/hot) and the long drag pass
# variants (one of six runs), in two lanes at once. About 15-20 minutes. For a
# change to one system; the full run (run_all.sh) for big or shared changes
# (physics core, race flow, the UI helpers, driving) and before big ships.
# Results: out/q/quick.txt (one line a test), each test's output in out/q/.
cd "$(dirname "$0")"; T=$(pwd); ROOT=$(cd ../.. && pwd)
export PORT=${PORT:-8152}
O=out/q; mkdir -p $O drag/out/q
python3 -m http.server "$PORT" --directory "$ROOT/www" > /dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
: > $O/quick.txt
START=$(date +%s)
# the rivals (drag): every stock car's, roster regular's and rival build's ET must match the baseline
node snap_ai.js "$ROOT/www" > $O/snapai.txt 2>&1
if cmp -s snapai_base.txt $O/snapai.txt; then echo "rivals snapshot identical" >> $O/quick.txt; else echo "RIVALS SNAPSHOT CHANGED (diff snapai_base.txt $O/snapai.txt)" >> $O/quick.txt; fi
run() { local n=$(echo "$1" | tr '/' '_'); timeout 900 node $1.js > $O/$n.txt 2>&1; echo "$1 exit $? errs: $(grep -ciE 'pageerror|console' $O/$n.txt)"; }
# lane A: the circuit career (not the 3D Hot Lap), the street start, the refinement tests
laneA() {
  for t in circuit/c1a circuit/c2a circuit/c3a circuit/c3ui circuit/c4a circuit/c4ui start/ss1 start/ss2 start/ss3 start/ray \
           refine/r1a refine/r1b refine/r2 refine/r3 refine/ideas refine/fixes refine/carb refine/spares refine/ladder refine/drawthru refine/boost refine/classes refine/trans refine/engines refine/oem refine/smallshot refine/tunebolt refine/streetlaunch; do run $t; done > $O/laneA.txt
}
# lane B: the controller, the tire shop, the wheel sets, the drag side (one pass variant)
laneB() {
  for t in pad/pad pad/sweep tires/catalog tires/steps wsets/ws1 wsets/ws2 wsets/ws3; do run $t; done > $O/laneB.txt
  ( cd drag
    node ltest.js > out/q/ltest.txt 2>&1; echo "drag/ltest exit $?"
    node money.js > out/q/money.txt 2>&1; echo "drag/money exit $?"
    for n in 1 2 4 5 6 7 8 9 10 11 12 13 14 15; do timeout 900 node web$n.js > out/q/web$n.txt 2>&1; echo "drag/web$n exit $?"; done
    timeout 900 node web3.js 0.0 > out/q/web3_0.0.txt 2>&1; echo "drag/web3 0.0 exit $?" ) >> $O/laneB.txt
}
laneA & A=$!; laneB & B=$!; wait $A $B
cat $O/laneA.txt $O/laneB.txt >> $O/quick.txt
echo "took $(( ($(date +%s) - START) / 60 )) min" >> $O/quick.txt
echo QUICKDONE >> $O/quick.txt
cat $O/quick.txt
