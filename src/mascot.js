/** Бит: единая геометрия терминала, разные позы и эмоции.
 * Все иллюстрации — авторские SVG, без внешних изображений. */
const navy="#211F30",blue="#C3BFD7",mint="#D7F85E",white="#FCFBFF",yellow="#D7F85E";
const eyes={
 idle:'<path d="m93 83-10 11 10 11m46-22 10 11-10 11" fill="none" stroke="'+mint+'" stroke-width="6"/><path d="M108 112h16" stroke="'+white+'" stroke-width="4"/>',
 happy:'<path d="m83 97 10-10 10 10m26 0 10-10 10 10" fill="none" stroke="'+mint+'" stroke-width="6"/><path d="M108 110q8 11 16 0" fill="none" stroke="'+white+'" stroke-width="4"/>',
 search:'<path d="m93 83-10 11 10 11m37-15 13 0" fill="none" stroke="'+mint+'" stroke-width="6"/><circle cx="142" cy="94" r="3" fill="'+mint+'" stroke="none"/><path d="M108 112h13" stroke="'+white+'" stroke-width="4"/>',
 puzzled:'<path d="M86 89l12 9m36-9 12-6" fill="none" stroke="'+mint+'" stroke-width="6"/><path d="M108 114q8-6 16 0" fill="none" stroke="'+white+'" stroke-width="4"/>',
 curious:'<circle cx="92" cy="92" r="6" fill="'+mint+'"/><circle cx="140" cy="92" r="6" fill="'+mint+'"/><path d="M108 111q8 6 16 0" stroke="'+white+'" stroke-width="4" fill="none"/>',
 wink:'<path d="m83 97 10-10 10 10m31-5h15" fill="none" stroke="'+mint+'" stroke-width="6"/><path d="M104 110q12 13 24 0" stroke="'+white+'" stroke-width="4" fill="none"/>',
 focus:'<path d="m83 89 12 7m38 0 12-7" fill="none" stroke="'+mint+'" stroke-width="6"/><path d="M108 112h16" stroke="'+white+'" stroke-width="4"/>'
};
function head(face="idle"){
 return '<g class="bit-head"><rect x="52" y="46" width="128" height="103" rx="26" fill="'+blue+'" stroke="'+navy+'" stroke-width="5"/><rect x="66" y="60" width="100" height="69" rx="15" fill="'+navy+'" stroke="none"/><g class="bit-face" stroke-linecap="round" stroke-linejoin="round">'+(eyes[face]||eyes.idle)+'</g><path d="M119 46V30l22-10" fill="none" stroke="'+blue+'" stroke-width="6" stroke-linecap="round"/><circle cx="141" cy="20" r="9" fill="'+mint+'" stroke="'+navy+'" stroke-width="4"/><path d="M78 138h16" stroke="#646079" stroke-width="4" stroke-linecap="round"/></g>';
}
export function bitMarkHtml(face="idle"){
 return '<svg class="bit-mark" data-bit-face="'+(Object.hasOwn(eyes,face)?face:'idle')+'" viewBox="42 7 148 150" fill="none" aria-hidden="true" focusable="false">'+head(face)+'</svg>';
}
export function mascotHtml(pose="idle"){
 const poses=new Set(["idle","guide","search","report","lost","repair","happy","think","route"]);
 if(!poses.has(pose))pose="idle";
 const type={idle:"idle",guide:"happy",search:"search",report:"focus",lost:"puzzled",repair:"puzzled",happy:"happy",think:"focus",route:"idle"}[pose];
 let arms='<path d="M48 100c-12 0-22 8-24 22m162-24 20-14 3-14" fill="none" stroke="'+blue+'" stroke-width="9"/><path d="m207 68-8-7m8 7 11 2" stroke="'+mint+'" stroke-width="5" fill="none"/>';
 let extras="";
 if(pose==="search"){
  arms='<path d="M48 100q-22 8-25 22m157-20 21-1 13-16" fill="none" stroke="'+blue+'" stroke-width="9"/>';
  extras='<g class="bit-prop bit-magnifier" transform="translate(0 0)"><circle cx="223" cy="68" r="23" fill="'+blue+'" fill-opacity=".26" stroke="'+mint+'" stroke-width="6"/><path d="m207 86-17 19" stroke="'+mint+'" stroke-width="8"/><path d="M214 58q5-7 12-6" stroke="'+white+'" stroke-width="3"/><path d="M245 42l10-9m-4 20 13-2" stroke="'+yellow+'" stroke-width="4"/></g>';
 } else if(pose==="report"){
  arms='<path d="M50 104q-20 15-2 30l15-3m118-26 20 14-8 13" fill="none" stroke="'+blue+'" stroke-width="9"/>';
  extras='<g transform="rotate(8 198 125)"><rect x="164" y="96" width="65" height="88" rx="9" fill="'+white+'" stroke="'+navy+'" stroke-width="5"/><rect x="183" y="89" width="30" height="13" rx="5" fill="'+mint+'" stroke="'+navy+'" stroke-width="4"/><path d="M177 118h38m-38 15h38m-38 15h25" stroke="#A29EB8" stroke-width="4"/><path d="m182 165 7 7 15-15" stroke="#348D70" stroke-width="4" fill="none"/></g>';
 } else if(pose==="lost"){
  arms='<path d="M50 101 27 88 16 72m165 29 22-12 11 14" stroke="'+blue+'" stroke-width="9" fill="none"/>';
  extras='<g class="bit-prop"><path d="M14 181h36l12-12" stroke="'+mint+'" stroke-dasharray="6 7" stroke-width="4" fill="none"/><path d="M188 172l19 11 30 1" stroke="'+blue+'" stroke-dasharray="6 6" stroke-width="4" fill="none"/><path d="m103 172-10 12m34-15 8 15" stroke="'+yellow+'" stroke-width="3"/><circle cx="229" cy="45" r="20" fill="'+navy+'" stroke="'+yellow+'" stroke-width="3"/><path d="M222 38q3-10 12-6 8 4 1 11l-6 5m0 8v1" stroke="'+yellow+'" stroke-width="3.5" fill="none"/></g>';
 } else if(pose==="repair"){
  arms='<path d="M48 103 29 116m152-8 24-19" fill="none" stroke="'+blue+'" stroke-width="9"/>';
  extras='<g class="bit-prop"><path d="m203 91 12-14-3-10 7-8 7 11 11 2 6-10 5 5v13l-9 9-12-1-18 20" fill="'+yellow+'" stroke="'+navy+'" stroke-width="4"/><path d="m213 44 5-12m12 13 13-10" stroke="'+yellow+'" stroke-width="3"/></g>';
 } else if(pose==="happy"){
  arms='<path d="M48 99 24 72 26 55m155 46 23-25-3-17" stroke="'+blue+'" stroke-width="9" fill="none"/>';
  extras='<g class="bit-prop" stroke-width="5"><path d="m25 31 5 10 12 1m166-17 2 12 11 5m-21 118 18 2m-196 9 10-9" stroke="'+yellow+'"/><path d="m53 19 5 6m142-17 5 7m40 58 8-3" stroke="'+mint+'"/></g>';
 } else if(pose==="think"){
  arms='<path d="M48 104 30 119m151-13 13 14-20 10" stroke="'+blue+'" stroke-width="9" fill="none"/>';
  extras='<circle cx="221" cy="47" r="14" fill="'+yellow+'" stroke="'+navy+'" stroke-width="4"/><path d="M218 44l4 4 8-9" stroke="'+navy+'" stroke-width="3" fill="none"/>';
 } else if(pose==="route"||pose==="guide"){
  arms='<path d="M48 103 26 116m155-18 21-16 13-11" stroke="'+blue+'" stroke-width="9" fill="none"/>';
  extras='<g class="bit-prop"><path d="M183 162q18-20 31-4t28-4" fill="none" stroke="'+mint+'" stroke-width="3.5" stroke-dasharray="5 6"/><circle cx="182" cy="162" r="5" fill="'+mint+'"/><path d="M221 148v-27m0 1 25 9-25 8" fill="'+yellow+'" stroke="'+navy+'" stroke-width="3"/></g>';
 }
 return '<svg class="bit-mascot bit-mascot--'+pose+'" data-bit-pose="'+pose+'" data-bit-face="'+type+'" viewBox="0 0 272 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><ellipse class="bit-shadow" cx="118" cy="181" rx="92" ry="9" fill="'+navy+'" opacity=".22"/><g class="bit-body" stroke-linecap="round" stroke-linejoin="round"><path d="M75 143v20l-16 7m96-27v20l16 7" stroke="'+blue+'" stroke-width="9" fill="none"/>'+arms+head(type)+extras+'</g></svg>';
}

/** Swap only facial geometry; the body and its layout never jump. */
export function reactBit(svg,face){
 if(!svg||!Object.hasOwn(eyes,face)||svg.dataset.bitFace===face)return;
 const group=svg.querySelector(".bit-face");if(!group)return;
 const previous=Object.hasOwn(eyes,svg.dataset.bitFace)?svg.dataset.bitFace:"idle";
 svg.dataset.bitFace=face;
 const reduced=svg.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced){group.innerHTML=eyes[face];return;}
 group.innerHTML='<g class="bit-face-out">'+eyes[previous]+'</g><g class="bit-face-in">'+eyes[face]+'</g>';
 group.querySelector(".bit-face-out")?.addEventListener("animationend",event=>event.currentTarget.remove(),{once:true});
}
export function learningLoopHtml(){
 const path="M160 65C133 25 103 10 76 10 43 10 26 34 26 65s18 55 50 55c34 0 59-25 84-55s51-55 84-55c32 0 50 24 50 55s-17 55-50 55c-27 0-57-15-84-55Z";
 return '<svg class="learning-loop" viewBox="0 0 320 130" fill="none" aria-hidden="true" focusable="false"><path class="learning-loop__track" d="'+path+'"/><path class="learning-loop__signal" pathLength="100" d="'+path+'"/><circle class="learning-loop__node" cx="76" cy="10" r="3"/><circle class="learning-loop__node" cx="244" cy="120" r="3"/></svg>';
}
