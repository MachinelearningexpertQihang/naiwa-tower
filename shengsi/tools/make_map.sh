#!/bin/bash
# 重渲海图：bash tools/make_map.sh
cd "$(dirname "$0")/.."; mkdir -p /tmp/map; gcc -O3 -march=native -ffast-math -fopenmp tools/sea_map.c -o /tmp/map/sm -lm && /tmp/map/sm 3.4 3 /tmp/map/o.ppm && python3 - <<'P'
import cv2,numpy as np
a=cv2.imread('/tmp/map/o.ppm');b=cv2.GaussianBlur(a,(0,0),1.1);a=np.clip(a.astype(int)+(a.astype(int)-b)*.45,0,255).astype(np.uint8);w=a.shape[1]//2
for i in(0,1):cv2.imwrite(f'assets/map/sea{i}.webp',a[:,i*w:(i+1)*w],[cv2.IMWRITE_WEBP_QUALITY,84])
P
