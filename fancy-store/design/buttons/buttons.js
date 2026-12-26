// Builds the four candidate buttons. Shared by the live page and the image sheets.
const letters=t=>[...t].map((c,i)=>`<span class="l" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
const BANGLES=[['#0fb5a6','#067268','#b8fff4'],['#f2c53a','#96690a','#fff6c4'],['#ff5a9c','#8d0641','#ffd6e8']];
const arc=(n,half)=>{const [m,d,h]=BANGLES[n],p=half==='front'?'M15 3A12 36.4 0 0 0 15 75.8':'M15 3A12 36.4 0 0 1 15 75.8';
 return `<svg class="${half}" style="--n:${n}" viewBox="0 0 30 78.8" aria-hidden="true" fill="none" stroke-linecap="round">
 <path d="${p}" stroke="${half==='back'?d:m}" stroke-width="5.4"/>${half==='front'?`<path d="${p}" stroke="${d}" stroke-width="1.6" transform="translate(1.7 0)" opacity=".75"/>
 <path d="${p}" stroke="${h}" stroke-width="1.5" transform="translate(-1 0)" stroke-dasharray="16 6 34 9 3 60"/>`:''}</svg>`};
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const BTN={
 A:{name:'Bangle ring',text:'Shop bangles',note:'Three glass bangles sit on the button like a wrist. Touch it and they slide across, and every letter they pass flips over.',
  html:t=>rep(3,n=>arc(n,'back'))+`<span class="face">${letters(t)}</span>`+rep(3,n=>arc(n,'front'))},
 B:{name:'Silk weave',text:'Match my saree',note:'Zari threads weave in from both sides, row by row, until the button turns into gold silk. The letters ripple as the thread goes past.',
  html:t=>`<span class="face">${rep(9,i=>`<i style="--i:${i}"></i>`)}${letters(t)}</span>`},
 C:{name:'Bindi burst',text:'Add to bag',note:'A bindi grows from the exact point you touch and fills the button. Small stone bindis fly out, and the letters hop.',
  html:t=>rep(14,i=>{const a=i/14*6.283+.2,k=i%2?1:.82;return `<b style="--dx:${(Math.cos(a)*5.6*k).toFixed(2)}em;--dy:${(Math.sin(a)*2.7*k).toFixed(2)}em;--r:${i*50}deg"></b>`})+`<span class="face"><span class="dot"></span>${letters(t)}</span>`},
 D:{name:'Mirror shine',text:'Visit the store',note:'A gold-rimmed hand mirror. Light sweeps across the glass, the letters turn in 3D, and the button leans towards your finger.',
  html:t=>`<span class="face"><span class="ray"></span>${letters(t)}</span>`}};
const button=k=>`<button class="btn ${k}" id="btn-${k}" aria-label="${BTN[k].text}">${BTN[k].html(BTN[k].text)}</button>`;
function wire(b){let t;const at=e=>{const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  b.style.setProperty('--tx',x-.5);b.style.setProperty('--ty',.5-y);return[x,y]};
 const on=e=>{const[x,y]=at(e);b.style.setProperty('--x',x*100+'%');b.style.setProperty('--y',y*100+'%');b.classList.add('on')};
 const off=()=>b.classList.remove('on');
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')on(e)});
 b.addEventListener('pointermove',e=>{if(b.classList.contains('on'))at(e)});
 b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')off()});
 b.addEventListener('click',e=>{clearTimeout(t);if(e.pointerType==='mouse')return;off();void b.offsetWidth;
  if(e.clientX)on(e);else b.classList.add('on');t=setTimeout(off,1700)});}
