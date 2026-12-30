/* 看完：下一场多一条命 */
{let on=0;const g0=UI.go;UI.go=function(o){if(on&&this.mode!=="tr"&&o.p&&o.p[0]){on=0;o.p[0].st=(o.p[0].st||o.stock||3)+1}return g0.apply(this,arguments)};window.ADC={n:5,at:"left:170px;bottom:12px",home:()=>UI.scr==="home"&&!on&&(S.wins>0||Object.keys(S.clr).length>0||S.fst>0)&&!document.querySelector("#pop").className,txt:()=>"下一场多一条命",ok(){on=1;return"下一场多一条命"}}}
