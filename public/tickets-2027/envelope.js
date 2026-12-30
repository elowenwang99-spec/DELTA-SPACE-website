'use strict';
// Shared paper, flap and seal for both the printed mailer and the live letter.
// The front pocket occludes the ticket while the flap pivots behind it.
function prepareEnvelope(host){
 const frame=(cls,content)=>'<svg class="'+cls+'" viewBox="0 0 1000 550" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
 const trim='<path fill="url(#air)" d="M14 6H986V32H14Z"/>';
 const mail=`
 <defs>
  <linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fff7df"/><stop offset="1" stop-color="#ffdfa7"/></linearGradient>
  <linearGradient id="inner" x2="0" y2="1"><stop stop-color="#bd6544"/><stop offset=".25" stop-color="#e99559"/><stop offset="1" stop-color="#ffcea1"/></linearGradient>
  <linearGradient id="left" x2=".85" y2=".7"><stop stop-color="#fff6dc"/><stop offset="1" stop-color="#f8cc94"/></linearGradient>
  <linearGradient id="right" x1="1" y1="0" x2="0" y2=".6"><stop stop-color="#fff4d6"/><stop offset="1" stop-color="#f5c084"/></linearGradient>
  <linearGradient id="pocket" x2=".1" y2="1"><stop stop-color="#ffdea5"/><stop offset=".53" stop-color="#fff0cc"/><stop offset="1" stop-color="#ffedc9"/></linearGradient>
  <pattern id="air" width="100" height="26" patternUnits="userSpaceOnUse" patternTransform="skewX(-29)">
   <path fill="#fff5d9" d="M0 0H100V26H0Z"/><path fill="#e65e50" d="M0 0H30V26H0Z"/><path fill="#354f99" d="M50 0H80V26H50Z"/>
  </pattern>
  <linearGradient id="wax" x2=".24" y2="1"><stop stop-color="#ff955d"/><stop offset=".46" stop-color="#ff6142"/><stop offset="1" stop-color="#be2936"/></linearGradient>
  <linearGradient id="face" x2="0" y2="1"><stop stop-color="#c12f2b"/><stop offset=".56" stop-color="#f05031"/><stop offset="1" stop-color="#ff7647"/></linearGradient>
  <linearGradient id="gold" x2=".2" y2="1"><stop stop-color="#fffdda"/><stop offset=".55" stop-color="#ffdf79"/><stop offset="1" stop-color="#ffb743"/></linearGradient>
  <path id="upperArc" d="M-64 0 A64 64 0 0 1 64 0"/>
  <path id="lowerArc" d="M-68 0 A68 68 0 0 0 68 0"/>
  <path id="waxshape" d="M-26 -93Q-5 -107 16 -98L49 -90Q79 -82 84 -62L98 -36Q105 -14 99 7L96 44Q84 65 65 72Q52 99 25 96L-8 103Q-35 106 -49 91L-81 74Q-99 64 -97 36L-105 9Q-109 -12 -96 -30L-86 -56Q-79 -79 -54 -82Z"/>
  <path id="spark" d="M-6 -50H6V-35H11V-21H18V-13H29V-8H43V-4H51V5H36V10H24V16H16V24H10V36H5V52H-5V37H-10V23H-16V15H-26V10H-38V5H-51V-5H-34V-10H-20V-16H-13V-25H-6Z"/>
 </defs>
 <rect y="3" width="1000" height="549" rx="21" fill="#7e493e"/>
 <rect width="1000" height="545" rx="18" fill="url(#inner)"/>`;
 const pocket=`
  <path d="M0 18L580 336 24 537Q0 537 0 510Z" fill="url(#left)"/>
  <path d="M1000 18L420 336 976 537Q1000 537 1000 510Z" fill="url(#right)"/>
  <path fill="#bc7646" opacity=".35" d="M5 508L492 234 994 508V526H5Z"/>
  <path fill="url(#pocket)" d="M0 514L463 250Q500 227 537 250L1000 514V522Q1000 541 982 541H18Q0 541 0 522Z"/>
  <path d="M6 511L463 251M994 511L537 251" fill="none" stroke="#fff7dd" stroke-width="5"/>
  <path d="M13 502H987V528H13Z" fill="url(#air)"/>
  <g fill="#304982" transform="translate(67 391)">
    <rect fill="none" stroke="#304982" stroke-width="4" width="226" height="68" rx="6"/>
    <path d="M12 29L84 10 61 58 45 40 80 13 37 37Z M42 41L52 51 41 57Z"/>
    <text x="99" y="29" font-size="22" font-weight="900" letter-spacing="2">AIR MAIL</text>
    <text x="99" y="54" font-size="17" font-weight="850" letter-spacing="2">PAR AVION</text>
  </g>
  <g transform="translate(845 364) rotate(-12)" fill="#35436f" stroke="#35436f" opacity=".84">
    <g fill="none" stroke-width="4">
     <circle r="100"/><circle r="92" stroke-width="2"/><path d="M-96 -21H96 M-96 21H96"/>
     <path d="M-218 -28Q-188 -54 -151 -33T-98 -31 M-218 -8Q-188 -34 -151 -13T-98 -11 M-218 12Q-188 -14 -151 7T-98 9 M-218 32Q-188 6 -151 27T-98 29"/>
    </g>
    <g text-anchor="middle" stroke="none" font-weight="950">
     <text font-size="20" letter-spacing="3"><textPath href="#upperArc" startOffset="50%">HANGZHOU</textPath></text>
     <text font-size="26" letter-spacing="1" y="9">2027.01.01</text>
     <text font-size="17" letter-spacing="2.3"><textPath href="#lowerArc" startOffset="50%">DELTA SPACE</textPath></text>
     <path d="M-6 -55H6L0 -41ZM-6 37H6L0 49Z"/>
    </g>
  </g>`;
 const flap=`
   <path fill="#955431" opacity=".32" d="M0 24V46L466 321Q504 342 534 318L1000 49V22Z"/>
   <path fill="#d59a64" d="M0 21Q0 4 20 4H980Q1000 4 1000 21V36L534 304Q500 325 466 304L0 36Z"/>
   <path fill="url(#paper)" d="M0 18Q0 0 20 0H980Q1000 0 1000 18V31L534 296Q500 317 466 296L0 31Z"/>
   <path stroke="#fffbde" stroke-width="6" fill="none" d="M7 31L468 292Q500 312 532 292L993 31"/>
   ${trim}
   <path d="M62 45L469 276Q500 295 531 276L938 45" fill="none" stroke="#d59b67" stroke-width="2.6" stroke-dasharray="10 8"/>
   <g fill="#985642" opacity=".78" transform="translate(500 110)">
     <path d="M-133 0H-48M48 0H133" stroke="#b88450" stroke-width="2"/>
     <path d="M-35 0L-28 -6 -21 0 -28 6ZM35 0L28 -6 21 0 28 6ZM0 -16L5 -5 16 0 5 5 0 16 -5 5 -16 0 -5 -5Z"/>
   </g>`;
 const seal=`
  <g transform="translate(500 288) rotate(-6)">
   <use href="#waxshape" y="14" fill="#904124" opacity=".24"/>
   <use href="#waxshape" y="7" fill="#9b3030"/>
   <use href="#waxshape" fill="url(#wax)" stroke="#c33f32" stroke-width="3"/>
   <circle cy="3" r="82" fill="#b82e28"/><circle cy="-2" r="81" fill="url(#wax)" stroke="#ffac65" stroke-width="3"/>
   <circle r="69" fill="url(#face)" stroke="#ad3025" stroke-width="4"/>
   <circle r="62" stroke="#ffab52" stroke-dasharray="3 9" stroke-width="3" fill="none"/>
   <use href="#spark" y="4" fill="#b23126"/><use href="#spark" fill="url(#gold)"/>
   <path d="M-78 -46Q-67 -68 -37 -78M67 48Q57 65 41 71" stroke="#ffcf8a" stroke-width="6" fill="none" stroke-linecap="round" opacity=".82"/>
  </g>`;
 host.innerHTML=frame('envBase',mail)+frame('envFlap',flap)+'<span class="insert"></span>'+frame('envPocket',pocket)+frame('envWax',seal);
}
prepareEnvelope(document.getElementById('letter'));
