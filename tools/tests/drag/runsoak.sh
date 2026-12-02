cd $(dirname $0)
for k in 1 2 3 4; do timeout 2400 node soak1.js $k > out/soak1_$k.txt 2>&1; echo "soak1 $k exit $?" >> out/soak.txt; done
timeout 2400 node soak2.js 1 > out/soak2_1.txt 2>&1; echo "soak2 exit $?" >> out/soak.txt
timeout 900 node ui1.js > out/ui1.txt 2>&1; echo "ui1 exit $?" >> out/soak.txt
echo DONE >> out/soak.txt
