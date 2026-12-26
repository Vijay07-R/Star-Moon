// Renders one PNG per button style: at rest, mid-animation and finished.
const {chromium}=require('playwright'),path=require('path');
const MID={A:560,B:430,C:400,D:470};
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1200,height:1080},deviceScaleFactor:2});
await p.goto('file://'+path.join(__dirname,'index.html'));
await p.addStyleTag({content:`.sheet{height:1080px;padding:52px 64px;display:grid;grid-template-rows:auto repeat(3,1fr)}.sheet h1{font-size:60px;margin-bottom:8px}.sheet header p{font-size:22px;max-width:62ch}
.row{display:grid;grid-template-columns:210px 1fr;align-items:center;font-size:24px;font-weight:600}.row div{display:grid;place-items:center;font-size:50px}`});
for(const k of 'ABCD'){await p.evaluate(({k,mid})=>{
 document.body.innerHTML=`<div class="sheet ${k.toLowerCase()}"><header><h1>${k}. ${BTN[k].name}</h1><p>${BTN[k].note}</p></header>${['Before touch','While moving','After touch'].map(s=>`<section class="row" style="min-height:0;padding:0;overflow:visible"><span>${s}</span><div>${button(k)}</div></section>`).join('')}</div>`;
 const bs=[...document.querySelectorAll('.btn')];bs.forEach(b=>{b.style.setProperty('--x','30%');void b.offsetWidth});
 [[1,mid],[2,5000]].forEach(([i,t])=>{bs[i].classList.add('on');void bs[i].offsetWidth;bs[i].getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=Math.min(t,a.effect.getComputedTiming().endTime-.01)})});
 },{k,mid:MID[k]});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
 await p.screenshot({path:path.join(__dirname,`button-${k}.png`)});}
await br.close()})();
