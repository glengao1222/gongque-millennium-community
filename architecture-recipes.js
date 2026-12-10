import * as THREE from './vendor/three.module.js';

function closedRoof(width,depth,rise){
  const rows=16, cols=36, hw=width/2,hd=depth/2;
  const hip=Math.min(hw*.5,hd*.80);
  const vertices=[],uv=[],indices=[];
  const elevation=(x,z)=>rise*Math.max(0,Math.min(1-Math.abs(z)/hd,(hw-Math.abs(x))/hip))**1.42+
    .46*(Math.abs(x)/hw)**9*(Math.abs(z)/hd)**6;
  for(const bottom of [false,true]){
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const x=(i/cols-.5)*width,z=(j/rows-.5)*depth;
      vertices.push(x,elevation(x,z)-(bottom?.17:0),z);
      uv.push(x/.40,z/.63);
    }
  }
  const stride=cols+1,offset=stride*(rows+1);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*stride+i,b=a+1,c=a+stride,d=c+1;
    indices.push(a,c,b,b,c,d, a+offset,b+offset,c+offset,b+offset,d+offset,c+offset);
  }
  const rim=[];
  for(let i=0;i<cols;i++)rim.push(i);
  for(let j=0;j<rows;j++)rim.push(j*stride+cols);
  for(let i=cols;i>0;i--)rim.push(rows*stride+i);
  for(let j=rows;j>0;j--)rim.push(j*stride);
  rim.forEach((a,i)=>{
    const b=rim[(i+1)%rim.length];
    indices.push(a,b,a+offset,b,b+offset,a+offset);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return {geometry,elevation,halfRidge:hw-hip};
}

function eaveSeat(width,depth,heightAt){
  const w=width/2,d=depth/2;
  const vertices=[],uv=[],indices=[];
  for(const [ax,az,bx,bz] of [[-w,-d,w,-d],[w,-d,w,d],[w,d,-w,d],[-w,d,-w,-d]]){
    const start=vertices.length/3;
    for(let i=0;i<=24;i++){
      const t=i/24,x=ax+(bx-ax)*t,z=az+(bz-az)*t;
      vertices.push(x,-.29,z,x,heightAt(x,z)-.145,z);
      uv.push(t*9,0,t*9,1);
      if(i){
        const a=start+(i-1)*2;
        indices.push(a,a+1,a+2,a+1,a+3,a+2);
      }
    }
  }
  const mesh=new THREE.BufferGeometry();
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  mesh.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

function terrace(engine,cx,cz,w,d,height,base=0,orderStart=0,orderSpan=.95){
  // Full stone courses and staggered facade blocks derive from one platform envelope.
  const courses=Math.ceil(height/.63),course=height/courses;
  const blocks=Math.ceil(w/2.4),block=w/blocks;
  for(let row=0;row<courses;row++){
    const y=base+course*(row+.5);
    const order=orderStart+orderSpan*(row/courses)*.82;
    engine.box([w-.22,course,d-.22],[cx,y,cz],'brick',0,order);
    for(const sign of [-1,1]){
      for(let col=0;col<blocks;col++){
        const x=cx-w/2+(col+.5)*block;
        engine.box([block-.027,course-.033,.20],[x,y,cz+sign*(d/2-.06)],'stone',0,order+.015+col*.001);
      }
      engine.box([.21,course-.03,d-.08],[cx+sign*(w/2-.06),y,cz],'stone',0,order+.017);
    }
  }
  engine.box([w+.28,.19,d+.28],[cx,base+height-.048,cz],'stone',0,orderStart+orderSpan*.89);
  for(let i=0;i<12;i++){
    const step=(i+1)*height/12;
    engine.box([Math.min(w*.43,11),step,.39],
      [cx,base+step/2,cz+d/2+(11-i)*.37],'stone',0,orderStart+orderSpan*(.91+i*.004));
  }
}

function hallLevel(engine,{x,z,y,width,depth,bays,depthBays,height,rise,open=false,upper=false,eave=1.4}){
  const front=depth/2,half=width/2,bay=width/bays;
  const phase=upper?.58:0;
  if(upper)engine.box([width+.18,.20,depth+.18],[x,y-.04,z],'beam',1,.78);
  for(let row=0;row<=depthBays;row++){
    const pz=z-depth/2+row*depth/depthBays;
    for(let col=0;col<=bays;col++){
      if(row!==0&&row!==depthBays&&col!==0&&col!==bays)continue;
      const px=x-half+col*bay;
      const timing=(row+col)*.007;
      const frameStage=upper?2:1;
      engine.column([.57,.18,.57],[px,y+.09,pz],'stone',frameStage,timing);
      engine.column([.41,height-.21,.41],[px,y+height/2+.08,pz],'wood',frameStage,timing+.12);
      for(let layer=0;layer<3;layer++){
        const elevation=y+height-.49+layer*.15;
        const size=.49+layer*.19;
        engine.box([size,.115,.25],[px,elevation,pz],'beam',3,phase*.48+layer*.12);
        engine.box([.24,.12,size],[px,elevation+.035,pz],'trim',3,phase*.48+layer*.12+.04);
      }
    }
  }
  if(open){
    for(const zOffset of [-4,0,4]){
      engine.box([width-.44,.23,.29],[x,y+height-.26,z+zOffset],'beam',1,.33);
      for(const xOffset of [-9.45,-5.2,5.2,9.45]){
        engine.column([.72,.25,.72],[x+xOffset,y+.19,z+zOffset],'stone',1,.055);
        engine.column([.47,3.05,.47],[x+xOffset,y+1.76,z+zOffset],'wood',1,.155);
      }
    }
  }
  for(const sign of [-1,1]){
    engine.box([width+.16,.25,.31],[x,y+height-.14,z+sign*front],'beam',2,phase+.18);
    engine.box([.31,.23,depth],[x+sign*half,y+height-.15,z],'beam',2,phase+.18);
    if(!open){
      for(let col=0;col<bays;col++){
        if(sign===1&&Math.abs(col-(bays-1)/2)<.5)continue;
        const px=x-half+(col+.5)*bay;
        engine.box([bay-.35,height*.71,.17],[px,y+height*.37,z+sign*(front-.12)],'wood',2,phase+col*.016);
        engine.box([(bay-.37)*.72,height*.33,.05],[px,y+height*.48,z+sign*(front-.015)],'paper',2,phase+col*.016+.03);
        for(let k=-2;k<=2;k++)engine.box([.041,height*.34,.04],[px+k*bay*.11,y+height*.48,z+sign*(front+.012)],'beam',2,phase+.1);
      }
      engine.box([.15,height*.72,depth-.23],[x+sign*(half-.12),y+height*.38,z],'wood',2,phase+.15);
    }
  }
  const roofWidth=width+2*eave,roofDepth=depth+2*eave;
  const roof=closedRoof(roofWidth,roofDepth,rise);
  for(const sign of [-1,1]){
    for(let col=0;col<=Math.ceil(width/.55);col++){
      const rx=(col/Math.ceil(width/.55)-.5)*width;
      engine.box([.105,.15,eave-.22],[x+rx,y+height-.25,z+sign*(front+eave*.49)],'beam',3,col*.009);
    }
    for(let col=0;col<=Math.ceil(depth/.55);col++){
      const rz=(col/Math.ceil(depth/.55)-.5)*depth;
      engine.box([eave-.22,.15,.105],[x+sign*(half+eave*.49),y+height-.25,z+rz],'beam',3,col*.012);
    }
  }
  engine.roofPart(eaveSeat(width-.29,depth-.29,roof.elevation),[x,y+height,z],'beam',upper?.56:.15);
  engine.roofPart(roof.geometry,[x,y+height,z],'tile',upper?.60:.19);
  engine.box([roof.halfRidge*2+.19,.22,.30],[x,y+height+rise+.039,z],'trim',4,upper?.92:.78);
  for(const sign of [-1,1]){
    engine.column([.33,.32,.28],[x+sign*roof.halfRidge,y+height+rise+.20,z],'trim',4,.96);
  }
}

export function buildHanyuan(engine,interior,wingAnchors){
  terrace(engine,0,0,41,22,3.4,0,0,.52);
  terrace(engine,0,-1,31,16,2,3.4,.54,.43);
  hallLevel(engine,{x:0,z:-1,y:5.4,width:26,depth:12,bays:11,depthBays:4,height:3.65,rise:2.4,open:true});
  for(const x of [-8.6,8.6])for(const z of [-4.4,2.4]){
    engine.column([.29,.92,.29],[x,9.43,z],'beam',1,.51);
  }
  for(const z of [-4.4,2.4]){
    engine.box([18.4,.25,.31],[0,9.75,z],'beam',1,.64);
  }
  hallLevel(engine,{x:0,z:-1,y:9.9,width:19.5,depth:9,bays:9,depthBays:4,height:2.5,rise:1.8,upper:true});
  for(const [x,z] of wingAnchors){
    const sign=Math.sign(x);
    terrace(engine,x,z,9.8,9.5,2.4);
    hallLevel(engine,{x,z,y:2.4,width:7.4,depth:6,bays:3,depthBays:2,height:3.5,rise:1.5});
    // Connect the front shoulders of the main platform to the mapped wing platforms.
    const fromX=sign*15.5, fromZ=7, toX=x-sign*2.5, toZ=z-2;
    const length=Math.hypot(toX-fromX,toZ-fromZ);
    const angle=-Math.atan2(toZ-fromZ,toX-fromX);
    const cx=(fromX+toX)/2, cz=(fromZ+toZ)/2;
    engine.box([length+.8,.46,2.6],[cx,2.11,cz],'stone',0,.94,angle);
    engine.box([length,.42,.16],[cx+Math.sin(angle)*1.1,2.48,cz+Math.cos(angle)*1.1],'trim',2,.28,angle);
  }
  if(interior)engine.attach(interior,2);
  return engine.finish();
}

export function buildResidence(engine,{width,depth,bays,court=false,eave=1.4,rise=1.55,upperHall=false}){
  terrace(engine,0,0,width+2.4,depth+2.8,.83);
  hallLevel(engine,{x:0,z:0,y:.83,width,depth,bays,depthBays:2,height:2.9,rise,eave});
  if(upperHall){
    const storeyWidth=width*.66,storeyDepth=depth*.65;
    engine.box([storeyWidth+.9,.38,storeyDepth+.84],[0,4.61,-.43],'beam',2,.48);
    engine.box([storeyWidth+.95,.105,storeyDepth+.9],[0,4.82,-.43],'trim',2,.54);
    hallLevel(engine,{x:0,z:-.43,y:4.87,width:storeyWidth,depth:storeyDepth,bays:5,depthBays:2,height:2.02,rise:1.46,eave:1.11,upper:true});
    for(const side of [-1,1]){
      const x=side*(width*.50+.72);
      hallLevel(engine,{x,z:4.48,y:.20,width:1.07,depth:7.8,bays:1,depthBays:5,height:1.31,rise:.49,eave:.34});
    }
  }
  if(court){
    for(const side of [-1,1]){
      engine.box([.24,1.35,7.8],[side*(width/2+1.1),.68,5.8],'brick',2,.35);
      engine.box([.58,.20,7.85],[side*(width/2+1.1),1.43,5.8],'tile',4,.52);
    }
    engine.box([width+2.4,.12,7.8],[0,.06,5.8],'stone',0,.14);
  }
  return engine.finish();
}
