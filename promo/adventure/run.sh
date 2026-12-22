export NODE_PATH=$(npm root -g); cd /tmp/film; rm -f seg_*.mp4
(for r in 0-4 5.5-6 6-7 8-10 12-12.5 13-14 16-17 18-19 20-22; do node shoot.cjs seg $r; done > r1.txt 2>&1; touch d1) &
(for r in 4-5 5-5.5 7-8 10-11 11-12 12.5-13 14-16 17-18 19-20 22-24 24-30; do node shoot.cjs seg $r; done > r2.txt 2>&1; touch d2) &
wait
