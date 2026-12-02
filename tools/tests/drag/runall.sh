cd $(dirname $0)
node ltest.js > out/ltest.txt 2>&1; echo "ltest exit $?" > out/run.txt
node money.js > out/money.txt 2>&1; echo "money exit $?" >> out/run.txt
for n in 1 2 4 5 6 7 8 9 10 11 12 13 14 15; do timeout 900 node web$n.js > out/web$n.txt 2>&1; echo "web$n exit $?" >> out/run.txt; done
for k in 0.0 0.1 0.2 0.3 1.1 1.2; do timeout 900 node web3.js $k > out/web3_$k.txt 2>&1; echo "web3 $k exit $?" >> out/run.txt; done
echo DONE >> out/run.txt
