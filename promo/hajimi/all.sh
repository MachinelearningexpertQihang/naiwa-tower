#!/bin/bash
cd "$(dirname "$0")"; export NODE_PATH=/opt/npm-tools/node_modules
for i in ${@:-3 0 1 2 4 5 6 7 8 9 10 11 12 13}; do timeout 900 node film.cjs r $i || timeout 900 node film.cjs r $i; done; echo 完
