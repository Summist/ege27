/** Shared route illustration. The cursor and active path correspond to actual progress. */
const points = [[8,34],[49,34],[75,12],[140,12]];
const lengths = points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
const totalLength = lengths.reduce((a,b)=>a+b,0);
export function routePosition(done,total){
  const ratio=Number.isFinite(done)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(1,done/total)):0;
  let length=ratio*totalLength;
  for(let i=0;i<lengths.length;i++){
    if(length<=lengths[i]||i===lengths.length-1){const t=Math.min(1,length/lengths[i]);return {ratio,x:points[i][0]+(points[i+1][0]-points[i][0])*t,y:points[i][1]+(points[i+1][1]-points[i][1])*t};}
    length-=lengths[i];
  }
  return {ratio:0,x:8,y:34};
}
export function routeSignalHtml(done,total){
  const {ratio,x,y}=routePosition(done,total);
  return `<svg class="route-signal" viewBox="0 0 148 48" fill="none" aria-hidden="true" focusable="false"><g stroke-linecap="round" stroke-linejoin="round"><path class="route-signal__rail" d="M8 26H49L75 4H140 M8 42H49L75 20H140"/><path class="route-signal__track" d="M8 34H49L75 12H140"/><path class="route-signal__active" pathLength="100" stroke-dasharray="${(ratio*100).toFixed(2)} 100" d="M8 34H49L75 12H140"/><circle class="route-signal__end" cx="140" cy="12" r="3.5"/><circle class="route-signal__cursor" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="5"/></g></svg>`;
}
export function updateRouteSignal(element,done,total){
  if(!element)return;
  element.innerHTML=routeSignalHtml(done,total);
  element.setAttribute('aria-valuemax',String(Math.max(1,total)));
  element.setAttribute('aria-valuenow',String(Math.max(0,Math.min(done,total))));
  element.setAttribute('aria-valuetext',`${done} из ${total}`);
}
export const keyIdeaIcon='<svg class="key-idea-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M3 17h6l6-10h6M3 21h8l6-10h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="7" r="3" fill="var(--paper)" stroke="currentColor" stroke-width="1.8"/></svg>';
