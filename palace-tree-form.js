// Shared crown and trunk proportions used by both palace chapters.
export function placePalaceTree(random, scale, trunk, crown) {
  const v=(.66+random()*.75)*scale*.5;
  trunk(0,1.22*v,0,.29*v,2.44*v,.29*v);
  for(let j=0;j<4;j++){
    const a=j*2.43;
    crown(Math.sin(a)*.76*v,(2.3+random()*1.3)*v,Math.cos(a)*.72*v,
      (.82+random()*.7)*v,(1.07+random()*.7)*v,(.9+random()*.65)*v,random()*7);
  }
}
