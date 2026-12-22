/* 渲染器和小工具 */
const cv=document.getElementById("cv"),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const V3=THREE.Vector3,TAU=Math.PI*2,rnd=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,d)=>lerp(a,b,1-Math.exp(-k*d));
