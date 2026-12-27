export OL=.9 SP=18
python3 sahne.py arka 0,1T,2E,3S,4I,5o,6,2,3 > l1.log 2>&1 &
(python3 sahne.py blok; python3 sahne.py arka 5,4,1,03,06,13,16,25) > l2.log 2>&1 &
wait
python3 sahne.py balon 0 43 2 > l3.log 2>&1 &
python3 sahne.py balon 1 43 2 > l4.log 2>&1 &
wait; touch bitti
