import * as T from './vendor/three.module.js';

// Surveyed in the same world coordinates as Forbidden City 4. The raised
// center of the Inner Golden Water Bridge is included in the eye-height profile.
const sections = [
  [[0,0,47.7],[0,0,44.75],[0,.06,44.4],[0,.135,43.87],[0,.14,43.52],
    [0,.08,43.05],[0,0,42.58],[0,0,37.1],[0,0,36.7],[0,.063,36.3],
    [0,.114,35.85],[0,.145,35.4],[0,.145,33.17],[0,0,32.68],[0,0,24.28]],
  [[0,0,32.45],[0,0,24.28]],
];
const labels=['午门内 → 金水桥 → 太和门 → 太和殿前','太和殿前广场步行段'];
export const palaceWalks=sections.map((section,i)=>{
  const points=section.map(([x,y,z])=>new T.Vector3(x,y,z));
  const distances=[0];
  for(let j=1;j<points.length;j++) distances.push(distances[j-1]+points[j].distanceTo(points[j-1]));
  return {label:labels[i],points,distances,length:distances.at(-1)};
});

export function positionOnWalk({points,distances,length},distance,target) {
  const ahead=Math.min(length,Math.max(0,distance));
  const end=distances.findIndex((stop,i)=>i>0 && stop>=ahead);
  return target.lerpVectors(points[end-1],points[end],
    (ahead-distances[end-1])/(distances[end]-distances[end-1]));
}
