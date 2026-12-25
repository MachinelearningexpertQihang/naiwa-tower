#!/bin/bash
# 分两路拍，再合成：bash all.sh
cd "$(dirname "$0")"; export NODE_PATH=/opt/npm-tools/node_modules
(for i in 0 2 4 6 8 10 12 14 16 18 20 22 24; do node film.cjs r $i || node film.cjs r $i; done) & (for i in 1 3 5 7 9 11 13 15 17 19 21 23 25; do node film.cjs r $i || node film.cjs r $i; done) & wait; python3 mix.py; echo 完
