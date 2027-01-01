'use strict';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search), code=query.get('event');
// Each URL has one delivery mode. An invalid address must never fall back to a draw.
const eventById=new Map(events2026.map(e=>[e.id,e]));
const partner=eventById.get(code)?.to?eventById.get(code):null;
// A ticket can appear in more than one partner's letter. Never derive the
// addressee from the current ticket when the reader turns the page.
const slug=query.get('letter');
const personal=slug && typeof partnerLetters!=='undefined' && Object.prototype.hasOwnProperty.call(partnerLetters,slug)
  ? partnerLetters[slug] : null;
const recipient=personal||partner;
const addresses=['event','ticket','folder','letter'].flatMap(key=>query.getAll(key));
const publicPool=events2026.filter(e=>!e.scheduled);
const annual=query.get('folder')==='all';
const ids=annual?publicPool.map(e=>e.id):
 personal?.ids??(query.has('folder')?query.get('folder').split(','):query.getAll('ticket'));
const bundle=ids.map(id=>eventById.get(id));
const invalid=addresses.length>1||(query.has('event')&&!partner)||
  (query.has('letter')&&(!personal||!ids.length||bundle.some(e=>e?.scheduled)))||
  (query.has('folder')&&ids.length<2)||new Set(ids).size!==ids.length||bundle.some(e=>!e);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const imageVersion=(e,version)=>e.id==='DS-24'?'zhenfund-1':e.id==='DS-33'?'recap-1':version;
const asset=e=>'tickets/'+e.id+'.png?v='+imageVersion(e,4);
// The ticket's own imprint is independent of the letterhead approved for its recipient.
const brandAsset=e=>personal?(personal.mark ? personal.mark+(slug==='zhenfund'?'?v=2':'') : 'ds.svg'):e.brands?'marks/'+e.id+'.png?v='+imageVersion(e,4):'ds.svg';
function setBrand(e){
 const logo=$('logo');
 logo.src=brandAsset(e);
 const brands=personal?(personal.mark?['DELTA SPACE',personal.to]:null):e.brands;
 logo.alt=brands?brands.join(' × '):'DELTA SPACE 迭代空间';
 logo.classList.toggle('joined',Boolean(brands));
}
const month=e=>Number(e.date.slice(5,7));
const readable=e=>'2026 年 '+month(e)+' 月'+(e.date.length===10?' '+Number(e.date.slice(-2))+' 日':'');

const main=document.querySelector('main'),viewer=$('viewer'),detail=$('detail');
const publicDraw=addresses.length===0;
const albumEvents=annual?publicPool:events2026;
let letter=partner||bundle[0]||null,opened=false,busy=false,filter=0,current=[],position=0,scrollYBefore=0;
const roundKey='ds:draw:2027:round';
let seen=[],memoryOnly=false;
function drawPublicTicket(){
 let previous=letter?.id;
 if(!memoryOnly){
  try{
   const saved=JSON.parse(localStorage.getItem(roundKey)||'[]');
   if(Array.isArray(saved))seen=saved.filter(id=>eventById.has(id)&&!eventById.get(id).scheduled);
   // On the first visit after the update, avoid the old pinned ticket too.
   previous=seen[seen.length-1]||previous||localStorage.getItem('ds:letter:2027')||
    JSON.parse(localStorage.getItem('ds:post:2027:v1:all')||'[]')?.[0]?.id;
  }catch{} // Keep the in-page round if storage is blocked or malformed.
 }
 let choices=publicPool.filter(e=>!seen.includes(e.id));
 if(!choices.length){
  seen=[];
  choices=publicPool;
 }
 if(choices.length>1)choices=choices.filter(e=>e.id!==previous);
 return choices[Math.floor(Math.random()*choices.length)];
}
function rememberDraw(e){
 seen.push(e.id);
 try{localStorage.setItem(roundKey,JSON.stringify(seen))}catch{memoryOnly=true}
}
function readImage(src){
 return new Promise((resolve,reject)=>{
  const im=new Image(),timeout=setTimeout(()=>reject(new Error('timeout')),16000);
  im.onload=()=>{clearTimeout(timeout);resolve(im)};
  im.onerror=()=>{clearTimeout(timeout);reject(new Error('image'))};
  im.src=src;
 });
}
const previewAsset=e=>'previews/'+e.id+'.webp?v='+imageVersion(e,5);
// Keep the same event when the full image is slow or unavailable.
function ticketImage(e){
 const full=readImage(asset(e));
 return new Promise((resolve,reject)=>{
  let started=false,failed=0;
  const fail=err=>{if(++failed===2)reject(err)};
  function smaller(){
   if(started)return;
   started=true;
   readImage(previewAsset(e)).then(resolve,fail);
  }
  const timer=setTimeout(smaller,1800);
  full.then(img=>{clearTimeout(timer);resolve(img)},err=>{clearTimeout(timer);fail(err);smaller()});
 });
}
// Previews only affect the opening animation. Paging uses the entire folder.
const readyPapers=new Map();
function preparePapers(){
 if(bundle.length<2||motion.matches)return;
 for(const e of bundle.slice(1)){
  if(readyPapers.has(e.id))continue;
  const item={};
  item.loading=readImage(previewAsset(e))
   .then(async im=>{
    if(im.decode)await im.decode().catch(()=>{});
    item.paper=im;
   }).catch(()=>readyPapers.delete(e.id));
  readyPapers.set(e.id,item);
 }
}
async function openingPapers(signal){
 if(bundle.length<2||motion.matches||document.hidden)return [];
 await Promise.race([
  Promise.all([...readyPapers.values()].map(v=>v.loading)),
  new Promise(resolve=>setTimeout(resolve,650)),
  new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}))
 ]);
 if(signal.aborted)return [];
 return bundle.slice(1).map(e=>readyPapers.get(e.id)?.paper).filter(Boolean);
}
function showTicket(e,image){
 letter=e;
 setBrand(e);
 const isNotice=!!e.scheduled;
 $('ticket').src=image.src;$('ticket').alt=readable(e)+'　'+e.title;
 $('to').textContent=recipient?.salute??e.title;
 $('memory').textContent=isNotice?e.caption:(recipient?.greeting??e.note).join('\n');
 $('notice').hidden=!isNotice;
 $('expand').setAttribute('aria-label',isNotice?'查看预告票':'查看完整纪念票');
 $('result').setAttribute('aria-label',isNotice?'活动预告':'收到的纪念票');
 $('save').textContent=isNotice?'保存预告票':location.protocol==='file:'&&!partner?'保存纪念票':'保存新年贺卡';
 if(bundle.length>1){
  const i=bundle.indexOf(e);
  $('folder').hidden=false;
  $('folderIndex').textContent=(i+1)+' / '+bundle.length;
  $('backTicket').disabled=i===0;
  $('forwardTicket').disabled=i===bundle.length-1;
  warmNeighbours(bundle,i);
 }
}
// Cache a small window of decoded full-size faces. During fast swipes the
// already-decoded envelope preview can stand in for a slow network request.
const faces=new Map();
function loadFace(e){
 if(faces.has(e))return faces.get(e);
 const item={};
 item.ready=ticketImage(e).then(async image=>{
  if(image.decode)await image.decode().catch(()=>{});
  item.image=image;
  return image;
 }).catch(err=>{
  if(faces.get(e)===item)faces.delete(e);
  throw err;
 });
 faces.set(e,item);
 if(faces.size>4)faces.delete(faces.keys().next().value);
 return item;
}
function warmNeighbours(list,i){
 if(navigator.connection?.saveData)return;
 for(const e of [list[i+1],list[i-1]])if(e)loadFace(e).ready.catch(()=>{});
}

// Keep both ticket faces flat. The current one clears the next before
// changing depth and sliding back underneath it. Both follow the same clock.
const stacks=new WeakMap();
function liftPage(face,delta,below){
 if(motion.matches||document.hidden||!face.animate||!below)return;
 stacks.get(face)?.remove();
 const layer=document.createElement('span');
 layer.className='turning-paper';
 layer.setAttribute('aria-hidden','true');
 const outgoing=face.cloneNode(false),incoming=below.cloneNode(false);
 for(const card of [outgoing,incoming]){
  card.removeAttribute('id');card.alt='';
  layer.append(card);
 }
 const bounds=face.getBoundingClientRect();
 const title=document.querySelector('main h1').getBoundingClientRect();
 // In the detail dialog and short windows, pass side by side instead.
 const tall=face.id==='ticket'&&bounds.top-Math.max(0,title.bottom)>bounds.height;
 const pose=(x,y,scale,angle)=>'translate3d('+(delta*x)+'%,'+y+'%,0) rotate('+(delta*angle)+'deg) scale('+scale+')';
 const rest=pose(0,0,1,0),behind=pose(0,2,.9,0);
 const out=tall?pose(-8,-96,.89,-3):pose(-46,-5,.84,-4);
 const up=tall?pose(5,3,.945,-2):pose(46,5,.88,3);
 const duration=480;
 const options={duration,fill:'both'};
 const easeOut='cubic-bezier(.23,.7,.26,1)',easeIn='cubic-bezier(.48,.02,.55,.96)';
 function track(card,front,from,apart,settle,to){
  const first=front?2:1,last=front?1:2;
  const animation=card.animate([
   {transform:from,zIndex:first,offset:0,easing:easeIn},
   {transform:apart,zIndex:first,offset:.49},
   {transform:apart,zIndex:last,offset:.51,easing:easeOut},
   {transform:settle,zIndex:last,offset:.87,easing:'ease-in-out'},
   {transform:to,zIndex:last,offset:1}
  ],options);
  animation.pause();
  return animation;
 }
 face.after(layer);
 const moves=[
  track(outgoing,true,rest,out,pose(-1,-4,.89,-1),behind),
  track(incoming,false,behind,up,pose(-.3,-1.5,1.012,.4),rest)
 ];
 let ended=false;
 const action={
  remove(){
   layer.remove();
   if(stacks.get(face)===action)stacks.delete(face);
   for(const move of moves)move.cancel();
  },
  seek(t){
   for(const move of moves)move.currentTime=duration*Math.min(.79,t);
  },
  async end(commit){
   if(ended||!layer.isConnected)return;
   ended=true;
   try{
    if(!commit&&!moves[0].currentTime)return;
    for(const move of moves){
     move.playbackRate=commit?1:-1.5;
     move.play();
    }
    await Promise.allSettled(moves.map(move=>move.finished));
   }finally{action.remove()}
  }
 };
 stacks.set(face,action);
 return action;
}

function pager(face,list,index,canMove,show,message){
 let turning=false,queued=0,version=0;
 const neighbour=d=>canMove()&&!turning?list()[index()+d]:null;
 async function move(delta,drag){
  if(turning){queued=delta;return drag?.end(false)}
  const next=neighbour(delta);
  if(!next)return drag?.end(false);
  turning=true;
  const start=version;
  const slow=setTimeout(()=>message.textContent='正在翻页…',480);
  try{
   const image=await loadFace(next).ready;
   if(start!==version||!canMove()||list()[index()+delta]!==next)return drag?.end(false);
   clearTimeout(slow);message.textContent='';
   const flip=drag||liftPage(face,delta,image);
   show(index()+delta,image);
   await flip?.end(true);
  }catch{
   await drag?.end(false);
   message.textContent='这张票暂时打不开，请再试一次。';
  }finally{
   clearTimeout(slow);turning=false;
   const pending=queued;queued=0;
   if(pending)move(pending);
  }
 }
 function reset(){
  version++;queued=0;
  stacks.get(face)?.remove();
 }
 return {move,neighbour,reset,get turning(){return turning}};
}
const folderPager=pager($('ticket'),()=>bundle,()=>bundle.indexOf(letter),
 ()=>opened&&!busy&&!viewer.open&&!detail.open&&!main.hidden,(i,img)=>showTicket(bundle[i],img),$('status'));
const albumPager=pager($('large'),()=>current,()=>position,()=>detail.open,showDetail,$('copyStatus'));
async function displayLetter(e,paper,others,replay,signal){
 if(replay){
  $('result').classList.remove('revealed');
  $('intro').hidden=false;
  main.scrollIntoView({block:'start',behavior:'instant'});
 }
 showTicket(e,paper);
 if(publicDraw)rememberDraw(e);
 $('ticket').width=1200;$('ticket').height=480;
 $('result').hidden=false;$('collection').hidden=false;
 $('status').textContent='';
 try{
  if(!signal.aborted && Element.prototype.replaceChildren)await unseal(paper,motion,others,signal);
 }catch(err){console.warn('Opening without animation',err)}
 opened=true;
 $('intro').hidden=true;
 $('result').classList.add('revealed');
 if(document.activeElement===document.body||$('intro').contains(document.activeElement)){
  $('expand').focus({preventScroll:true});
 }
 if($('collection').getBoundingClientRect().bottom>innerHeight){
  $('collection').scrollIntoView({block:'end',behavior:motion.matches?'instant':'smooth'});
 }
}
async function openLetter(replay=false){
 if(busy||folderPager.turning||invalid||opened!==replay||main.hidden)return;
 busy=true;
 const e=publicDraw?drawPublicTicket():partner||bundle[0];
 const opening=typeof AbortController==='function'?new AbortController():{signal:{aborted:true}};
 $('skip').onclick=()=>opening.abort();
 $('skip').hidden=opening.signal.aborted||motion.matches||bundle.length<2;
 const first=faces.get(e)?.ready||ticketImage(e);
 if(!opening.signal.aborted&&!navigator.connection?.saveData)preparePapers();
 $('draw').disabled=$('letter').disabled=$('again').disabled=true;
 $('letter').classList.add('waiting');
 const button=replay?(publicDraw?$('again'):$('replay')):$('draw');
 const label=button.innerHTML;
 button.textContent='正在拆信…';
 const slow=setTimeout(()=>$('status').textContent='正在加载纪念票，请稍候。',1200);
 try{
  const paper=await first;
  if(paper.decode)await paper.decode().catch(()=>{});
  const others=opening.signal.aborted?[]:await openingPapers(opening.signal);
  clearTimeout(slow);$('letter').classList.remove('waiting');
  if(main.hidden)return;
  await displayLetter(e,paper,others,replay,opening.signal);
 }catch{$('status').textContent='纪念票加载失败，请切换网络后再点一次。'}
 finally{
  button.innerHTML=label;
  $('skip').hidden=true;$('skip').onclick=null;
  clearTimeout(slow);busy=false;$('letter').classList.remove('waiting');
  $('draw').disabled=$('letter').disabled=$('again').disabled=false;
 }
}
function paintAlbum(m){
 filter=m;current=albumEvents.filter(e=>!m||month(e)===m);
 const months=[...new Set(albumEvents.map(month))];
 $('months').replaceChildren(...[0,...months].map(n=>{
  const btn=document.createElement('button');btn.textContent=n?n+' 月':'全部';
  btn.setAttribute('aria-pressed',String(n===filter));
  btn.onclick=()=>{paintAlbum(n);$('months').children[[0,...months].indexOf(n)].focus({preventScroll:true});$('months').scrollIntoView({block:'start'})};
  return btn;
 }));
 const fragment=document.createDocumentFragment();
 for(const n of months){
  const group=current.filter(e=>month(e)===n);if(!group.length)continue;
  const h=document.createElement('h3');h.className='monthHead';h.textContent=n+' 月';
  const count=document.createElement('small');count.textContent=group.length+' 张';h.append(count);
  const grid=document.createElement('div');grid.className='cards';
  for(const e of group){
   const button=document.createElement('button'),im=new Image(1200,480);
   button.dataset.id=e.id;
   button.dataset.letter=String(letter?.id===e.id&&opened);
   im.alt=readable(e)+'　'+e.title+(e.scheduled?' · 活动预告':'');
   im.loading='lazy';im.decoding='async';im.src=asset(e);button.append(im);
   button.onclick=()=>{showDetail(current.indexOf(e));detail.showModal();detail.scrollTop=0};
   grid.append(button);
  }
  fragment.append(h,grid);
 }
 $('sheets').replaceChildren(fragment);
}
function showDetail(index){
 position=index;
 warmNeighbours(current,index);
 const e=current[index];
 $('copyAddress').hidden=true;
 $('copyAddress').value=$('copyStatus').textContent='';
 $('progress').textContent=(filter?filter+' 月':'2026 票册')+'　'+(index+1)+' / '+current.length;
 $('large').src=asset(e);$('large').alt=e.title;
 $('eventDate').textContent=readable(e)+'　·　'+(e.scheduled?'活动预告':e.id);
 $('eventTitle').textContent=e.title;$('caption').textContent=e.caption;
 $('getTicket').href=asset(e);$('getTicket').download=e.id+'.png';
 $('recap').hidden=!e.recap;if(e.recap)$('recap').href=e.recap;else $('recap').removeAttribute('href');
 $('prev').disabled=index===0;$('next').disabled=index===current.length-1;
 detail.scrollTop=0;
}
async function copyTicketLink(){
 const e=current[position];
 const link=new URL(location.href);
 link.hash='';link.search='?ticket='+e.id;
 try{
  await navigator.clipboard.writeText(link.href);
  if(current[position]!==e)return;
  $('copyAddress').hidden=true;
  $('copyStatus').textContent='已复制。对方拆开信就能看到这张票。';
 }catch{
  if(current[position]!==e)return;
  const input=$('copyAddress');
  input.value=link.href;input.hidden=false;
  $('copyStatus').textContent='请长按下方链接复制。';
  input.focus();input.select();input.setSelectionRange(0,input.value.length);
 }
}
function route(){
 folderPager.reset();albumPager.reset();
 const inAlbum=location.hash==='#album'&&!invalid;
 if(detail.open)detail.close();
 if(viewer.open)viewer.close();
 main.hidden=inAlbum;$('album').hidden=!inAlbum;
 if(inAlbum){
  paintAlbum(0);
  $('album').querySelector('h2').focus({preventScroll:true});
  window.scrollTo(0,0);
 }else{
  window.scrollTo(0,scrollYBefore);
 }
}
async function printCard(e){
 const [bg,ds,ticket,qr]=await Promise.all([readImage('sunrise.png'),readImage(brandAsset(e)),readImage(asset(e)),readImage('open-qr.png'),document.fonts.ready]);
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1600;
 const ctx=canvas.getContext('2d');
 ctx.drawImage(bg,0,0,1200,1600);
 if(brandAsset(e)!=='ds.svg'){
  const scale=Math.min(740/ds.naturalWidth,74/ds.naturalHeight);
  const w=ds.naturalWidth*scale,h=ds.naturalHeight*scale;
  ctx.drawImage(ds,(1200-w)/2,65-h/2,w,h);
 }else ctx.drawImage(ds,475,48,250,91);
 ctx.drawImage(ticket,75,713,1050,420);
 ctx.textAlign='center';ctx.textBaseline='middle';
 function line(txt,x,y,size,color,weight,max){
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px Nunito,"PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(txt,x,y,max);
 }
 ctx.save();ctx.translate(626,232);ctx.transform(1,0,-.1,1,0,0);
 line('新的一年，再见一面。',0,0,96,'#fff7df',950,1055);ctx.restore();
 ctx.textAlign='left';
 const note=recipient?.greeting??e.note;
 line(recipient?.salute??e.title,80,1225,48,'#ffcd8d',850,766);
 line(note[0],80,1303,39,'#fff9eb',550,775);
 line(note[1],80,1375,39,'#fff9eb',550,775);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(qr,890,1182,235,235);
 line('杭州　 /　 迭代空间',85,1520,29,'#e1dafd',800,500);
 ctx.textAlign='right';line('2027.01.01',1115,1520,31,'#ffcd8d',950,360);
 return readImage(canvas.toDataURL('image/png'));
}
async function preview(full){
 if(busy||folderPager.turning||!opened)return;
 if(letter.scheduled)full=false;
 busy=true;$('save').disabled=true;$('status').textContent=full?'正在展开贺卡…':'';
 try{
  if(location.protocol==='file:'&&!partner)full=false;
  const im=await(!full?ticketImage(letter):partner?readImage('greetings/'+letter.id+'.png?v=4'):printCard(letter));
  $('status').textContent='';
  im.alt=letter.title+(letter.scheduled?' · 活动预告':full?' · 元旦贺卡':' · 纪念票');
  $('heading').textContent=letter.scheduled?'活动预告':full?'新的一年，再见一面。':'活动纪念票';
  $('body').replaceChildren(im);$('tip').textContent='长按图片保存，或下载原图。';
  $('download').href=im.src;$('download').download=(full&&personal?slug+'-':'')+letter.id+(full?'-2027':'')+'.png';
  viewer.showModal();viewer.scrollTop=0;
 }catch{$('status').textContent='暂时打不开图片，请重试或长按票面保存。'}
 finally{busy=false;$('save').disabled=false}
}
function init(){
 if(invalid){$('intro').hidden=$('collection').hidden=true;$('unknown').hidden=false;return}
 if(publicDraw){
  $('again').hidden=false;
  $('again').onclick=()=>openLetter(true);
 }
 if(annual){
  $('salute').textContent='一路同行的你';
  $('draw').textContent='拆开这一年';
  $('collection').querySelector('strong').textContent=bundle.length+' 张';
  document.querySelector('.albumTitle p').textContent='从九月到十二月，我们把这一年的相遇都装进了信里。';
 }else if(recipient){
  document.title='寄给 '+recipient.to+' 的新年信 ｜ DELTA SPACE';
  setBrand(letter);
  $('salute').textContent=recipient.salute.replace(/^给\s*/,'');
 }else if(bundle.length){
  if(bundle.length===1)setBrand(letter);
  $('salute').textContent='迭代空间的朋友';
  if(letter.scheduled){
   $('salute').textContent='活动预告';
   $('draw').textContent='查看预告票';
   $('letter').setAttribute('aria-label','轻点火漆，查看预告票');
  }
 }
 if(bundle.length>1){
  if(!navigator.connection?.saveData){
   // Give the first ticket a head start over the other 29 requests.
   loadFace(bundle[0]).ready.catch(()=>{});
   preparePapers();
  }
  $('replay').onclick=()=>openLetter(true);
  $('backTicket').onclick=()=>folderPager.move(-1);
  $('forwardTicket').onclick=()=>folderPager.move(1);
  main.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft')folderPager.move(-1);
   if(e.key==='ArrowRight')folderPager.move(1);
  });
  swipe($('expand'),$('ticket'),folderPager);
 }
 $('copyTicket').hidden=location.protocol==='file:';
 $('copyTicket').onclick=copyTicketLink;
 $('draw').onclick=$('letter').onclick=()=>openLetter();
 $('collection').onclick=e=>{if(busy){e.preventDefault();return}scrollYBefore=window.scrollY};
 $('expand').onclick=()=>preview(false);
 $('save').onclick=()=>preview(true);
 $('close').onclick=()=>viewer.close();
 $('closeDetail').onclick=()=>detail.close();
 detail.addEventListener('close',albumPager.reset);
 $('prev').onclick=()=>albumPager.move(-1);$('next').onclick=()=>albumPager.move(1);
 detail.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')albumPager.move(-1);if(e.key==='ArrowRight')albumPager.move(1);
 });
 swipe($('slide'),$('large'),albumPager);
 for(const dlg of [viewer,detail])dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 window.addEventListener('hashchange',route);
 route();
}
function swipe(el,face,book){
 let touch,drag,direction;
 const cancel=()=>{drag?.end(false);drag=touch=null};
 el.addEventListener('touchstart',e=>{
  cancel();
  if(e.touches.length===1)touch=e.touches[0];
 },{passive:true});
 el.addEventListener('touchmove',e=>{
  if(!touch)return;
  const point=e.touches[0],dx=touch.clientX-point.clientX;
  if(Math.abs(point.clientY-touch.clientY)>Math.abs(dx)+8)return cancel();
  if(!drag&&Math.abs(dx)>8){
   direction=Math.sign(dx);
   const next=book.neighbour(direction);
   if(next)drag=liftPage(face,direction,faces.get(next)?.image||readyPapers.get(next.id)?.paper);
  }
  drag?.seek(Math.max(0,dx*direction)/face.clientWidth);
 },{passive:true});
 el.addEventListener('touchcancel',cancel,{passive:true});
 el.addEventListener('touchend',e=>{
  if(!touch||e.touches.length)return;
  const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
  if(Math.abs(dx)<=42||Math.abs(dx)<=Math.abs(dy)*1.35||drag&&direction!==Math.sign(dx))return cancel();
  if(e.cancelable)e.preventDefault();
  book.move(Math.sign(dx),drag);
  drag=touch=null;
 });
}

init();
if(window.finishLetterBoot)window.finishLetterBoot();
