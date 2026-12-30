/* 倒下：看完补两滴血接着打，一场一次 */
{const d0=playerDie;playerDie=function(){if(R.adRev||!P||R.cur==null)return d0();R.adRev=1;const m=G.mode;G.mode="wait";if(!AD.offer({head:"你被打倒了",desc:"看完一段广告，补两滴血接着打。这一场只有一次。",btn:"看完，接着打",ok(){P.dead=false;P.hp=Math.min(2,R.maxhp);P.inv=2.6;P.hurtT=0;EB.length=0;G.mode=m==="wait"?"fight":m;G.slow=1},no(){G.mode=m;d0()}}))
 {G.mode=m;d0()}}}
