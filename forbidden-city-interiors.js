import * as T from './vendor/three.module.js';

export const palaceInteriors={
  'taihe-hall':{label:'进太和殿',rooms:[
    {name:'朝会明间',eye:[0,1.67,10.6],look:[0,2.8,-6]},
    {name:'看宝座与藻井',eye:[2.4,1.66,1.4],look:[0,3.1,-6.2]},
  ]},
  yangxin:{label:'进养心殿',rooms:[
    {name:'前殿明间',eye:[0,1.65,4.7],look:[0,2,-3.2]},
    {name:'明间通西暖阁',eye:[-1.58,1.59,-.76],look:[-5.15,1.46,-.78]},
    {name:'西暖阁 · 勤政亲贤',eye:[-5.1,1.55,2.5],look:[-5.2,1.95,-2.7]},
  ]},
  junji:{label:'进军机处值房',rooms:[
    {name:'值房全景',eye:[0,1.61,3.6],look:[0,1.6,-2.2]},
    {name:'看值案与文书',eye:[1.3,1.54,1.55],look:[-1.42,.92,-.78]},
  ]},
};

export function createPalaceInterior(id) {
  const hall=id==='taihe-hall';
  const office=id==='junji';
  const scene=new T.Scene();
  scene.background=new T.Color('#32251e');
  const camera=new T.PerspectiveCamera(hall?64:67,1,.07,80);
  const material=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.72});
  const wood=material('#532820'), lacquer=material('#8d3028'), beam=material('#27534f');
  const gold=material('#c89a46',.25), brass=material('#94703c',.14);
  const wall=material('#b29468'), stone=material('#383333');
  const cushion=material('#ac3f28'), portrait=material('#805527');
  const windowMaterial=new T.MeshStandardMaterial({color:'#e9cd94',emissive:'#ba8442',emissiveIntensity:.52});
  function piece(geometry,mat,x,y,z) {
    const mesh=new T.Mesh(geometry,mat);
    mesh.position.set(x,y,z);
    scene.add(mesh);
    return mesh;
  }
  const box=(x,y,z,w,h,d,mat)=>piece(new T.BoxGeometry(w,h,d),mat,x,y,z);
  const cylinder=(x,y,z,r,h,mat,bottom=r)=>piece(new T.CylinderGeometry(r,bottom,h,20),mat,x,y,z);
  const width=hall?20:office?10:15, depth=hall?24:office?8.8:12, height=hall?8.6:office?3.35:4.45;
  const back=-depth/2, front=depth/2;
  const tile=hall?1.15:.78;
  const tiles=['#3d3835','#44403b','#403b36','#47403a'].map(color=>material(color));
  box(0,-.13,0,width,.22,depth,stone);
  for(let x=-width/2+tile/2;x<width/2;x+=tile)
    for(let z=back+tile/2;z<front;z+=tile)
      box(x,-.026,z,tile-.014,.055,tile-.014,tiles[Math.abs(Math.floor(x*19+z*7))%4]);
  box(0,height+.08,0,width,.18,depth,wood);
  const blue=material('#30505a');
  const carvedCeiling=material('#775232');
  const coffers=new T.Group();
  scene.add(coffers);
  for(let x=-width/2+.6;x<width/2-.32;x+=1.2){
    for(let z=back+.6;z<front-.32;z+=1.2){
      if(hall && Math.hypot(x,z+7)<2.16) continue;
      coffers.add(box(x,height-.045,z,1.15,.085,1.15,carvedCeiling));
      coffers.add(box(x,height-.10,z,.96,.045,.96,beam));
      coffers.add(box(x,height-.13,z,.72,.029,.72,blue));
      coffers.add(cylinder(x,height-.16,z,.12,.024,gold));
    }
  }
  box(0,height/2,back,width,height,.25,lacquer);
  box(0,height/2,front,width,height,.25,lacquer);
  for (const side of [-1,1]) {
    box(side*width/2,height/2,0,.22,height,depth,lacquer);
    for(let z=back+1.1;z<front-1;z+=2.14) {
      const x=side*(width/2-.15);
      box(x,height*.47,z,.11,height*.42,1.65,windowMaterial);
      for(let i=-4;i<=4;i++) box(x-side*.075,height*.47,z+i*.18,.06,height*.43,.026,wood);
      for(let i=-2;i<=2;i++) box(x-side*.078,height*.47+i*height*.072,z,.065,.035,1.68,wood);
    }
  }
  for(let z=back+2;z<front;z+=hall?4.4:3.1) {
    box(0,height-.4,z,width,.34,.45,beam);
    box(0,height-.57,z,width,.065,.46,gold);
    for(const x of (hall?[-7.7,-4.35,4.35,7.7]:office?[-4.45,4.45]:[-6.9,-2.85,2.85,6.9])) {
      if(!hall && Math.abs(x)>6 && z>0) continue;
      cylinder(x,(height-.7)/2,z,hall?.30:.17,height-.7,lacquer);
      cylinder(x,.15,z,hall?.40:.25,.30,stone);
      cylinder(x,height-.82,z,hall?.39:.23,.22,gold);
      for(let k=-1;k<=1;k++) box(x+k*.28,height-.64,z,.26,.18,.62,beam);
    }
  }
  function sign(text,x,y,z,width,height) {
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=160;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#211b14';ctx.fillRect(0,0,768,160);
    ctx.strokeStyle='#ae7b39';ctx.lineWidth=12;ctx.strokeRect(11,10,746,140);
    ctx.font='bold 87px "Kaiti SC", KaiTi, serif';
    ctx.fillStyle='#ecc36a';ctx.textAlign='center';ctx.textBaseline='middle';
    [...text].reverse().forEach((c,i)=>ctx.fillText(c,384+(i-(text.length-1)/2)*125,83));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    piece(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}),x,y,z);
  }
  function dais(x,z,scale,plaque) {
    const add=(dx,y,dz,w,h,d,m)=>box(x+dx*scale,y*scale,z+dz*scale,w*scale,h*scale,d*scale,m);
    for(let i=0;i<3;i++) add(0,.11+.14*i,.8-i*.34,4.2,.14,1.27,gold);
    add(0,.24,-.56,5.1,.44,2.72,wood);
    add(0,.48,-.56,5.13,.11,2.72,gold);
    for(let i=-2;i<=2;i++){
      const h=2.65-Math.abs(i)*.23;
      add(i*.71,.57+h/2,-1.52,.72,h,.14,gold);
      add(i*.71,.57+h/2,-1.431,.58,h-.22,.045,portrait);
      const medallion=piece(new T.TorusGeometry(.146*scale,.026*scale,10,32),gold,x+i*.71*scale,(h*.68+.57)*scale,z-1.38*scale);
      medallion.rotation.z=.2;
    }
    add(0,1.02,-.28,1.49,.40,.78,gold);
    add(0,1.24,-.26,1.32,.12,.67,cushion);
    add(0,1.56,-.65,1.4,.65,.15,gold);
    for(const side of [-1,1]) {
      add(side*.66,1.4,-.23,.14,.27,.66,gold);
      cylinder(x+side*2.4*scale,.77*scale,z-.43*scale,.19*scale,1.12*scale,brass,.27*scale);
      piece(new T.SphereGeometry(.25*scale,18,12),brass,x+side*2.4*scale,1.32*scale,z-.43*scale);
    }
    sign(plaque,x,hall?5.08:2.78,z-1.37*scale,hall?3.6:1.84,hall?.76:.42);
  }
  if (!office) dais(0,hall?-6.5:-3.43,hall?1.19:.71,hall?'建極綏猷':'中正仁和');
  if (hall) {
    const centerZ=-7;
    for(let i=0;i<5;i++) {
      const ring=piece(new T.TorusGeometry(2.1-i*.32,.075,12,8),i%2?beam:gold,0,height-.32-i*.11,centerZ);
      ring.rotation.x=-Math.PI/2;
    }
    piece(new T.SphereGeometry(.31,20,14),gold,0,height-1.02,centerZ);
    for (const x of [-2.9,2.9]) {
      cylinder(x,(height-.8)/2,-5.34,.30,height-.8,brass);
      cylinder(x,.19,-5.34,.43,.38,stone);
      const spiral=[];
      for(let i=0;i<=130;i++){
        const t=i/130,theta=t*8*Math.PI+Math.PI/2;
        spiral.push(new T.Vector3(x+Math.cos(theta)*.31,.52+t*6.8,-5.34+Math.sin(theta)*.31));
      }
      piece(new T.TubeGeometry(new T.CatmullRomCurve3(spiral),130,.043,6),gold,0,0,0);
      const side=Math.sign(x);
      cylinder(side*2.18,.53,-7.18,.28,.20,wood,.34);
      for(const dx of [-.15,.15]) cylinder(side*2.18+dx,.78,-7.18,.045,.39,brass);
      piece(new T.SphereGeometry(.28,20,14),brass,side*2.18,1.04,-7.18).scale.y=.6;
      cylinder(side*2.18,1.19,-7.18,.23,.086,gold,.27);
      cylinder(side*2.18,1.29,-7.18,.07,.13,brass,.1);
    }
  } else if (office) {
    const paper=material('#d7c196'), bindings=material('#43504a');
    for(const x of [-2.25,1.66]){
      box(x,.86,-.8,2.55,.16,.95,wood);
      for(const dx of [-1,1]) for(const dz of [-.32,.32])box(x+dx,.39,-.8+dz,.12,.78,.12,wood);
      box(x-.32,.965,-.71,.57,.05,.39,paper);
      box(x+.57,.969,-.9,.27,.057,.17,stone);
      box(x,.45,.39,.65,.13,.54,wood);
      for(const dx of [-.25,.25])box(x+dx,.22,.39,.07,.44,.39,wood);
    }
    for(const x of [-3.15,0,3.15]){
      box(x,1.49,back+.21,2.7,2.58,.36,wood);
      for(const y of [.52,1.04,1.56,2.08]){
        box(x,y,back+.48,2.71,.08,.67,wood);
        for(let i=-3;i<=3;i++){
          box(x+i*.32,y+.13,back+.51,.25,.17,.44,i%2===0?bindings:lacquer);
          box(x+i*.32,y+.14,back+.74,.135,.063,.018,paper);
        }
      }
    }
  } else {
    for(const z of [-4.55,-3.25,-1.95,.4,1.7,3,4.2]){
      box(-2.9,1.76,z,.10,3.52,1.24,wood);
      for(let y=.84;y<3.35;y+=.23) box(-2.84,y,z,.025,.075,1.21,beam);
    }
    dais(-5.2,-3.2,.64,'勤政親賢');
    box(-5.19,.78,-1.67,1.39,.12,.6,wood);
    for(const x of [-5.77,-4.61])box(x,.4,-1.67,.12,.72,.49,wood);
    box(-5.22,.855,-1.66,.42,.025,.26,wall);
    cylinder(-4.83,.91,-1.61,.075,.09,brass);
    box(-5.49,.876,-1.51,.34,.039,.19,beam);
    box(-4.80,.88,-1.79,.25,.04,.084,stone);
    box(-2.9,.075,-.78,.32,.15,1.15,wood);
  }
  scene.add(new T.HemisphereLight('#fff1d4','#685454',1.55));
  const key=new T.DirectionalLight('#ffdfad',2.35);
  key.position.set(-3,7,8);
  const fill=new T.PointLight('#f1c789',41,26,1.7);
  fill.position.set(-1.5,height*.54,hall?-4:-2);
  scene.add(key,fill);
  return {scene,camera};
}
