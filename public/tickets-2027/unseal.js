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
// Keep every ticket between the back and front of the envelope. The printed
// faces lift in sequence, then the back cards tuck underneath the first one.
function fanTickets({play,letter,insert,origin,envelope,target}){
 const cards=[...insert.children],last=cards.length-1;
 const annual=cards.length>10;
 const start=490,flight=740,stagger=annual?Math.min(145,2800/last):Math.min(212,1150/last);
 const perColumn=annual?Math.ceil(cards.length/3):cards.length;
 const liftTime=i=>start+i*stagger+Math.floor(i/perColumn)*160;
 const full=liftTime(last)+flight,fold=full+(annual?940:280);
 const finish=fold+650;
 const cx=origin.left+origin.width/2;
 const headerBottom=document.querySelector('main h1').getBoundingClientRect().bottom;
 const top=Math.max(18,headerBottom+Math.min(44,innerHeight*.05));
 const pivot=target.top+target.height/2;
 // Three overlapping vertical runs. Keep full-size faces and compress the
 // vertical gaps on short screens, instead of shrinking all thirty tickets.
 const fanLip=Math.max(envelope.top+16,innerHeight*.84);
 const scale=annual
  ? Math.min(.73*target.width/origin.width,innerHeight*.22/origin.height)
  : Math.min(1, .8*target.width/origin.width,innerHeight*.2/origin.height);
 const w=origin.width*scale,h=origin.height*scale;
 const clearance=Math.min(40,h*.30);
 const lip=annual?fanLip:Math.min(innerHeight-envelope.height-22, pivot+h*(1.06+Math.min(last,6)*.15));
 const drop=lip-envelope.top;
 const space=lip-top-h-clearance;
 // Very short landscape windows use the original single-ticket opening.
 if(!annual&&(space<18||drop<0))return null;
 const stepDown=annual?Math.min(h*.26,Math.max(0,space*.07)):0;
 const stride=annual?Math.max(0,Math.min(h*.48,(space-2*stepDown)/(perColumn-1))):Math.min(h*.47,space/last);
 const upper=annual?top+Math.max(0,(space-2*stepDown-(perColumn-1)*stride)/2):
  Math.max(top,Math.min(lip-clearance-h-last*stride,pivot-h*.68-last*stride*.5));
 const cy=origin.top+origin.height/2+drop;
 const homeX=target.left+target.width/2-cx,homeY=pivot-cy;
 const homeScale=target.width/origin.width;
 const slide='cubic-bezier(.25,.04,.23,1)';
 const clock=play(letter,[
  {transform:'rotate(-3deg)',offset:0,easing:'ease-out'},
  {transform:'rotate(0) translateY(-5px)',offset:200/finish,easing:'cubic-bezier(.36,0,.22,1)'},
  {transform:'translateY('+drop+'px)',offset:760/finish},
  {transform:'translateY('+drop+'px)'}
 ],{duration:finish});
 for(const el of letter.querySelectorAll('.envFlap,.envBase,.envPocket')){
  play(el,[{opacity:1},{opacity:0}],{delay:full-230,duration:435});
 }
 const pose=(x,y,s,angle,pitch)=>'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) perspective(850px) rotateX('+pitch+'deg) scale('+s+')';
 cards.forEach((card,i)=>{
  const pos=i/last,col=Math.floor(i/perColumn),row=i%perColumn;
  const side=annual?row/(perColumn-1)*2-1:pos*2-1;
  const wing=annual?[-1,1,0][col]:0;
  const spread=Math.min(w*.33,(innerWidth*.92-w)/2);
  const x=homeX+(annual?wing*spread+side*w*.023:side*w*.062);
  const y=upper+h/2+row*stride+col*stepDown-cy;
  const roll=annual?wing*4+side*2.5:side*7.5;
  const liftAt=liftTime(i);
  const foldAt=fold+(1-pos)*165;
  card.alt='';
  card.style.zIndex=(col+1)*perColumn-row;
  const frames=[];
  // Delay the sideways movement until the corners have cleared the pocket.
  // Sample the arc once so playback needs only compositor transforms.
  for(let k=0;k<=26;k++){
   const t=k/26;
   const u=1-Math.pow(1-t,2.65)*(1+1.55*t);
   const free=Math.min(1,Math.max(0,(-u*y-envelope.height*.34)/(h*.88)));
   const curve=Math.sin(u*Math.PI);
   const tilt=(i%2?1:-1)*curve;
   const offsetX=(x*u+tilt*.077*w)*free;
   const offsetY=y*u-h*.035*Math.sin(t*Math.PI*2.5)*Math.sin(t*Math.PI);
   frames.push({
    offset:(liftAt+t*flight)/finish,
    transform:pose(offsetX,offsetY,1+(scale-1)*u,free*(roll*u+tilt*4),-11*curve)
   });
  }
  frames.unshift({offset:0,transform:pose(0,0,1,0,0)});
  frames.push({offset:foldAt/finish,transform:pose(x,y,scale,roll,0),easing:slide});
  frames.push({offset:(finish-115)/finish,transform:pose(homeX,homeY-5,homeScale*(i ? .936 : 1.012),0,0),easing:'ease-out'});
  frames.push({offset:1,transform:pose(homeX,homeY,homeScale*(i ? .92 : 1),0,0)});
  play(card,frames,{duration:finish});
  if(annual&&i)play(card,[
   {opacity:0,offset:0},{opacity:0,offset:liftAt/finish},{opacity:1,offset:(liftAt+75)/finish},
   {opacity:1,offset:(finish-310)/finish},{opacity:0,offset:(finish-105)/finish},{opacity:0}
  ],{duration:finish});
  else if(i)play(card,[{opacity:1},{opacity:0}],{delay:finish-240,duration:180});
 });
 return clock;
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
 let frame,clock;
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
  if(others.length)clock=fanTickets({play,letter,insert,origin,envelope,target});
  if(clock)stage.classList.add('cascade');
  else {
   insert.replaceChildren(paper);
   clock=play(letter,[
    {transform:'rotate(-3deg)',offset:0,easing:'ease-out'},
    {transform:'rotate(0) translateY(-5px)',offset:.16},
    {transform:'rotate(0) translateY(0)',offset:.4,easing:'cubic-bezier(.42,0,.56,1)'},
    {transform:'translateY('+drop+'px)',offset:.88},
    {transform:'translateY('+drop+'px)'}
  ]);
   const destination='translate('+dx+'px,'+dy+'px) scale('+size+')';
   play(insert,[
    {transform:'none',offset:0},{transform:'translateY(0) scale(1)',offset:.4,easing:'cubic-bezier(.42,0,.56,1)'},
    {transform:'translate('+dx+'px,'+(dy-lift)+'px) scale('+size+')',offset:.88,easing:'ease-out'},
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
  letter.style.transform='';stage.classList.remove('unsealing','cascade');
 }
}
