/* 猜一猜断了连胜：看完接上 */
{let k=0,ask=0;setInterval(()=>{const q=document.querySelector("#qr");if(!q){return}const t=q.textContent;if(ST>0){k=ST;ask=0}else if(k>=2&&!ask&&/不对/.test(t)){ask=1;const v=k;k=0;AD.offer({head:"连胜断了",desc:"看完一段广告，把 "+v+" 连胜接回来。",btn:"看完，接上连胜",ok(){ST=v;k=v},no(){}})}},400);
 window.ADC={}}
