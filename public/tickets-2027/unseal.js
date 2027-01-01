'use strict';
// A burst from either side of the letter, with drag, gravity and flutter.
// The drawing has no hit area and stops when the short celebration ends.
function celebrate(bounds,preference){
 if(preference.matches||document.hidden)return;
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
 if(!ctx)return;
 const w=innerWidth,h=innerHeight,ratio=Math.min(2,window.devicePixelRatio||1);
 layer.className='confetti';layer.setAttribute('aria-hidden','true');
 layer.width=Math.ceil(w*ratio);layer.height=Math.ceil(h*ratio);
 ctx.scale(ratio,ratio);document.body.append(layer);
 const spread=Math.min(530,w*.88),up=Math.min(390,Math.max(110,bounds.top-60));
 const colors=['#ffae74','#ffe07c','#fff5cb','#ff869d','#80dfea','#afb0ff','#ff6945'];
 const parts=[];
 for(const side of [1,-1]){
  const origin=side===1?bounds.left+10:bounds.right-10;
  const count=w<520?39:58;
  for(let i=0;i<count;i++){
   const star=i%6===0;
   const size=star?5+Math.random()*6:4+Math.random()*5;
   parts.push({side,star,size,x:origin,y:bounds.top+bounds.height*.72,
    color:star?'#fff3a4':colors[i%colors.length],delay:Math.random()*.115,
    vx:side*spread*(Math.random()*1.56-.28),
    vy:-Math.sqrt(2*820*up)*(.6+Math.random()*.56),
    spin:Math.random()*8-4,tilt:Math.random()*6.28,rate:Math.random()*7+5});
  }
 }
 const start=performance.now();
 function draw(now){
  const t=(now-start)/1000;
  if(t>2.18||document.hidden||preference.matches){layer.remove();return}
  ctx.clearRect(0,0,w,h);
  for(const b of parts){
   const u=t-b.delay;if(u<0)continue;
   const a=b.tilt+u*b.rate;
   const x=b.x+b.vx*(1-Math.exp(-2.2*u))/2.2+12*Math.sin(a)*u;
   const y=b.y+b.vy*u+410*u*u+Math.sin(a*.69)*8*u;
   if(y>h+20||x<-20||x>w+20)continue;
   ctx.save();ctx.translate(x,y);
   ctx.globalAlpha=Math.max(0,Math.min(1,(1.94-u)*2.1));
   ctx.fillStyle=b.color;
   ctx.rotate(b.tilt+u*b.spin);
   if(b.star){
    const s=b.size*(.68+.32*Math.cos(a));
    ctx.beginPath();
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,r=i%2?s*.32:s;
      ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);
    }
    ctx.closePath();ctx.fill();
   }else{
    ctx.scale(.22+Math.abs(Math.sin(a))*.78,1);
    ctx.fillRect(-b.size*.36,-b.size*.78,b.size*.72,b.size*1.56);
   }
   ctx.restore();
  }
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
// Each face rises out of the pocket in chronological order. Only the last
// few stay visible behind the current one. The first is the landing card.
function fanTickets({play,letter,insert,origin,envelope,target,sequence}){
 const cards=[...insert.children],last=cards.length-1;
 const gap=last>10?232:last>3?360:475;
 const start=460,flight=405,hold=last>10?270:410;
 const fold=start+last*gap+flight+hold,finish=fold+630;
 const midpoint=target.top+target.height/2;
 const top=document.querySelector('main h1').getBoundingClientRect().bottom+22;
 const scale=Math.min(1.04,.82*target.width/origin.width);
 const h=origin.height*scale;
 // Keep the stack clear of the title and let the envelope leave by the bottom edge.
 const center=Math.max(top+h*.64,midpoint-h*.56);
 const drop=Math.max(0,center+h*.65-envelope.top);
 const dx=target.left+target.width/2-(origin.left+origin.width/2);
 const dy=center-(origin.top+origin.height/2+drop);
 const endY=midpoint-center+dy;
 const endScale=target.width/origin.width;
 const out='cubic-bezier(.18,.68,.28,1)';
 const settle='cubic-bezier(.38,0,.22,1)';
 const clock=play(letter,[
  {transform:'rotate(-3deg)',easing:out},
  {transform:'translateY(-7px) rotate(1deg)',offset:175/finish,easing:settle},
  {transform:'translateY('+drop+'px)',offset:690/finish},
  {transform:'translateY('+drop+'px)'}
 ],{duration:finish});
 for(const el of letter.querySelectorAll('.envFlap,.envBase,.envPocket')){
  play(el,[{transform:'translateY(0)',opacity:1},{transform:'translateY(38px)',opacity:0}],
    {delay:fold-150,duration:410,easing:settle});
 }
 const pose=(x,y,s,roll,tilt=0)=>
  'translate3d('+x+'px,'+y+'px,0) rotate('+roll+'deg) perspective(840px) rotateX('+tilt+'deg) scale('+s+')';
 cards.forEach((card,i)=>{
  card.alt='';
  card.style.zIndex=i+1;
  const lift=start+i*gap;
  const side=i%2?-1:1;
  const roll=side*(i?4.1:1.5);
  const x=dx+side*origin.width*(i ? .043 : .013);
  const seat=pose(x,dy,scale,roll);
  const frames=[
   {offset:0,transform:pose(0,0,1,0),opacity:0},
   {offset:lift/finish,transform:pose(0,0,1,0),opacity:0,easing:out},
   {offset:(lift+55)/finish,transform:pose(0,dy*.27,1,side*1.8,-7),opacity:1,easing:out},
   {offset:(lift+flight*.74)/finish,transform:pose(x,dy-h*.085,scale*1.018,roll*1.3,3),opacity:1,easing:settle},
   {offset:(lift+flight)/finish,transform:seat,opacity:1}
  ];
  if(i===0){
   frames.push(
    {offset:fold/finish,transform:seat,opacity:1,easing:settle},
    {offset:(finish-135)/finish,transform:pose(dx,endY-4,endScale*1.01,0),opacity:1,easing:out},
    {offset:1,transform:pose(dx,endY,endScale,0),opacity:1}
   );
  }else{
   const leave=Math.min(fold,lift+flight+gap*1.7);
   frames.push(
    {offset:leave/finish,transform:seat,opacity:1,easing:settle},
    {offset:(leave+340)/finish,transform:pose(dx,dy+h*.17,scale*.88,0),opacity:0},
    {offset:1,transform:pose(dx,dy+h*.17,scale*.88,0),opacity:0}
   );
  }
  play(card,frames,{duration:finish});
 });
 const markerY=envelope.bottom+drop+25;
 if(markerY+95<innerHeight){
  sequence.style.top=(markerY-sequence.parentElement.getBoundingClientRect().top)+'px';
  sequence.hidden=false;
  play(sequence,[{opacity:0},{opacity:1,offset:.085},{opacity:1,offset:fold/finish},{opacity:0}],{duration:finish});
 }
 let active=-1;
 function update(){
  if(sequence.hidden)return;
  const i=Math.min(last,Math.max(0,Math.floor((clock.currentTime-start-flight*.55)/gap)));
  if(active===i)return;
  active=i;
  sequence.firstElementChild.textContent=cards[i].dataset.month+' 月';
  sequence.lastElementChild.textContent=(i+1)+' / '+cards.length;
  sequence.style.setProperty('--progress',(i+1)/cards.length);
 }
 return {clock,update};
}
// Both openings use the same seal, hinged flap and confetti.
async function unseal(paper,preference,others=[],signal){
 const letter=document.getElementById('letter');
 if(preference.matches||!letter.animate||document.hidden)return;
 const stage=document.getElementById('stage'),insert=letter.querySelector('.insert');
 const total=1450,animations=[];
 const play=(el,frames,options={})=>{
  const animation=el.animate(frames,{duration:total,fill:'both',...options});
  animations.push(animation);
  return animation;
 };
 const sequence=document.getElementById('sequence');
 let frame,clock,update;
 const skip=()=>animations.forEach(a=>a.finish());
 try{
  stage.classList.add('unsealing');
  insert.replaceChildren(paper,...others);
  letter.style.transform='none';
  const origin=insert.getBoundingClientRect();
  const envelope=letter.getBoundingClientRect();
  const target=document.getElementById('ticket').getBoundingClientRect();
  const drop=target.bottom-envelope.top+28;
  const dy=target.top-origin.top+(target.height-origin.height)*.5-drop;
  const dx=target.left-origin.left+(target.width-origin.width)*.5;
  const size=target.width/origin.width;
  const f=letter.querySelector('.envFlap');
  const wax=letter.querySelector('.envWax');
  const lift=Math.min(24,target.top*.08);
  if(others.length)({clock,update}=fanTickets({play,letter,insert,origin,envelope,target,sequence}));
  if(clock)stage.classList.add('cascade');
  else {
   insert.replaceChildren(paper);
   clock=play(letter,[
    {transform:'rotate(-3deg)',offset:0,easing:'ease-out'},
    {transform:'rotate(1.5deg) translateY(-7px)',offset:.16},
    {transform:'rotate(0) translateY(0)',offset:.4,easing:'cubic-bezier(.42,0,.56,1)'},
    {transform:'translateY('+drop+'px)',offset:.88},
    {transform:'translateY('+drop+'px)'}
  ]);
   const destination='translate('+dx+'px,'+dy+'px) scale('+size+')';
   play(insert,[
    {transform:'none',offset:0},{transform:'translateY(0) scale(1)',offset:.4,easing:'cubic-bezier(.42,0,.56,1)'},
    {transform:'translate('+(dx-6)+'px,'+(dy*.69)+'px) scale('+(.96*size)+') rotate(-4deg)',offset:.64,easing:'cubic-bezier(.23,.65,.24,1)'},
    {transform:'translate('+dx+'px,'+(dy-lift)+'px) scale('+(size*1.012)+') rotate(1deg)',offset:.86,easing:'ease-out'},
    {transform:destination}
   ]);
   for(const el of letter.querySelectorAll('.envFlap,.envBase,.envPocket'))play(el,[
    {opacity:1,offset:0},{opacity:1,offset:.62},{opacity:0,offset:.87},{opacity:0}
   ]);
  }
  play(wax,[
    {opacity:1,transform:'scale(1)'},
    {opacity:1,transform:'scale(.87) rotate(-6deg)',offset:.28},
    {opacity:1,transform:'translateY(-3%) scale(1.15) rotate(9deg)',offset:.58},
    {opacity:0,transform:'translateY(-15%) scale(.58) rotate(28deg)',offset:1}
  ],{duration:total*.25});
  play(f,[
   {transform:'rotateX(0deg)',zIndex:3,offset:0},
   {transform:'rotateX(0deg)',zIndex:3,offset:.13,easing:'ease-in'},
   {transform:'rotateX(-89deg)',zIndex:3,offset:.275},
   {transform:'rotateX(-91deg)',zIndex:0,offset:.28,easing:'ease-out'},
   {transform:'rotateX(-182deg)',zIndex:0,offset:.44},
   {transform:'rotateX(-171deg)',zIndex:0,offset:.51},
   {transform:'rotateX(-174deg)',zIndex:0,offset:1}
  ]);
  document.addEventListener('visibilitychange',skip);
  signal?.addEventListener('abort',skip,{once:true});
  window.addEventListener('orientationchange',skip);
  preference.addEventListener?.('change',skip);
  const sparkle=()=>{
   update?.();
   if(clock.currentTime>=clock.effect.getTiming().duration-700){celebrate(target,preference);return}
   if(clock.playState==='running'||clock.pending)frame=requestAnimationFrame(sparkle);
  };
  frame=requestAnimationFrame(sparkle);
  await Promise.all(animations.map(a=>a.finished));
 }finally{
  document.removeEventListener('visibilitychange',skip);
  signal?.removeEventListener('abort',skip);
  window.removeEventListener('orientationchange',skip);
  preference.removeEventListener?.('change',skip);
  cancelAnimationFrame(frame);
  animations.forEach(a=>a.cancel());insert.replaceChildren();
  sequence.hidden=true;
  letter.style.transform='';stage.classList.remove('unsealing','cascade');
 }
}
