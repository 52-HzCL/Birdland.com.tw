(() => {
  'use strict';
  document.querySelectorAll('.bl-showroom').forEach(section => {
    const rail=section.querySelector('.sq-rail');
    const cards=[...rail.querySelectorAll('.sq-card')];
    const controls=section.querySelector('.sq-nav');
    const [prev,next]=controls.querySelectorAll('button');
    const count=section.querySelector('.sq-progress');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width:601px)');
    let frame=0, snap=[], max=0, lastScrollTime=0, lightTimer=0;
    const m=(a,b,p)=>a+(b-a)*p;
    const set=(obj,x,y,r=0,z=1,alpha=1)=>{
      if(!obj)return;
      const q=obj.style;q.setProperty('--dx',x.toFixed(2)+'%');q.setProperty('--dy',y.toFixed(2)+'%');
      q.setProperty('--rot',r.toFixed(2)+'deg');q.setProperty('--scale',z.toFixed(4));q.setProperty('--fade',alpha.toFixed(3));
    };
    const states=cards.map(card=>{
      const stage=card.querySelector('.sq-stage');
      const objects=Object.fromEntries([...stage.querySelectorAll('[data-layer]')].map(x=>[x.dataset.layer,x]));
      return {card,stage,objects};
    });
    function paint({stage,objects:o},p,d){
      const k=1-p;
      switch(stage.dataset.scene){
        case 'legacy':
          set(o.rake,-82*k*d,26*k,17*k); set(o.trowel,-27*k*d,-38*k,-15*k);set(o.hoe,74*k*d,24*k,19*k);break;
        case 'boundary':
          set(o.tool,28*p,-25*p,-18*p,m(1,.81,p),m(1,.46,p));set(o.box,-21*k*d,3*k,-6*k,m(.94,1,p));break;
        case 'concept':
          stage.style.setProperty('--grid-opacity',m(.88,.32,p).toFixed(3));
          stage.style.setProperty('--sketch-opacity',m(.93,.16,p).toFixed(3));
          set(o.handle,-79*k*d,22*k,1*k,1,m(.20,1,p));set(o.head,66*k*d,-34*k,-18*k,1,m(.20,1,p));break;
        case 'repeat':
          set(o.early,-48*k*d,32*k,-19*k);set(o.middle,15*k*d,-29*k,9*k);set(o.late,69*k*d,22*k,15*k);break;
        case 'flex':
          set(o.steel,-79*k*d,28*k,-12*k);set(o.grip,-64*k*d,-29*k,12*k);set(o.pulp,88*k*d,42*k,18*k);break;
        case 'market':
          set(o.package,56*k*d,31*k,-14*k,m(.81,1,p));set(o.flap,-48*k*d,-5*k,-17*k,1,m(.92,0,p));break;
      }
      stage.dataset.sqProgress=p.toFixed(3);
    }
    function refresh(){
      const first=cards[0].offsetLeft;
      max=Math.max(0,rail.scrollWidth-rail.clientWidth);
      const starts=cards.map(c=>c.offsetLeft-first);
      const edge=cards[0].getBoundingClientRect().left-rail.getBoundingClientRect().left+rail.scrollLeft;
      const goals=starts.map((v,i)=>Math.max(0,Math.min(max,desktop.matches?v+edge+cards[i].offsetWidth/2-rail.clientWidth/2:v)));
      snap=[...new Set([0,...goals,max])].sort((a,b)=>a-b);
      states.forEach((s,i)=>{s.start=starts[i];s.goal=goals[i];s.width=cards[i].offsetWidth;});
    }
    function tick(){
      frame=0;
      if(!rail.clientWidth)return;
      const left=Math.max(0,Math.min(max,rail.scrollLeft));
      prev.disabled=left<3;next.disabled=max-left<3;
      const nearest=states.reduce((best,state,j)=>Math.abs(left-state.goal)<Math.abs(left-states[best].goal)?j:best,0);
      const i=next.disabled?cards.length:nearest+1;
      count.textContent=String(i||1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
      for(let j=0;j<states.length;j++){
        const state=states[j],goal=state.goal,delta=left-goal;
        const p=reduced.matches?1:Math.max(0,1-Math.abs(delta)/Math.max(200,state.width*.86));
        const d=delta<=0?1:-1;
        const key=p.toFixed(3)+'|'+d;
        if(state.paintKey!==key){paint(state,p,d);state.paintKey=key;}
      }
    }
    function request(){if(!frame)frame=requestAnimationFrame(tick);}
    function move(direction){
      const left=rail.scrollLeft;
      const target=direction>0?(snap.find(x=>x>left+3)??max):([...snap].reverse().find(x=>x<left-3)??0);
      rail.scrollTo({left:target,behavior:reduced.matches?'auto':'smooth'});
    }
    prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
    rail.addEventListener('keydown',event=>{
      if(event.target!==rail||!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();move(event.key==='ArrowLeft'?-1:1);
    });
    rail.addEventListener('scroll',()=>{
      lastScrollTime=performance.now();
      if(!reduced.matches)rail.classList.add('is-moving');
      if(!lightTimer)lightTimer=setTimeout(function settle(){
        if(performance.now()-lastScrollTime<130){lightTimer=setTimeout(settle,140);return;}
        rail.classList.remove('is-moving');lightTimer=0;
      },140);
      request();
    },{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(()=>{refresh();request();}).observe(rail);else window.addEventListener('resize',()=>{refresh();request();},{passive:true});
    reduced.addEventListener?.('change',request);
    controls.hidden=false;refresh();request();
  });
})();
