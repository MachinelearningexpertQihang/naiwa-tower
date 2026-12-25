import cv2,glob,os
for f in glob.glob('/tmp/w/p_*.png'):cv2.imwrite('img/'+os.path.basename(f)[2:-4]+'.webp',cv2.imread(f,-1),[cv2.IMWRITE_WEBP_QUALITY,88])
