(function(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const m={x:-999,y:-999};
  addEventListener('pointermove',e=>{m.x=e.clientX;m.y=e.clientY},{passive:true});
  // headline letters
  $$('.h1 .line>span').forEach(line=>[...line.childNodes].forEach(n=>{
    if(n.nodeType!==3)return; const f=document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(w=>{ if(!w.trim()){f.append(w);return;} const word=document.createElement('span');word.style.whiteSpace='nowrap';
      [...w].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;word.append(s)});f.append(word)});
    n.replaceWith(f);
  }));
  // headings decode as they appear
  if(!reduce){const G='01<>/\\|=+*#';const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
    const nodes=[];const w=document.createTreeWalker(e.target,NodeFilter.SHOW_TEXT);while(w.nextNode())nodes.push([w.currentNode,w.currentNode.textContent]);
    const t0=performance.now();(function step(now){const p=Math.min(1,(now-t0)/900);nodes.forEach(([n,t])=>n.textContent=[...t].map((c,i)=>c===' '||i<p*t.length?c:G[Math.random()*G.length|0]).join(''));if(p<1)requestAnimationFrame(step)})(t0);}),{threshold:.5});
    $$('.h2').forEach(h=>io.observe(h));}
  // power-network background
  if(!reduce){const c=document.createElement('canvas');c.id='net-bg';document.body.prepend(c);const x=c.getContext('2d');let W,H,P;
    const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:Math.min(110,W*H/13000|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,p:Math.random()}))};size();addEventListener('resize',size);
    (function loop(t){requestAnimationFrame(loop);x.clearRect(0,0,W,H);
      P.forEach(a=>{a.x=(a.x+a.vx+W)%W;a.y=(a.y+a.vy+H)%H;const dx=m.x-a.x,dy=m.y-a.y,d=Math.hypot(dx,dy);if(d<200&&d>40){a.x+=dx/d*.7;a.y+=dy/d*.7}
        x.fillStyle='rgba(139,160,255,.6)';x.fillRect(a.x-1,a.y-1,2,2);
        if(d<200){x.strokeStyle=`rgba(56,232,255,${(1-d/200)*.7})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(m.x,m.y);x.stroke()}});
      for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){x.strokeStyle=`rgba(120,140,255,${(1-d/130)*.22})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();
        if((i+j)%17===0){const k=((t||0)/1800+a.p)%1;x.fillStyle='#38E8FF';x.fillRect(a.x+(b.x-a.x)*k-1.5,a.y+(b.y-a.y)*k-1.5,3,3)}}}
    })();}
  // single-line diagram: breakers close as you scroll
  const secs=[['top','Utility in'],['tools','Tools'],['expertise','Expertise'],['journey','Journey'],['work','Selected work'],['credentials','Credentials'],['youtube','YouTube'],['contact','Contact']].filter(([id])=>document.getElementById(id));
  if(secs.length>2){
  const rail=document.createElement('nav');rail.id='sld';rail.setAttribute('aria-label','Page sections');rail.innerHTML='<i class="live"></i>'+secs.map(([id,n],i)=>`<a href="#${id}" aria-label="${n}" style="top:${i/(secs.length-1)*100}%"><span>${n}</span></a>`).join('');document.body.append(rail);
  const nodes=$$('a',rail),live=rail.firstChild;
  const onScroll=()=>{let k=0;secs.forEach(([id],i)=>{if(document.getElementById(id).getBoundingClientRect().top<innerHeight*.55)k=i});if(innerHeight+scrollY>=document.body.scrollHeight-4)k=secs.length-1;
    live.style.height=k/(secs.length-1)*100+'%';nodes.forEach((n,i)=>n.classList.toggle('on',i<=k))};
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  }
  // ripple
  addEventListener('pointerdown',e=>{const b=e.target.closest('.btn');if(!b||reduce)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,i=document.createElement('i');i.className='ripple';i.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.append(i);setTimeout(()=>i.remove(),650)});
  if(reduce||!fine)return;
  // cursor
  const a=document.createElement('i'),b=document.createElement('i');a.id='cur';b.id='cur2';document.body.append(a,b);let bx=0,by=0;
  (function f(){requestAnimationFrame(f);bx+=(m.x-bx)*.18;by+=(m.y-by)*.18;a.style.transform=`translate(${m.x}px,${m.y}px)`;b.style.transform=`translate(${bx}px,${by}px)`})();
  addEventListener('pointerover',e=>b.classList.toggle('big',!!e.target.closest('a,button,.card,.stat,.tl .it')));
  // magnetic buttons + tilting portrait
  $$('.btn,.brand').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.28}px,${(e.clientY-r.top-r.height/2)*.4}px)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
  $$('.portrait').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(800px) rotateY(${x*16}deg) rotateX(${-y*14}deg)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
})();

/* skip-to-content link for keyboard and screen reader users */
(function(){var m=document.querySelector('main');if(!m||document.querySelector('.skip-link'))return;if(!m.id)m.id='content';var a=document.createElement('a');a.className='skip-link';a.href='#'+m.id;a.textContent='Skip to content';m.tabIndex=-1;document.body.prepend(a);})();
