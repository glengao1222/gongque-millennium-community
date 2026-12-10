import * as T from './vendor/three.module.js';

import { createPalaceWater } from './forbidden-city-water.js?v=0.22.21';

function surfacePattern(bricks) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  let seed=419;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  ctx.fillStyle=bricks?'#a4a5a3':'#a1a79a';
  ctx.fillRect(0,0,256,256);
  if (bricks) {
    for(let row=0;row<8;row++) {
      for(let col=-1;col<4;col++) {
        const shade=193+Math.floor(random()*17);
        ctx.fillStyle=`rgb(${shade},${shade},${shade+2})`;
        ctx.fillRect(col*64+1+(row%2)*32,row*32+1,62,30);
      }
    }
  }
  if (!bricks) {
    for (let i=0;i<1100;i++) {
      ctx.fillStyle=random()<.5?'#c7cf9e55':'#384d3155';
      const x=random()*256, y=random()*256;
      ctx.fillRect(x,y,.6+random()*1.1,1.5+random()*3);
    }
  }
  for(let i=0;i<3400;i++) {
    ctx.fillStyle=random()<.5?'#fff2':'#0002';
    ctx.fillRect(random()*256,random()*256,1+random()*4,1+random()*2);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=8;
  return texture;
}

export function createPalaceGround(scene,bounds,origin,scale,applySnow) {
  const [west,east,north,south]=bounds;
  const brick=surfacePattern(true);
  const grass=surfacePattern(false);
  const courtyard=new T.MeshStandardMaterial({color:0x9c9da3,map:brick,roughness:.97});
  const lawn=new T.MeshStandardMaterial({color:0x658744,map:grass,roughness:1});
  const surroundings=new T.MeshStandardMaterial({color:0x638e48,map:grass,roughness:1});
  const water=createPalaceWater();
  [courtyard,lawn,surroundings].forEach(material=>applySnow(material));
  const margin=28;
  const surface=(left,right,top,bottom,y,material,repeat) => {
    const geometry=new T.PlaneGeometry((right-left)*scale,(bottom-top)*scale);
    if (repeat) {
      const uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*(right-left)/repeat,uv.getY(i)*(bottom-top)/repeat);
    }
    const mesh=new T.Mesh(geometry,material);
    mesh.rotation.x=-Math.PI/2;
    mesh.receiveShadow=true;
    mesh.position.set(((left+right)/2-origin.x)*scale,y*scale,((top+bottom)/2-origin.z)*scale);
    scene.add(mesh);
  };
  // Level, concentric rectangles make the opposite banks read as parallel.
  surface(west-4500,east+4500,north-4500,south+4500,-4.3,surroundings,13);
  // Water below the older terrain reveals its original western shoreline.
  surface(west-1160,west-115,north-510,south-75,-4.02,water);
  surface(west-margin,east+margin,north-margin,south+margin,-3.4,water);
  surface(west,east,north,south,-3.2,courtyard,14);
  surface(329,390,-1187,-1102,.07,lawn,19);
  surface(414,474,-1187,-1102,.07,lawn,19);
  surface(381,421,north-margin-8,north,-.17,courtyard,14);
  const bridgeStone=new T.MeshStandardMaterial({color:0xb6ad9b,roughness:.94});
  applySnow(bridgeStone);
  surface(349,453,south-10,south+57,-.13,courtyard,14);
  const crossings=[
    {name:'午门桥',x:0,z:54.36,angle:0,width:5.25,length:7.12},
    {name:'西华门桥',x:-42.1,z:39.93,angle:-Math.PI/2,width:2.72,length:6.35},
    {name:'东华门桥',x:42.51,z:39.93,angle:Math.PI/2,width:2.72,length:6.35},
  ];
  for (const {name,x,z,angle,width,length} of crossings) {
    const bridge=new T.Group();
    bridge.name=name;
    bridge.position.set(x,-.07,z);
    bridge.rotation.y=angle;
    function piece(label,w,h,d,x,y,z,material) {
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
      mesh.name=label;
      mesh.position.set(x,y,z);
      mesh.castShadow=mesh.receiveShadow=true;
      bridge.add(mesh);
    }
    piece('连续桥面',width,.23,length,0,0,0,courtyard);
    const run=1.28, drop=.264;
    const apronGeometry=new T.BoxGeometry(width-.08,.13,Math.hypot(run,drop));
    const apron=new T.Mesh(apronGeometry,courtyard);
    apron.name='外岸接坡';
    apron.rotation.x=Math.atan2(drop,run);
    apron.position.set(0,.115-drop/2-.065,length/2+run/2-.04);
    apron.receiveShadow=true;
    bridge.add(apron);
    for (const side of [-1,1]) {
      const edge=side*(width/2-.09);
      piece('栏板',.13,.145,length-.42,edge,.22,0,bridgeStone);
      for(let z=-length/2+.32;z<length/2-.22;z+=.63) {
        piece('望柱',.17,.27,.16,edge,.236,z,bridgeStone);
      }
    }
    scene.add(bridge);
  }
  return {
    brick,
    set(season){
      lawn.color.setHex([0x74924e,0x52783c,0xb79a54,0xabb5a2][season]);
      surroundings.color.setHex([0x6f8157,0x627d50,0xb19a58,0x858d82][season]);
      courtyard.color.setHex([0xc0b9aa,0xbebbac,0xc4bbaa,0xd1d4d8][season]);
    }
  };
}

export function finishPlatformStone(material,brick) {
  material.color.setHex(0xbdbeb9);
  material.map=null;
  material.vertexColors=false;
  material.metalness=0;
  material.roughness=.96;
  material.onBeforeCompile=shader=>{
    shader.uniforms.platformBrick={value:brick};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 platformPosition;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 platformVertex=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          platformVertex=instanceMatrix*platformVertex;
        #endif
        platformPosition=(modelMatrix*platformVertex).xyz;
      `);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 platformPosition; uniform sampler2D platformBrick;')
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec3 platformNormal=abs(normalize(cross(dFdx(platformPosition),dFdy(platformPosition))));
        vec2 tileUV=platformNormal.y>.65?platformPosition.xz:
          vec2(platformNormal.x>platformNormal.z?platformPosition.z:platformPosition.x,platformPosition.y);
        diffuseColor.rgb*=mix(vec3(.93),texture2D(platformBrick,tileUV*.72).rgb,.33);
      `);
  };
  material.customProgramCacheKey=()=> 'forbidden-city-platform-stone';
}
