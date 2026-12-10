import { placePalaceTree } from './palace-tree-form.js';
import { createPalaceModelLoader } from './palace-model-loader.js';
import {exteriorPathPoints} from './daming-walk-routes.js?v=0.22.0';
import {palaceTrees} from './daming-landscape.js?v=0.22.0';
import {createArchitecture,createImportedArchitecture,createArchitectureMaterials,palaceRoofStyle} from './architecture-engine.js?v=0.22.0';
import {buildHanyuan,buildResidence} from './architecture-recipes.js?v=0.22.0';
import {openArchitectureViewer} from './architecture-viewer.js?v=0.22.0';
import * as T from './vendor/three.module.js';
import {sites,siteRecords,namedFoundations,forecourtFoundations,worldLayers,worldGates,hanyuanWingAnchors,palaceDimensions,figureWorld,planSize,metresPerPixel,metresPerWorldUnit} from './palace-layout.js?v=0.22.0';
export function makeScene(root,pins){
 const s=new T.Scene(), cam=new T.OrthographicCamera(), walkCam=new T.PerspectiveCamera(54,1,.18,430), r=new T.WebGLRenderer({antialias:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.22;root.append(r.domElement);
 const fog=new T.FogExp2('#a6a77e',.00235);s.fog=fog;s.background=fog.color;
 const hemi=new T.HemisphereLight(0xffedd9,0x354843,1.8), sun=new T.DirectionalLight(0xffd797,3.1);
 s.add(hemi,sun,sun.target);sun.position.set(-76,100,51);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-104,right:104,top:104,bottom:-104,near:1,far:290});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.12;
 let seed=8191;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.92,...extra});
 const stone=mat(0xc2ac85), trim=mat(0xe4ceb0), brick=mat(0x793f2e), red=mat(palaceRoofStyle.column), timber=mat(palaceRoofStyle.timber), tile=mat(0x474943,{side:T.DoubleSide}), ridge=mat(0x726d52), courtyard=mat(0xb09973), dirt=mat(0x957f5c), foliage=[mat(0x847448),mat(0xb5783c),mat(0x576446),mat(0xa15333)], turf=mat(0x73794c), hill=mat(0x657756), water=mat(0x477f76,{metalness:.23,roughness:.32}), glow=mat(0x745336,{emissive:0xffa340,emissiveIntensity:0});
 // Snow accumulates on upward-facing surfaces. World-space noise keeps
 // exposed patches stable while the camera moves and across mesh instances.
 const snowAmount={value:0};
 function snowSurface(material,coverage,minimumSlope){
   material.onBeforeCompile=shader=>{
     shader.uniforms.snowAmount=snowAmount;
     shader.vertexShader='varying vec3 snowWorld;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec4 snowPosition=vec4(transformed,1.0);
       #ifdef USE_INSTANCING
         snowPosition=instanceMatrix*snowPosition;
       #endif
       snowWorld=(modelMatrix*snowPosition).xyz;
     `);
     shader.fragmentShader=`varying vec3 snowWorld;
       uniform float snowAmount;
       float snowHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
       float snowNoise(vec2 p){
         vec2 i=floor(p),u=fract(p);
         u=u*u*(3.0-2.0*u);
         return mix(mix(snowHash(i),snowHash(i+vec2(1,0)),u.x),
                    mix(snowHash(i+vec2(0,1)),snowHash(i+vec2(1,1)),u.x),u.y);
       }
     `+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       vec3 worldUpInView=mat3(viewMatrix)*vec3(0.0,1.0,0.0);
       float snowUp=dot(normal,worldUpInView);
       float snowPatch=.68*snowNoise(snowWorld.xz*.24)+.32*snowNoise(snowWorld.xz*1.75);
       float snowMask=smoothstep(${minimumSlope.toFixed(2)},${(minimumSlope+.28).toFixed(2)},snowUp)
                     *smoothstep(${(1-coverage-.16).toFixed(2)},${(1-coverage+.2).toFixed(2)},snowPatch);
       vec3 snowTint=mix(vec3(.65,.73,.81),vec3(.95,.97,1.0),snowNoise(snowWorld.xz*2.1));
       diffuseColor.rgb=mix(diffuseColor.rgb,snowTint,snowMask*snowAmount*.94);
     `);
   };
   material.customProgramCacheKey=()=>`snow:${coverage}:${minimumSlope}`;
 }
 snowSurface(tile,.85,.16);
 snowSurface(ridge,.72,.22);
 for(const material of [turf,hill])snowSurface(material,.86,.17);
 for(const material of [courtyard,dirt,stone,trim])snowSurface(material,.68,.37);
 for(const material of foliage)snowSurface(material,.64,.29);
 function grain(material,size,repeat,kind){
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');ctx.fillStyle='#dbdbdb';ctx.fillRect(0,0,size,size);
 for(let i=0;i<4200;i++){const n=125+Math.floor(rand()*130);ctx.fillStyle='rgba('+n+','+n+','+n+','+(.14+rand()*.34)+')';ctx.fillRect(rand()*size,rand()*size,1+rand()*4,1+rand()*3);}
 if(kind==='water')for(let i=0;i<90;i++){ctx.fillStyle=i%3?'#c3d5d2':'#eef6e7';ctx.globalAlpha=.14+rand()*.2;ctx.fillRect(rand()*size,rand()*size,4+rand()*24,.4+rand());}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeat,repeat);tex.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());material.map=tex;
 }
 grain(turf,128,29,'land');grain(courtyard,128,5,'land');grain(water,128,.25,'water');water.metalness=.02;
 const waterTime={value:0};
 water.onBeforeCompile=shader=>{
   shader.uniforms.waterTime=waterTime;
   shader.vertexShader='varying vec3 poolPosition;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec4 poolVertex=vec4(transformed,1.0);
     #ifdef USE_INSTANCING
       poolVertex=instanceMatrix*poolVertex;
     #endif
     poolPosition=(modelMatrix*poolVertex).xyz;
   `);
   shader.fragmentShader='varying vec3 poolPosition;\nuniform float waterTime;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     float crossing=sin(poolPosition.x*.73+poolPosition.z*2.2-waterTime*.63);
     float fine=sin(poolPosition.x*1.8-poolPosition.z*3.9+waterTime*.45);
     vec3 rippleNormal=mat3(viewMatrix)*vec3(.055*crossing,0.0,.036*fine);
     normal=normalize(normal+rippleNormal);
     float grazing=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.28,grazing*.52);
     diffuseColor.rgb*=.95+.036*crossing+.024*fine;
   `);
 };
 water.roughness=.38;
 const cube=new T.BoxGeometry(1,1,1), ico=new T.IcosahedronGeometry(1,1), cyl=new T.CylinderGeometry(.5,.5,1,8);
 const obj=(parent,g,m,x,y,z,sx=1,sy=1,sz=1,shadow=true)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=shadow;a.receiveShadow=true;parent.add(a);return a;};
 const box=(p,m,x,y,z,w,h,d,shadow)=>obj(p,cube,m,x,y,z,w,h,d,shadow);
 const group=(x,y,z,p=s)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 // Shared hipped roof with a solid eave edge and a timber underside.
 const roofTiles=mat(palaceRoofStyle.tile,{roughness:palaceRoofStyle.roughness}), soffit=mat(palaceRoofStyle.soffit,{side:T.DoubleSide}), fascia=mat(palaceRoofStyle.fascia,{side:T.DoubleSide});
 snowSurface(roofTiles,.85,.16);
 snowSurface(fascia,.43,.37);
 const tilePattern=document.createElement('canvas');
 tilePattern.width=64;
 tilePattern.height=64;
 const tileInk=tilePattern.getContext('2d');
 const glaze=tileInk.createLinearGradient(0,0,64,0);
 for(const [offset,color] of [[0,'#777d78'],[.12,'#e4e2d0'],[.30,'#c4c4b7'],[.53,'#92998f'],[.79,'#9ea49b'],[1,'#777d78']]){
   glaze.addColorStop(offset,color);
 }
 tileInk.fillStyle=glaze;
 tileInk.fillRect(0,0,64,64);
 tileInk.fillStyle='#dedfca55';
 tileInk.fillRect(0,1,64,3);
 tileInk.fillStyle='#34383055';
 tileInk.fillRect(0,60,64,4);
 const tileTexture=new T.CanvasTexture(tilePattern);
 tileTexture.colorSpace=T.SRGBColorSpace;
 tileTexture.wrapS=tileTexture.wrapT=T.RepeatWrapping;
 tileTexture.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
 roofTiles.map=tileTexture;

 function roof(parent,width,depth,height,rise,wall=null){
   const across=Math.max(28,Math.ceil(width*1.6));
   const along=28;
   const halfWidth=width/2;
   const halfDepth=depth/2;
   const hipLength=Math.min(halfWidth*.52,halfDepth*.85);
   const thickness=.18;
   const roofHeight=(x,z)=>{
     const end=Math.abs(x)/halfWidth;
     const front=Math.abs(z)/halfDepth;
     const slope=Math.min(1-front,(halfWidth-Math.abs(x))/hipLength);
     const corners=.75*Math.pow(end,9)*Math.pow(front,6);
     return height+rise*Math.pow(Math.max(0,slope),1.4)+corners;
   };

   function sheet(drop,material,reverse){
     const vertices=[],uv=[],indices=[];
     for(let row=0;row<=along;row++){
       const z=(row/along-.5)*depth;
       for(let col=0;col<=across;col++){
         const x=(col/across-.5)*width;
         vertices.push(x,roofHeight(x,z)-drop,z);
         uv.push(x/.45,z/.64);
       }
     }
     for(let row=0;row<along;row++)for(let col=0;col<across;col++){
       const k=row*(across+1)+col;
       const next=k+across+1;
       if(reverse)indices.push(k,k+1,next,k+1,next+1,next);
       else indices.push(k,next,k+1,k+1,next,next+1);
     }
     const geometry=new T.BufferGeometry();
     geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
     geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     geometry.setIndex(indices);
     geometry.computeVertexNormals();
     obj(parent,geometry,material,0,0,0,1,1,1,!reverse);
   }
   sheet(0,roofTiles,false);
   sheet(thickness,soffit,true);

   function edge(points,color,top,bottom){
     const vertices=[],indices=[];
     points.forEach(([x,z],i)=>{
       vertices.push(x,top(x,z),z,x,bottom(x,z),z);
       if(i>0){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
     });
     const geometry=new T.BufferGeometry();
     geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
     geometry.setIndex(indices);
     geometry.computeVertexNormals();
     obj(parent,geometry,color,0,0,0);
   }
   function perimeter(w,d){
     const points=[];
     for(const [ax,az,bx,bz] of [[-w,-d,w,-d],[w,-d,w,d],[w,d,-w,d],[-w,d,-w,-d]]){
       for(let i=0;i<24;i++)points.push([ax+(bx-ax)*i/24,az+(bz-az)*i/24]);
     }
     points.push(points[0]);
     return points;
   }
   edge(perimeter(halfWidth,halfDepth),fascia,roofHeight,(x,z)=>roofHeight(x,z)-thickness);
   if(wall){
     edge(perimeter(wall.width/2,wall.depth/2),soffit,
          (x,z)=>roofHeight(x,z)-thickness+.025,()=>height-.32);
   }

   const halfRidge=halfWidth-hipLength;
   const ridgeBeam=new T.CylinderGeometry(.15,.19,halfRidge*2+.25,8);
   obj(parent,ridgeBeam,ridge,0,height+rise+.06,0).rotation.z=Math.PI/2;
   for(const sign of [-1,1]){
     const tip=obj(parent,ico,ridge,sign*halfRidge,height+rise+.28,0,.23,.37,.18);
     tip.rotation.z=-sign*.5;
   }
 }
 // Detail pass for Hanyuan Hall. The smaller halls share the main roof.
 const bracketWood=mat(0x6a3d2c), bracketTrim=mat(0x986444), bracketInset=mat(0x4a665d);
 const plinthStone=mat(0x9e8b70), dressedStone=mat(0xc8b99d);
 snowSurface(dressedStone,.56,.33);
 const columnShoe=new T.LatheGeometry([
   new T.Vector2(.31,0),new T.Vector2(.31,.08),new T.Vector2(.27,.12),
   new T.Vector2(.27,.16),new T.Vector2(.23,.20)
 ],16);
 function bracket(parent,x,y,z,rotation=0){
   const unit=group(x,y,z,parent);
   unit.rotation.y=rotation;
   box(unit,bracketWood,0,-.56,0,.33,.19,.32);
   for(const [elevation,width,depth] of [[-.39,.71,.48],[-.24,.96,.67],[-.09,1.18,.86]]){
     box(unit,bracketWood,0,elevation,0,width,.115,.29);
     box(unit,bracketTrim,0,elevation,.15,.32,.116,depth);
     for(const sign of [-1,1]){
       box(unit,bracketInset,sign*(width/2-.10),elevation+.059,0,.20,.083,.35);
     }
   }
 }
 function detailStonePlatform(parent,width,depth,height){
   const top=height*.95;
   for(const sign of [-1,1]){
     box(parent,dressedStone,0,top-.15,sign*(depth/2+.14),width+.52,.17,.14);
     box(parent,dressedStone,sign*(width/2+.14),top-.15,0,.14,.17,depth+.52);
     box(parent,plinthStone,sign*(width/2+.025),.115,0,.15,.17,depth);
     box(parent,plinthStone,0,.115,sign*(depth/2+.025),width,.17,.15);
   }
   for(let i=1;i<14;i++){
     const x=(i/14-.5)*width;
     if(Math.abs(x)>5.6)box(parent,plinthStone,x,height*.47,depth/2+.012,.026,height*.67,.018,false);
   }
   for(const x of [-10,-6,6,10]){
     box(parent,dressedStone,x,height+.31,depth/2,.34,.54,.30);
     box(parent,trim,x,height+.61,depth/2,.43,.12,.37);
   }
 }
 const interiorLights=[];
 const lindeLights=[];
 const courtLights=new Map();
 function hall(p,w,d,levels=1,interior=false,frontBays=8){
 for(let l=0;l<levels;l++){const sc=1-l*.25,W=w*sc,D=d*sc,y=l*4.5,h=l?2.5:3.65;
 if((interior==="outer-court"||interior==="inner-court")&&l===0)fitCourt(p,W,D,h,interior==="inner-court");else if(interior==="linde"&&l===0)fitLinde(p,W,D,h);else if(interior==='side-hall'&&l===0){sealRoom(p,W,D,h,red,timber,2.6);addInteriorCraft(p,W,D,h,'feast');}else box(p,timber,0,y+h/2,0,W-.6,h,D-.6);box(p,trim,0,y-.04,0,W+.45,.2,D+.45);
 for(const z of [-D/2,D/2]){box(p,red,0,y+h-.22,z,W+.4,.45,.43);for(let i=0;i<=frontBays;i++){const x=(i/frontBays-.5)*W;obj(p,cyl,red,x,y+h/2,z,.44,h,.44);if(interior){obj(p,columnShoe,dressedStone,x,y,z);bracket(p,x,y+h,z,z<0?Math.PI:0);}else box(p,ridge,x,y+h-.4,z,.77,.32,.7);if(i<frontBays&&(!interior||l>0))box(p,glow,x+W/(2*frontBays),y+h*.47,z,.69,h*.49,.07);}}
 for(const x of [-W/2,W/2])for(let i=1;i<4;i++){
   const z=(i/4-.5)*D;
   obj(p,cyl,red,x,y+h/2,z,.42,h,.42);
   if(interior){
     obj(p,columnShoe,dressedStone,x,y,z);
     bracket(p,x,y+h,z,Math.sign(x)*Math.PI/2);
   }
 }
 // Visible from the forecourt: the beam line, painted bracket blocks and rafter ends.
 for(const z of [-1,1]){
   box(p,timber,0,y+h-.12,z*(D/2+.49),W+.55,.32,.24);
   for(let i=0;i<=36;i++){
     const x=(i/36-.5)*(W+.95);
     box(p,i%4===0?ridge:timber,x,y+h-.14,z*(D/2+.79),.10,.18,1.0);
   }
   for(let i=0;!interior&&i<=frontBays;i++){
     const x=(i/frontBays-.5)*W;
     box(p,red,x,y+h-.46,z*(D/2+.17),.73,.21,.73);
     box(p,ridge,x,y+h-.63,z*(D/2+.15),.48,.17,.52);
   }
 }
 roof(p,W+2.7,D+2.7,y+h,2.4*sc,{width:W-.55,depth:D-.55});}
 }
 // Two distinct interpretive settings for the central and inner audiences.
 const doorWood=mat(0x392521);
 const doorBronze=mat(0x86613b,{metalness:.18,roughness:.54});
 const doorPaper=mat(0xd8a461,{emissive:0xffad52,emissiveIntensity:.16});
 const doorCap=new T.CylinderGeometry(.16,.68,.30,4);
 const doorGlowTexture=(()=>{
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=64;
   const ctx=canvas.getContext('2d'), fade=ctx.createRadialGradient(32,32,0,32,32,32);
   fade.addColorStop(0,'rgba(255,227,172,1)');
   fade.addColorStop(.23,'rgba(255,169,66,.64)');
   fade.addColorStop(1,'rgba(255,130,24,0)');
   ctx.fillStyle=fade;
   ctx.fillRect(0,0,64,64);
   const map=new T.CanvasTexture(canvas);
   map.colorSpace=T.SRGBColorSpace;
   return map;
 })();
 const doorGlowMaterial=new T.MeshBasicMaterial({
   map:doorGlowTexture,transparent:true,opacity:.78,depthWrite:false,
   blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3
 });
 const doorGlowGeometry=new T.PlaneGeometry(1,1);
 const doorLampPairs=[];
 const doorLightRig=[-1,1].map(()=>{
   const lamp=new T.PointLight(0xffb566,0,9.5,2);
   s.add(lamp);
   return lamp;
 });
 const doorLightPosition=new T.Vector3();
 function doorLamps(parent,halfGap,y,z,{scale=1,rotation=0}={}){
   const entrance=group(0,y,z,parent);
   entrance.rotation.y=rotation;
   const bulbs=[],pools=[];
   for(const x of [-halfGap,halfGap]){
     const stand=group(x,0,0,entrance);
     stand.scale.setScalar(scale);
     obj(stand,cyl,stone,0,.12,0,.68,.24,.68,false);
     obj(stand,cyl,doorWood,0,.74,0,.24,1.24,.24,false);
     obj(stand,cyl,doorBronze,0,1.21,0,.34,.21,.34,false);
     box(stand,doorBronze,0,1.39,0,.70,.12,.70,false);
     box(stand,doorPaper,0,1.76,0,.63,.64,.63,false);
     for(const dx of [-.31,.31])for(const dz of [-.31,.31]){
       box(stand,doorWood,dx,1.76,dz,.065,.69,.065,false);
     }
     for(const h of [1.58,1.92]){
       box(stand,doorWood,0,h,0,.68,.038,.68,false);
     }
     obj(stand,doorCap,doorWood,0,2.17,0,1,1,1,false).rotation.y=Math.PI/4;
     obj(stand,cyl,doorBronze,0,2.35,0,.15,.15,.15,false);
     bulbs.push(group(0,1.76,0,stand));
     const pool=new T.Mesh(doorGlowGeometry,doorGlowMaterial);
     pool.position.set(0,.037,1.1);
     pool.rotation.x=-Math.PI/2;
     pool.scale.set(10,12.5,1);
     pool.visible=false;
     stand.add(pool);
     pools.push(pool);
   }
   doorLampPairs.push({entrance,bulbs,pools});
 }
 const overviewDoorLights=[];
 function updateDoorLighting(view,layer,overview){
   let nearest=null, distance=18*18;
   for(const pair of doorLampPairs)for(const pool of pair.pools)pool.visible=night&&phase>0;
   for(const lamp of overviewDoorLights)lamp.intensity=night&&phase>0&&overview?lamp.userData.strength:0;
   if(night&&phase>0&&!overview){
     for(const pair of doorLampPairs){
       if(!pair.entrance.layers.isEnabled(layer))continue;
       let visible=true;
       for(let node=pair.entrance;node;node=node.parent)visible&&=node.visible;
       if(!visible)continue;
       pair.entrance.getWorldPosition(doorLightPosition);
       const dx=view.x-doorLightPosition.x,dz=view.z-doorLightPosition.z;
       const candidate=dx*dx+dz*dz;
       if(candidate<distance){distance=candidate;nearest=pair;}
     }
   }
   doorLightRig.forEach((lamp,index)=>{
     lamp.layers.set(layer);
     lamp.intensity=nearest?52:0;
     if(nearest)nearest.bulbs[index].getWorldPosition(lamp.position);
   });
 }
 function addInteriorCraft(room,width,depth,height,style){
   const wood=mat(0x59362b), mineral=mat(0x536857), edge=mat(0xa18350);
   const ceramic=mat(style==='feast'?0x6a8165:0x8c9c89,{roughness:.49});
   const bronze=mat(0x8f7345,{roughness:.56,metalness:.25});
   const vase=new T.LatheGeometry([
     new T.Vector2(.09,0),new T.Vector2(.12,.05),new T.Vector2(.20,.22),
     new T.Vector2(.19,.31),new T.Vector2(.08,.45),new T.Vector2(.10,.47)
   ],12);
   for(const side of [-1,1]){
     const x=side*width*.37;
     for(const z of [-depth*.23,depth*.15]){
       box(room,wood,x,height-.49,z,.52,.17,.36);
       box(room,mineral,x,height-.37,z,.76,.13,.47);
       box(room,wood,x,height-.26,z,.92,.11,.58);
       box(room,edge,x,height-.18,z,.94,.04,.52);
     }
     const z=style==='feast'?.42:-depth*.17;
     box(room,wood,x,.20,z,.57,.33,.55);
     box(room,edge,x,.39,z,.63,.06,.60);
     obj(room,vase,ceramic,x,.42,z,1,1,1,false);
     if(style!=='feast'){
       obj(room,cyl,bronze,x,.48,z+.55,.23,.12,.23,false);
       obj(room,cyl,bronze,x,.31,z+.55,.08,.31,.08,false);
       obj(room,cyl,bronze,x,.14,z+.55,.24,.08,.24,false);
     }
   }
   // Low furnishings occupy the side bays, leaving the central passage clear.
   const matColor=mat(style==='inner'?0x566957:0x9b774d);
   const trays=mat(0x704032,{roughness:.48});
   for(const side of [-1,1]){
     for(const z of [depth*.25,depth*.06]){
       const x=side*width*.28;
       box(room,matColor,x,.017,z,1.23,.028,.89,false);
       box(room,wood,x,.25,z,1.03,.085,.46);
       for(const dx of [-.41,.41])box(room,wood,x+dx,.13,z,.10,.19,.33);
       box(room,trays,x-.12,.302,z,.39,.025,.26,false);
       for(const dx of [.07,.27])obj(room,cyl,ceramic,x+dx,.354,z,.15,.095,.15,false);
       box(room,mineral,x,.063,z+.58,.55,.09,.34,false);
     }
   }
   // Lattice screens frame the side bays and keep the walking axis open.
   const reed=mat(0xba956e), panel=mat(0xa58562,{roughness:.92});
   for(const side of [-1,1]){
     const x=side*width*.423, z=-depth*.28;
     box(room,wood,x,.82,z,.15,1.55,depth*.18);
     box(room,panel,x-side*.09,1.01,z,.026,.91,depth*.15,false);
     for(let bar=-3;bar<=3;bar++)box(room,reed,x-side*.111,1.01,z+bar*depth*.018,.032,.88,.032,false);
     for(const y of [.62,1.01,1.4])box(room,wood,x-side*.12,y,z,.037,.038,depth*.15,false);
     box(room,wood,x,.18,z,.23,.075,depth*.20);
   }
   const back=-depth*.39;
   box(room,mineral,0,height-.24,back,width*.78,.24,.16);
   for(let i=-4;i<=4;i++){
     const x=i*width*.083;
     box(room,edge,x,height-.24,back+.09,width*.045,.055,.028,false);
     box(room,edge,x,height-.24,back+.09,.04,.15,.028,false);
   }
 }
 function sealRoom(room,width,depth,height,wall,ceiling,doorWidth){
   const entry=depth/2-.21,side=width/2-.20,wallDepth=depth-.35;
   box(room,ceiling,0,height,0,width-.14,.15,depth-.16);
   for(const sign of [-1,1]){
     box(room,wall,sign*side,height/2,0,.13,height+.07,wallDepth);
     const span=(width-.40-doorWidth)*.5;
     box(room,wall,sign*(doorWidth+span)*.5,height/2,entry,span,height+.07,.12);
   }
   box(room,wall,0,height/2,-entry,width-.38,height+.07,.12);
   box(room,ceiling,0,height*.88,entry,doorWidth+.12,height*.30,.16);
 }
 function fitCourt(parent,width,depth,height,inner){
   const floor=mat(inner?0x89745e:0xa08a70);
   const paper=mat(0xcaa875,{emissive:0xc08d4e,emissiveIntensity:.15});
   const textile=mat(inner?0x45626a:0x744b3e);
   const frame=mat(inner?0x425557:0x724739);
   const columnSpacing=inner?3.25:4.9;
   box(parent,floor,0,.08,0,width-.25,.16,depth-.2);
   box(parent,timber,0,height-.07,0,width-.25,.13,depth-.2);
   box(parent,frame,0,1.68,-depth/2+.18,width-.36,3.3,.23);
   for(const z of [-depth*.22,depth*.22])box(parent,bracketWood,0,3.29,z,width-.42,.27,.37);
   for(const side of [-1,1]){
     box(parent,frame,side*(width/2-.19),1.68,0,.22,3.3,depth-.23);
     for(const z of [-depth*.22,depth*.22]){
       const x=side*columnSpacing;
       obj(parent,columnShoe,dressedStone,x,.15,z);
       obj(parent,cyl,red,x,1.76,z,.36,3.25,.36);
     }
     for(let bay=0;bay<3;bay++){
       const x=side*(2.15+bay*1.6);
       box(parent,paper,x,2.0,depth/2-.25,1.35,1.53,.10);
       for(let bar=-2;bar<=2;bar++)box(parent,timber,x+bar*.23,2,depth/2-.18,.04,1.54,.08,false);
       for(let bar=-2;bar<=2;bar++)box(parent,bracketTrim,x,2+bar*.26,depth/2-.17,1.38,.038,.08,false);
     }
   }
   box(parent,textile,0,.172,.25,inner?1.76:2.8,.022,depth*.77,false);
   box(parent,bracketWood,0,.38,-depth*.32,inner?4.2:6.6,.44,1.12);
   box(parent,bracketTrim,0,.63,-depth*.32,inner?4.05:6.43,.067,1.07);
   if(inner){
     for(let panel=-2;panel<=2;panel++){
       const x=panel*.81;
       box(parent,bracketTrim,x,1.77,-depth*.43,.81,1.86,.095);
       box(parent,textile,x,1.77,-depth*.43+.056,.68,1.68,.03);
       box(parent,paper,x,1.77,-depth*.43+.078,.29,.58,.015,false);
     }
     for(const x of [-2.35,2.35]){
       box(parent,bracketWood,x,.36,-.55,1.24,.18,.62);
       obj(parent,cyl,paper,x,.57,-.55,.28,.27,.28,false);
     }
   }else{
     for(const x of [-3.65,3.65])for(const z of [-1.5,.15,1.8]){
       box(parent,textile,x,.183,z,1.5,.026,.89,false);
       box(parent,bracketWood,x,.42,z,1.29,.17,.61);
       for(const leg of [-.5,.5])box(parent,timber,x+leg,.27,z,.11,.23,.53);
     }
   }
   if(!inner){
     const backdrop=mat(0x42625c), silk=mat(0xd2b87d);
     for(let i=-2;i<=2;i++){
       const x=i*.85,z=-depth*.407;
       box(parent,frame,x,1.35,z,.83,1.50,.11);
       box(parent,backdrop,x,1.35,z+.062,.72,1.35,.025,false);
       for(const y of [.88,1.82])box(parent,silk,x,y,z+.084,.61,.033,.021,false);
       box(parent,silk,x,1.35,z+.084,.042,.68,.021,false);
     }
     const jar=new T.LatheGeometry([new T.Vector2(.06,0),new T.Vector2(.14,.05),new T.Vector2(.17,.23),new T.Vector2(.08,.36),new T.Vector2(.1,.4)],12);
     for(const x of [-2.65,2.65])obj(parent,jar,silk,x,.21,-depth*.31,1,1,1,false);
   }
   sealRoom(parent,width,depth,height,frame,timber,2.0);
   addInteriorCraft(parent,width,depth,height,inner?'inner':'court');
   const light=new T.PointLight(inner?0xffdfbd:0xffe4c6,5.5,9,1.6);
   parent.add(light);
   light.position.set(0,1.85,.8);
   light.visible=false;
   courtLights.set(inner?18:17,light);
 }
 function fitLinde(parent,width,depth,height){
   const clay=mat(0x8e765c), lacquer=mat(0x653b30), cloth=mat(0x435e53);
   box(parent,clay,0,.09,0,width-.25,.18,depth-.2);
   box(parent,timber,0,height-.08,0,width-.25,.15,depth-.25);
   box(parent,lacquer,0,1.32,-depth/2+.15,width-.42,2.65,.23);
   for(let x=-8;x<=8;x+=2){
     box(parent,bracketTrim,x,1.47,-depth/2+.3,.085,2.4,.085);
     box(parent,bracketWood,x,height-.32,0,.12,.42,depth-.24);
   }
   for(const side of [-1,1]){
     const z=side*1.32;
     for(const x of [-6.7,-4.5,-2.3,2.3,4.5,6.7]){
       box(parent,cloth,x,.20,z,1.85,.038,.92);
       box(parent,lacquer,x,.43,z,1.48,.19,.61);
       for(const dx of [-.57,.57])box(parent,timber,x+dx,.25,z,.11,.28,.49);
       const plate=obj(parent,cyl,bracketTrim,x,.54,z,.37,.06,.37,false);
       plate.receiveShadow=false;
       obj(parent,cyl,trim,x+.28,.58,z-.05,.16,.13,.16,false);
     }
   }
   sealRoom(parent,width,depth,height,lacquer,timber,2.7);
   addInteriorCraft(parent,width,depth,height,'feast');
   const light=new T.PointLight(0xffddaf,6.5,8,1.6);
   parent.add(light);
   light.position.set(0,2.4,0);
   light.visible=false;
   lindeLights.push(light);
 }
 function fitInterior(p,w,d,h){
   const lacquer=mat(0x6f2c22), gold=mat(0xbe8a48), plaster=mat(0xb3a081), silk=mat(0xb68458), coolStone=mat(0x746555);
   const paper=mat(0xbd8851,{emissive:0xfab963,emissiveIntensity:.19});
   const hallFloor=mat(0x89735a);grain(hallFloor,128,8,'land');
   box(p,hallFloor,0,.074,0,w-.35,.16,d-.24);
   box(p,plaster,0,1.8,-d/2+.15,w-.32,3.6,.30);
   box(p,timber,0,3.63,0,w-.35,.13,d-.3);
   for(const sign of [-1,1]){
    box(p,plaster,sign*(w/2-.18),1.8,0,.28,3.6,d-.25);
    for(let i=0;i<4;i++){
     const x=sign*(2.4+i*2.83);
     box(p,lacquer,x,1.65,d/2-.23,2.45,3.3,.22);
     box(p,paper,x,2.14,d/2-.36,1.85,1.57,.07);
     for(let k=-3;k<=3;k++)box(p,timber,x+k*.27,2.14,d/2-.41,.044,1.6,.06);
     for(let k=-2;k<=2;k++)box(p,timber,x,2.14+k*.28,d/2-.42,1.86,.035,.065);
     const outer=d/2-.096;
     box(p,bracketWood,x,2.14,outer,2.0,1.58,.086);
     box(p,paper,x,2.14,outer+.052,1.72,1.38,.035);
     for(let k=-3;k<=3;k++)box(p,timber,x+k*.24,2.14,outer+.079,.038,1.40,.04,false);
     for(let k=-2;k<=2;k++)box(p,bracketTrim,x,2.14+k*.245,outer+.083,1.74,.043,.048,false);
     box(p,bracketTrim,x,.75,outer+.051,1.85,.09,.07,false);
     box(p,bracketTrim,x,1.16,outer+.051,1.85,.09,.07,false);
    }
   }
   for(let x=-11;x<=11;x++)box(p,timber,x,3.51,0,.085,.14,11.5);
   for(let z=-5;z<=5;z++)box(p,coolStone,0,.157,z,w-.55,.008,.022,false);
   for(let x=-12;x<=12;x++)box(p,coolStone,x,.157,0,.016,.008,d-.45,false);
   const runner=mat(0x753f31);grain(runner,128,3,'cloth');
   const lampShade=mat(0xb86d38,{emissive:0xef9f4d,emissiveIntensity:.48});
   const bronze=mat(0x776044,{metalness:.36,roughness:.5});
   const vessel=new T.LatheGeometry([[0,0],[.12,0],[.18,.08],[.23,.24],[.15,.36],[.17,.43],[.22,.47]].map(a=>new T.Vector2(...a)),18);
   const fret=mat(0x8c5936), indigo=mat(0x3e5d5b), jade=mat(0x89937a);
   for(const x of [-3.88,3.88]){
    box(p,lacquer,x,.36,-3.85,1.12,.13,.82);
    for(const dx of [-.45,.45])for(const dz of [-.30,.30])box(p,timber,x+dx,.23,-3.85+dz,.09,.25,.09);
    obj(p,vessel,bronze,x-.2,.42,-3.85);
    obj(p,vessel,jade,x+.23,.42,-3.75,.65,.74,.65);
   }
   for(const x of [-3.10,3.10])for(const z of [-1.7,2.25]){
    obj(p,cyl,bronze,x,.24,z,.39,.17,.39);
    obj(p,cyl,bronze,x,.78,z,.105,1.04,.105);
    box(p,bronze,x,1.23,z,.42,.10,.42);
    box(p,lampShade,x,1.43,z,.30,.33,.30);
    for(const dx of [-.16,.16])for(const dz of [-.16,.16])box(p,bronze,x+dx,1.43,z+dz,.035,.34,.035);
    const cap=obj(p,new T.ConeGeometry(.31,.17,4),bronze,x,1.66,z);cap.rotation.y=Math.PI/4;
   }
   for(const x of [-8,8]){
    box(p,lacquer,x,1.8,-5.62,2.6,2.73,.12);
    box(p,indigo,x,2.07,-5.54,2.36,1.72,.04);
    for(let k=0;k<3;k++){
     const xx=x+(k-1)*.75;
     box(p,fret,xx,2.07,-5.49,.052,1.72,.06);
    }
    for(const y of [1.35,1.8,2.25,2.7])box(p,fret,x,y,-5.49,2.36,.04,.06);
    box(p,plaster,x,.48,-4.92,2.1,.34,1.07);
   }
   box(p,runner,0,.163,.25,3.25,.02,9.8,false);
   for(const x of [-1.52,1.52])box(p,gold,x,.177,.25,.032,.012,9.6,false);
   box(p,coolStone,0,.31,-4.05,6.8,.36,2.5);
   box(p,stone,0,.22,-2.58,3.3,.24,.53);
   box(p,lacquer,0,.68,-4.06,2.0,.34,.82);
   for(const x of [-.84,.84])box(p,timber,x,.49,-4.06,.14,.48,.69);
   const painting=document.createElement('canvas');painting.width=180;painting.height=350;
   const ink=painting.getContext('2d');const wash=ink.createLinearGradient(0,0,0,350);wash.addColorStop(0,'#e2bc83');wash.addColorStop(1,'#887e5b');ink.fillStyle=wash;ink.fillRect(0,0,180,350);
   ink.fillStyle='#a44931';ink.beginPath();ink.arc(123,71,16,0,Math.PI*2);ink.fill();
   for(let layer=0;layer<3;layer++){
     ink.fillStyle=['#a19b75','#777c63','#4e645c'][layer];ink.beginPath();ink.moveTo(0,350);
     for(let x=0;x<=180;x+=6){const y=182+layer*38-Math.pow(Math.max(0,Math.sin(x*.023+layer*1.6)),2)*(86-layer*14)+Math.cos(x*.11+layer)*8;ink.lineTo(x,y);}
     ink.lineTo(180,350);ink.fill();
   }
   for(let k=0;k<900;k++){const x=(k*331%997)/997*180,y=(k*521%991)/991*350;ink.fillStyle=k%2?'#f6dfab21':'#4c3a2819';ink.fillRect(x,y,1.4,1);}
   const painted=new T.CanvasTexture(painting);painted.colorSpace=T.SRGBColorSpace;silk.map=painted;silk.color.set('#f4dbab');
   for(let i=-2;i<=2;i++){
    const x=i*1.08,z=-5.08+Math.abs(i)*.18;
    box(p,lacquer,x,1.57,z,1.07,2.2,.16);
    box(p,silk,x,1.6,z+.09,.84,1.83,.028);
    box(p,gold,x,.53,z+.12,.92,.065,.04);
    box(p,gold,x,2.61,z+.12,.92,.048,.04);

   }

   box(p,timber,0,3.42,d/2-.22,3.24,.52,.22);
   doorLamps(p,1.88,.16,d/2+.14);
   addInteriorCraft(p,w,d,h,'ceremonial');
   const warm=new T.PointLight(0xffd19b,6,9,1.6), fill=new T.PointLight(0xffecce,7,9,1.45);
   p.add(warm,fill);warm.visible=fill.visible=false;interiorLights.push(warm,fill);warm.position.set(0,2.7,-3.2);fill.position.set(0,2.74,3.8);

 }
 function platform(p,w,d,h){box(p,stone,0,h*.45,0,w,h*.9,d);box(p,trim,0,h*.95,0,w+.65,h*.13,d+.65);for(let i=0;i<16;i++)box(p,i%4===0?trim:stone,0,h*(i+1)/32,d/2+4-i*.25,Math.min(w*.42,11),h*(i+1)/16,.27);for(const z of [-d/2,d/2])for(let i=0;i<=16;i++){let x=(i/16-.5)*w;if(z>0&&Math.abs(x)<w*.22)continue;box(p,trim,x,h+.32,z,.18,.64,.18);}for(const z of [-d/2,d/2]){const w2=z>0?w*.28:w;for(const x of z>0?[-w*.36,w*.36]:[0])box(p,trim,x,h+.55,z,w2,.14,.14);}}
 box(s,turf,0,-1.1,-45,570,2,570,false);
 // Keep the decorative landforms outside the area covered by the archaeological plan.
 for(let i=0;i<30;i++){
   const a=i/30*Math.PI*2;
   obj(s,ico,hill,Math.sin(a)*(189+rand()*27),-5,Math.cos(a)*(209+rand()*29)-47,19+rand()*18,7+rand()*14,18+rand()*18,false);
 }
 const palaceWalls=group(0,0,0);
 const field=group(0,0,0,palaceWalls);
 function surface(points,material,y,parent=field){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
   const geometry=new T.ShapeGeometry(shape);geometry.rotateX(-Math.PI/2);
   return obj(parent,geometry,material,0,y,0,1,1,1,false);
 }
 function strip(parent,material,[x0,z0],[x1,z1],width,height,y){
   const length=Math.hypot(x1-x0,z1-z0);
   if(length<.001)return;
   const strip=box(parent,material,(x0+x1)/2,y,(z0+z1)/2,length,height,width,false);
   strip.rotation.y=-Math.atan2(z1-z0,x1-x0);
 }
 function bank(parent,points,material,bottom,top){
   const vertices=[];
   points.forEach(([x,z],i)=>{
     const [nx,nz]=points[(i+1)%points.length];
     vertices.push(x,bottom,z,nx,top,nz,nx,bottom,nz,x,bottom,z,x,top,z,nx,top,nz);
   });
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   mesh.computeVertexNormals();
   return obj(parent,mesh,material,0,0,0);
 }
 function waterRibbon(line,width,parent){
   const sides=[[],[]];
   const points=line.map(([x,z])=>new T.Vector2(x,z));
   points.forEach((p,i)=>{
     const incoming=p.clone().sub(points[Math.max(0,i-1)]).normalize();
     const outgoing=points[Math.min(points.length-1,i+1)].clone().sub(p).normalize();
     const direction=incoming.clone().add(outgoing).normalize();
     const normal=new T.Vector2(-direction.y,direction.x);
     const leg=i>0?incoming:outgoing;
     const radius=width*.5/Math.max(.55,direction.dot(leg));
     sides[0].push([p.x+normal.x*radius,p.y+normal.y*radius]);
     sides[1].push([p.x-normal.x*radius,p.y-normal.y*radius]);
   });
   surface(sides[0].concat(sides[1].reverse()),water,.077,parent);
 }
 // Fine, low-contrast lawn grain separate from the terrain outside the walls.
 const grassTile=document.createElement('canvas');grassTile.width=grassTile.height=128;
 const blades=grassTile.getContext('2d');
 blades.fillStyle='#d4d8c9';blades.fillRect(0,0,128,128);
 let grassSeed=18439;
 const grassRandom=()=>((grassSeed=Math.imul(grassSeed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<6200;i++){
   const x=grassRandom()*128,y=grassRandom()*128;
   blades.fillStyle=i%3?'#455b3616':'#f6fad82c';
   blades.fillRect(x,y,.4+grassRandom()*.75,.6+grassRandom()*2.2);
 }
 const grassMap=new T.CanvasTexture(grassTile);
 grassMap.colorSpace=T.SRGBColorSpace;
 grassMap.wrapS=grassMap.wrapT=T.RepeatWrapping;
 grassMap.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
 const groundInside=mat(0x779451,{map:grassMap});
 snowSurface(groundInside,.88,.19);
 const mixGrass=groundInside.onBeforeCompile;
 groundInside.onBeforeCompile=shader=>{
   mixGrass(shader);
   shader.vertexShader='varying vec2 palaceGrassPosition;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n palaceGrassPosition=position.xz;');
   shader.fragmentShader='varying vec2 palaceGrassPosition;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
     `#include <color_fragment>
      vec2 p=palaceGrassPosition;
      float patches=sin(p.x*.176+sin(p.y*.113))*sin(p.y*.127-p.x*.051);
      diffuseColor.rgb*=mix(vec3(.87,.91,.88),vec3(1.08,1.14,1.06),patches*.5+.5);`);
 };
 const lawn=surface(worldLayers.outline[0],groundInside,-.055);
 const lawnVertices=lawn.geometry.attributes.position;
 const lawnUV=lawn.geometry.attributes.uv;
 for(let vertex=0;vertex<lawnVertices.count;vertex++){
   lawnUV.setXY(vertex,lawnVertices.getX(vertex)/4.2,lawnVertices.getZ(vertex)/4.2);
 }
 // Footprints stay on the archaeological plan. Three-dimensional site lookup highlights only the selected outline.
 for(const line of worldLayers.roads)for(let i=1;i<line.length;i++){
   strip(field,dirt,line[i-1],line[i],1.4,.017,.012);
 }
 const visitorStone=mat(0xab986f);
 snowSurface(visitorStone,.68,.34);
 for(const line of worldLayers.visitorPaths)for(let i=1;i<line.length;i++){
   strip(field,visitorStone,line[i-1],line[i],.95,.022,.028);
 }
 for(const line of worldLayers.channels)waterRibbon(line,.64,field);
 const wallCaps=mat(0x50453c);
 const gateGaps=worldGates.map(([x,z],index)=>[x,z,index===0?4.6:index<8?2.75:1.22]);
 const hanyuanScale=.37;
 const [westJunction,eastJunction]=[[745,691],[855,691]].map(figureWorld);
 function wallGap([x,z]){
   const atHanyuan=Math.abs(z-westJunction[1])<.55&&x>westJunction[0]&&x<eastJunction[0];
   const [courtX,courtZ]=sites[3].filter((_,i)=>i!==1);
   const atXuanzheng=Math.abs(z-courtZ)<.8&&Math.abs(x-courtX)<3.7;
   return atHanyuan||atXuanzheng||gateGaps.some(([gx,gz,r])=>Math.hypot(x-gx,z-gz)<r);
 }
 for(const [lines,broken] of [[worldLayers.walls,false],[worldLayers.brokenWalls,true]])for(const line of lines){
   for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i];
     const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
     const point=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
     let start=0;
     for(let j=0;j<=count;j++){
       const gap=j<count&&(wallGap(point((j+.5)/count))||(broken&&j%3===2));
       if(gap||j===count){
         if(j>start){
           if(broken)strip(palaceWalls,wallCaps,point(start/count),point(j/count),.70,.16,.08);
           else{
             strip(palaceWalls,brick,point(start/count),point(j/count),1.08,1.36,.68);
             strip(palaceWalls,wallCaps,point(start/count),point(j/count),1.18,.13,1.42);
           }
         }
         start=j+1;
       }
     }
   }
 }
 const hanyuanWallReturns=group(0,0,0,palaceWalls);
 const returnBrick=brick.clone(),returnCaps=wallCaps.clone();
 for(const [a,b] of [[745,763],[837,855]]){
   const start=figureWorld([a,691]),end=figureWorld([b,691]);
   strip(hanyuanWallReturns,returnBrick,start,end,1.08,1.36,.68);
   strip(hanyuanWallReturns,returnCaps,start,end,1.18,.13,1.42);
 }
 const westGate=group(sites[8][0],0,sites[8][2],palaceWalls);
 westGate.rotation.y=-Math.PI/2;
 box(westGate,stone,0,.20,0,14.3,.40,8);
 for(const x of [-4.6,4.6]){
   box(westGate,brick,x,1.74,0,3.55,3.48,5.15);
   box(westGate,trim,x,.48,2.57,3.6,.26,.36);
 }
 box(westGate,brick,0,3.67,0,13.6,.85,5.5);
 hall(group(0,4.10,0,westGate),11.5,4.6);
 box(westGate,courtyard,0,.04,6.1,6,.09,13.8);
 for(let z=1;z<12;z+=1.2)box(westGate,trim,0,.095,z,5.8,.025,.04,false);
 const eastGate=group(sites[12][0],0,sites[12][2],palaceWalls);
 // Long axis follows the slant of the traced east wall.
 eastGate.rotation.y=Math.PI-Math.atan2(583-246,1012-926);
 eastGate.scale.setScalar(.38);
 const sideGateStone=mat(0xb49f80);
 snowSurface(sideGateStone,.7,.35);
 box(eastGate,sideGateStone,0,.115,0,13.6,.23,7.6);
 for(const x of [-4.5,4.5]){
   box(eastGate,brick,x,1.85,0,4.1,3.7,5.5);
   for(const z of [-2.78,2.78])box(eastGate,trim,x,.3,z,4.12,.26,.10);
 }
 box(eastGate,brick,0,3.86,0,13.7,.65,5.8);
 hall(group(0,4.24,0,eastGate),11.9,5);
 for(const z of [-5.1,5.1])box(eastGate,courtyard,0,.024,z,4.7,.065,6.4);
 for(let i=-6;i<=6;i++)box(eastGate,sideGateStone,0,.037,i*1.35,4.58,.022,.046,false);
 eastGate.updateWorldMatrix(true,false);
 const eastGatePoint=(x,y,z)=>eastGate.localToWorld(new T.Vector3(x,y,z));
 const southSideGates=[13,14].map((site,index)=>{
   const [x,,z]=sites[site];
   const entrance=group(x,0,z,palaceWalls);
   const width=index===0?14.3:13.8;
   entrance.scale.setScalar(.37);
   box(entrance,sideGateStone,0,.10,0,width,.20,8.0);
   for(const side of [-1,1]){
     const px=side*4.72;
     box(entrance,brick,px,1.75,0,4.8,3.5,5.5);
     box(entrance,trim,px,.41,2.78,4.81,.23,.08);
     box(entrance,trim,px,.41,-2.78,4.81,.23,.08);
   }
   box(entrance,brick,0,3.68,0,width,.60,5.8);
   hall(group(0,3.98,0,entrance),width-.92,4.7);
   for(const side of [-1,1])box(entrance,courtyard,0,.026,side*5.8,4.8,.07,6.5);
   return entrance;
 });
 const [northwestX,,northwestZ]=sites[15];
 const northwestGate=group(northwestX,0,northwestZ,palaceWalls);
 northwestGate.rotation.y=-Math.atan2(740-247,605-598);
 northwestGate.scale.setScalar(.37);
 box(northwestGate,sideGateStone,0,.11,0,14.6,.22,7.4);
 for(const side of [-1,1]){
   const x=side*4.75;
   box(northwestGate,brick,x,1.72,0,4.6,3.44,5.28);
   box(northwestGate,trim,x,.37,2.66,4.64,.23,.12);
 }
 box(northwestGate,brick,0,3.67,0,14.4,.65,5.6);
 hall(group(0,4.02,0,northwestGate),13,4.7);
 for(const side of [-1,1])box(northwestGate,courtyard,0,.025,side*5,4.8,.06,6.1);
 const northGate=group(sites[6][0],0,sites[6][2],palaceWalls);
 for(const x of [-5.5,5.5])box(northGate,brick,x,2.18,0,4.5,4.36,4.6);
 box(northGate,brick,0,4.45,0,15.8,1.05,5.3);
 hall(group(0,4.98,0,northGate),13,4.6);
 const outerGate=group(sites[7][0],0,sites[7][2],palaceWalls);
 for(const x of [-4.7,4.7])box(outerGate,brick,x,1.78,0,3.6,3.56,4.8);
 box(outerGate,brick,0,3.69,0,13.25,.73,5.0);
 hall(group(0,4.06,0,outerGate),10.5,4.0);
 const gate=group(sites[0][0],0,sites[0][2]);box(gate,stone,0,.19,0,26,.4,12);for(let i=0;i<=5;i++)box(gate,brick,(i-2.5)*4.4,2.25,0,2.12,4.5,7);box(gate,brick,0,4.48,0,26,1.25,8.1);hall(group(0,5.2,0,gate),25,8);
 for(let i=0;i<5;i++){const x=(i-2)*4.4;
   box(gate,stone,x,.435,0,2.2,.11,9.7);
   box(gate,timber,x,4.05,0,2.5,.26,7.25);
 }
 const gateStone=mat(0x9c8a74), stud=mat(0xaf7b43,{metalness:.36});
 for(const x of [-11,-6.6,-2.2,2.2,6.6,11]){
   for(let i=0;i<12;i++){const y=.55+i*.28;box(gate,timber,x,y,3.516,2.04,.025,.032);}
   box(gate,gateStone,x,.5,3.44,2.18,.32,.26);
   box(gate,gateStone,x,3.79,3.50,2.16,.16,.23);
 }
 for(let i=-2;i<=2;i++){
   const x=i*4.4;
   for(const dir of [-1,1]){
    box(gate,red,x+dir*.97,2.22,3.42,.15,3.48,.31);
    const leaf=group(x+dir*.96,.52,3.24,gate);leaf.rotation.y=dir*.29;
    box(leaf,timber,-dir*.16,1.59,.08,.45,3.17,.12);
    for(let row=0;row<6;row++)obj(leaf,ico,stud,-dir*.16,.45+row*.47,.155,.075,.075,.045);
   }
   for(let k=0;k<8;k++)box(gate,gateStone,x,.501,4.8-k*1.31,2.11,.016,.028,false);
 }
 const architectureKit=createArchitectureMaterials(r,snowSurface);
 const assembly=createArchitecture(architectureKit.materials);
 const hanyuanInterior=new T.Group();
 hanyuanInterior.position.set(0,5.4,-1);
 fitInterior(hanyuanInterior,26,12,3.65);
 batch(hanyuanInterior);
 const great=buildHanyuan(assembly,hanyuanInterior,
   hanyuanWingAnchors.map(([x,z])=>[(x-sites[1][0])/hanyuanScale,(z-sites[1][2])/hanyuanScale]));
 great.position.set(sites[1][0],0,sites[1][2]);
 great.scale.setScalar(hanyuanScale);
 s.add(great);
 // Register the two assets to one grid using the shared central platform mesh
 // LDD01_dizhuan01_ry. Both assets have the same platform width and depth.
 const exteriorLayer=2;
 const layoutOrigin=new T.Vector3(-900,311.2,1020.85);
 const hallToLayout=new T.Vector3(-1122.15,310.2,1137.9);
 // Verified positions in the supplied city model. Other route coordinates
 // continue to belong to the archaeology-based scene.
 const fromLayout=(x,y,z)=>new T.Vector3(x,y,z).sub(layoutOrigin).divideScalar(metresPerWorldUnit);
 // Exterior anchors use the same fixed grid as the source mesh. Residential
 // names are interpretive identifications of modeled courtyards.
 const exteriorAnchors=new Map([
   [0,[-901,345,1654]],[1,[-900,355,1021]],[2,[-842,324,64]],
   [3,[-892,337,849]],[4,[-892,333,579]],[5,[-1415,340,146]],
   [6,[-1026,332,-702]],[8,[-1537,333,452]],
   [13,[-1338,331,1659]],[14,[-507,331,1659]],
   [9,[-776,335,379]],[10,[-650,335,328]],[11,[-512,331,109]]
 ].map(([site,point])=>[site,fromLayout(...point)]));
 let wholeExterior=null,hanyuanExterior=null;
 let exteriorLoad='loading',hanyuanPlatformSize=null,hanyuanExteriorSize=null;
 const hanyuanDisplayScale=1;
 hemi.layers.enable(exteriorLayer);
 sun.layers.enable(exteriorLayer);

 function showHanyuan(){
   const nearInterior=walkIndex>=3&&walkIndex<=5;
   if(!assemblyViewer)great.visible=phase>0&&(!hanyuanExterior||nearInterior||walkIndex>=0);
   hanyuanWallReturns.visible=true;
   sun.shadow.needsUpdate=true;
 }
 const exteriorTile=new T.MeshLambertMaterial({color:0x4c5554,side:T.DoubleSide});
 snowSurface(exteriorTile,.82,.18);
 const roofName=/wa0[0-9]|jianmowa|zhengji|wujiao|yuanfei|xunling|tutaoshou|cac_minzhai(?:11|12|13)/i;
 const nonRoofSurface=/dimian|dizhuan|tudi|shui|shicai|taiji|louti|shilan|zhuzi/i;
 const mixedRoofFinish=new WeakSet();
 let exteriorCasters=0,solidRoofParts=0,mixedRoofParts=0,exteriorTreeCount=0;
 function flattenMixedRoof(material){
   if(mixedRoofFinish.has(material))return;
   mixedRoofFinish.add(material);
   material.onBeforeCompile=shader=>{
     shader.uniforms.flatRoofColor={value:exteriorTile.color};
     shader.vertexShader='varying float palaceRoofHeight;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       palaceRoofHeight=(modelMatrix*vec4(transformed,1.0)).y;
     `);
     shader.fragmentShader='varying float palaceRoofHeight; uniform vec3 flatRoofColor;\n'+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       float up=dot(nonPerturbedNormal,mat3(viewMatrix)*vec3(0.0,1.0,0.0));
       // Roof slopes share source materials with walls on some small houses.
       // Keep the wall and column maps on their vertical faces.
       if(palaceRoofHeight>.25 && up>.27 && up<.993){
         diffuseColor.rgb=flatRoofColor;
         normal=nonPerturbedNormal;
         roughnessFactor=.96;
         metalnessFactor=0.0;
       }
     `);
   };
   material.customProgramCacheKey=()=> 'flat-mixed-palace-roof';
 }

 // Reserve the traced footprints in the source scene so its generic walls
 // cannot run through a reconstructed hall or its entrance.
 const reservedCourts=namedFoundations.map(site=>{
   const xs=site.outline.map(p=>p[0]),zs=site.outline.map(p=>p[1]);
   return new T.Vector4(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
 });
 const showReservedCourts={value:1};
 const reservedMaterials=new WeakSet();
 function clearReservedCourts(material){
   if(reservedMaterials.has(material))return;
   reservedMaterials.add(material);
   const prior=material.onBeforeCompile.bind(material);
   const key=material.customProgramCacheKey();
   material.customProgramCacheKey=()=>key+'-reserved-courts';
   material.onBeforeCompile=(shader,renderer)=>{
     prior(shader,renderer);
     shader.uniforms.reservedCourts={value:reservedCourts};
     shader.uniforms.showReservedCourts=showReservedCourts;
     shader.vertexShader='varying vec3 courtWorldPoint;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       courtWorldPoint=(modelMatrix*vec4(transformed,1.0)).xyz;
     `);
     shader.fragmentShader='varying vec3 courtWorldPoint; uniform vec4 reservedCourts[3]; uniform float showReservedCourts;\n'+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       if(showReservedCourts>.5 && courtWorldPoint.y>.08){
         for(int i=0;i<3;i++){
           vec4 bounds=reservedCourts[i];
           if(all(greaterThan(courtWorldPoint.xz,bounds.xy)) && all(lessThan(courtWorldPoint.xz,bounds.zw)))discard;
         }
       }
     `);
   };
 }
 const reservedDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 clearReservedCourts(reservedDepth);
 const exteriorCourtTile=exteriorTile.clone();
 exteriorCourtTile.onBeforeCompile=exteriorTile.onBeforeCompile;
 exteriorCourtTile.customProgramCacheKey=exteriorTile.customProgramCacheKey;
 function registerExterior(model,offset,reserveCourts=false){
   model.scale.setScalar(1/metresPerWorldUnit);
   model.position.copy(offset).sub(layoutOrigin).divideScalar(metresPerWorldUnit);
   model.traverse(part=>{
     part.layers.set(exteriorLayer);
     if(!part.isMesh)return;
     const ground=/^(DMG_dimian|tddb_|23 - Default)/i.test(part.name);
     part.castShadow=!ground&&!part.material.transparent;
     part.receiveShadow=true;
     if(part.castShadow)exteriorCasters++;
     if(roofName.test(part.name)){
       part.material=reserveCourts?exteriorCourtTile:exteriorTile;
       solidRoofParts++;
     }else if(!ground&&!nonRoofSurface.test(part.name)&&part.material.isMeshStandardMaterial&&!part.material.transparent){
       flattenMixedRoof(part.material);
       mixedRoofParts++;
     }
     if(reserveCourts&&!ground&&!part.material.transparent){
       clearReservedCourts(part.material);part.customDepthMaterial=reservedDepth;
     }
   });
   s.add(model);
 }
 const exteriorLamps=new T.Group();
 let addedLanterns=0,addedExteriorTrees=0,newGroveTrees=0,exteriorDoorPairs=0,annotatedDoorPairs=0,annotatedPathLamps=0;
 exteriorLamps.layers.set(exteriorLayer);
 exteriorLamps.visible=false;
 s.add(exteriorLamps);
 function exteriorWalkways(){
   return [...exteriorPathPoints].filter(([key])=>key!=='10:51').map(([key,steps])=>{
     const [start,end]=key.split(':').map(index=>exteriorStops.get(Number(index))[0]);
     return [start,...steps.map(point=>fromLayout(...point)),end];
   });
 }
 function lightExterior(layout){
   const map=doorGlowTexture;
   const lampMaterial=new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
   const poolMaterial=new T.MeshBasicMaterial({map,transparent:true,opacity:.60,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2});
   const poolGeometry=new T.PlaneGeometry(1,1);
   const lanternGlass=new T.MeshBasicMaterial({color:0xffbd69,toneMapped:false});
   const lanternFrame=mat(0x39281f);
   const entries=[[-901,1668,23],[-900,1094,57],[-892,914,38],[-891,652,24],[-892,494,29],[-1109,475,31],[-1415,189,24],[-512,139,19],[-650,382,19],[-776,402,18],[-1282,-421,17],[-832,101,16],[-1060,560,16],[-1026,-685,24],[-1028,-735,19]];
   const paths=[
     // Paired lights line the main approach and the front of the Hanyuan wings.
     [-900,13,[1646,1616,1586,1556]],
     [-900,98,[1102,1124]],
     // Courtyard approaches and side corridors on the exterior model grid.
     [-892,27,[878,842,801,764]],
     [-1060,16,[887,851,755,725,632,597]],
     [-735,16,[889,852,776,743]],
     [-1109,24,[448,418,363,331]],
     [-650,17,[416,355,310]],
     [-1415,24,[218,253,290]],
     [-900,14,[1504,1455,1394,1330,1267,1213]],
     [-1148,10,[217]],[-1295,10,[224]],[-1330,10,[106,-338]],
   ];
   const rows=paths.flatMap(([x,span,zs])=>zs.map(z=>[x,z,span]));
   const stations=[...entries,...rows].flatMap(([x,z,span])=>[-1,1].map(side=>fromLayout(x+side*span*.52,311.45,z)));
   const additions=[];
   const corridors=[
     [-900,1640,-900,1158,30,9],[-1108,900,-1108,515,19,11],
     [-690,900,-690,520,19,11],[-1255,525,-1255,280,12,9],
     [-1230,224,-904,224,12,8],[-1330,192,-1330,-496,21,8],
     [-1290,-552,-1070,-552,12,8]
   ];
   for(const [x1,z1,x2,z2,count,offset] of corridors){
     const dx=x2-x1,dz=z2-z1,length=Math.hypot(dx,dz);
     for(let i=0;i<count;i++){
       const t=(i+.5)/count, side=i%2?1:-1;
       additions.push(fromLayout(x1+dx*t-dz/length*offset*side,311.45,z1+dz*t+dx/length*offset*side));
     }
   }
   for(const [x,z,width] of [[-900,1063,43],[-892,874,29],[-892,605,22],[-1415,178,22],[-776,398,13],[-650,355,14],[-512,132,13],[-1537,452,13],[-1338,1666,13],[-507,1666,13],[-1026,-695,15],[-1028,-767,13]]){
     for(const side of [-1,1])additions.push(fromLayout(x+side*width*.5,311.45,z));
   }
   // Stagger low fixtures along both margins of the ceremonial court.
   for(let i=0;i<51;i++)additions.push(fromLayout(i%2?-999:-801,311.45,1147+i*8));
   const districts=[
     [-1370,1605,-1120,1605],[-696,1605,-457,1605],
     [-1215,1425,-1215,1190],[-592,1425,-592,1190],
     [-1180,845,-1180,555],[-570,866,-570,570],
     [-1090,468,-885,468],[-707,463,-532,463],
     [-1272,-549,-1062,-549],[-1000,-576,-772,-576]
   ];
   for(const [x1,z1,x2,z2] of districts){
     const dx=x2-x1,dz=z2-z1,length=Math.hypot(dx,dz);
     for(let row=0;row<10;row++){
       const t=(row+.5)/10;
       for(const side of [-1,1]){
         additions.push(fromLayout(x1+dx*t-side*dz/length*7,311.45,z1+dz*t+side*dx/length*7));
       }
     }
   }
   // Small fixtures lead through the west strip, the inner yards and the north garden.
   const annotatedRows=[
     [-1600,282,-1600,-116,15],[-1416.5,681,-1416.5,552,12],
     [-1109,477,-1109,434,5],[-892.5,451,-892.5,389,9],
     [-1311,-362,-1258,-362,4],[-1060,-478,-995,-478,4],
     [-410,987,-393,878,6],[-1140,-130,-932,-117,7],
     [-834,-182,-590,-212,8],[-210,1197,-25,1225,7],[-57,884,65,871,6]
   ];
   for(const [x1,z1,x2,z2,count] of annotatedRows){
     const dx=x2-x1,dz=z2-z1,length=Math.hypot(dx,dz);
     for(let i=0;i<count;i++){
       const t=(i+.5)/count, side=i%2?5:-5;
       additions.push(fromLayout(x1+dx*t-dz/length*side,311.45,z1+dz*t+dx/length*side));
       annotatedPathLamps++;
     }
   }
   layout.updateMatrixWorld(true);
   const terrainMeshes=[];
   layout.traverse(part=>{
     if(part.isMesh&&/^(DMG_dimian|tddb_dj)/i.test(part.name))terrainMeshes.push(part);
   });
   const lampGroundRay=new T.Raycaster(), downward=new T.Vector3(0,-1,0);
   lampGroundRay.layers.set(exteriorLayer);
   const lampWalkways=exteriorWalkways();
   const walkwayCoordinates=lampWalkways.map(path=>path.map(point=>[point.x,point.z]));
   function groundLamp(position){
     lampGroundRay.set(new T.Vector3(position.x,2.4,position.z),downward);
     const land=lampGroundRay.intersectObjects(terrainMeshes,false)[0];
     if(!land||land.point.y<-.21||land.face.normal.y<.64)return false;
     position.y=land.point.y+.004;
     return true;
   }
   const clearance=.19;
   for(const position of [...stations,...additions]){
     for(const path of lampWalkways){
       for(let i=1;i<path.length;i++){
         const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
         if(length<.001)continue;
         const t=T.MathUtils.clamp(((position.x-a.x)*dx+(position.z-a.z)*dz)/(length*length),0,1);
         const x=a.x+dx*t,z=a.z+dz*t;
         if(Math.hypot(position.x-x,position.z-z)>=clearance)continue;
         const side=Math.sign((position.x-x)*dz-(position.z-z)*dx)||1;
         position.x=x+side*dz/length*clearance;
         position.z=z-side*dx/length*clearance;
       }
     }
     if(groundLamp(position))continue;
     const candidate=position.clone();
     for(let attempt=0;attempt<40;attempt++){
       const angle=attempt*2.399963, radius=.34+Math.floor(attempt/5)*.28;
       candidate.x=position.x+Math.cos(angle)*radius;
       candidate.z=position.z+Math.sin(angle)*radius;
       if(walkwayCoordinates.some(path=>nearLine(path,candidate.x,candidate.z,clearance)))continue;
       if(!groundLamp(candidate))continue;
       position.copy(candidate);
       break;
     }
   }
   addedLanterns=additions.length-annotatedPathLamps;
   const glows=new T.Group();
   exteriorLamps.add(glows);
   const pools=new T.InstancedMesh(poolGeometry,poolMaterial,stations.length+additions.length);
   const poolTransform=new T.Object3D();
   poolTransform.rotation.x=-Math.PI/2;
   poolTransform.scale.setScalar(1.15);
   glows.add(pools);
   [...stations,...additions].forEach((position,index)=>{
       poolTransform.position.copy(position);
       poolTransform.position.y+=.026;
       poolTransform.updateMatrix();
       pools.setMatrixAt(index,poolTransform.matrix);
       const lantern=new T.Sprite(lampMaterial);
       lantern.position.copy(position);
       lantern.position.y+=.24;
       lantern.scale.setScalar(.46);
       const stand=group(position.x,position.y,position.z,exteriorLamps);
       box(stand,lanternFrame,0,.10,0,.05,.20,.05,false);
       box(stand,lanternGlass,0,.24,0,.12,.15,.12,false);
       for(const y of [.16,.32])box(stand,lanternFrame,0,y,0,.17,.038,.17,false);
       glows.add(lantern);
   });
   // Door lights sit at the entrance or stair foot, separately from the road fixtures.
   const doorways=[
     [-901,1668,10,0,.38],[-900,1122,22,0,.49],
     [-892,890,14,0,.43],[-891,630,11,0,.39],[-1415,188,13,0,.43],
     [-776,405,9,0,.33],[-650,351,9,0,.33],[-512,133,8,0,.33],
     [-1026,-681,9,0,.35],[-1028,-751,8,0,.34],
     [-1557,452,8,Math.PI/2,.33],[-1338,1676,8,0,.33],[-507,1676,8,0,.33]
   ];
   const annotatedDoorways=[
     // Match the two lamp feet to the middle bay and its threshold elevation.
     [-1109,431,8,.33],[-1109,485,6,.29],
     [-892.5,439,10,.36,314.5],[-892.5,382,8,.31,321.6],[-892.5,315,7,.30,316],
     [-1285, -381,8,.36,324.3],[-1026,-507,8,.35],
     [-403,982,7,.33],[-394,915,6,.30],
     [-1416.5,700,6,.29],[-1416.5,608,7,.35],[-1416.5,554,6,.29],
     [-1590,251,6,.29],[-1587,134,6,.29],[-1585,30,6,.29],[-1578,-58,6,.29]
   ];
   for(const [x,z,gap,rotation,scale] of doorways){
     const position=fromLayout(x,311.45,z);
     groundLamp(position);
     const entry=group(position.x,position.y,position.z,exteriorLamps);
     doorLamps(entry,gap/metresPerWorldUnit,0,0,{rotation,scale});
     addOverviewDoorLight(position,rotation);
     exteriorDoorPairs++;
   }
   for(const [index,[x,z,gap,scale,thresholdY]] of annotatedDoorways.entries()){
     const position=fromLayout(x,thresholdY??311.45,z);
     if(thresholdY===undefined)groundLamp(position);
     const entry=group(position.x,position.y,position.z,exteriorLamps);
     doorLamps(entry,gap/metresPerWorldUnit,0,0,{scale});
     if(index<12)addOverviewDoorLight(position,0,21);
     annotatedDoorPairs++;
   }
   exteriorLamps.userData.glows=glows;
   exteriorLamps.userData.count=stations.length+additions.length;
   glows.visible=night;
   batch(exteriorLamps);
   exteriorLamps.traverse(part=>part.layers.set(exteriorLayer));
   exteriorLamps.visible=true;
 }
 function addOverviewDoorLight(position,rotation=0,strength=36){
   const lamp=new T.PointLight(0xffb367,0,8.5,2);
   lamp.position.copy(position).add(new T.Vector3(Math.sin(rotation)*.40,.88,Math.cos(rotation)*.40));
   lamp.layers.set(exteriorLayer);
   lamp.userData.strength=strength;
   overviewDoorLights.push(lamp);
   s.add(lamp);
 }
 const constructionButton=document.querySelector('#build-open');
 const exteriorStatus=document.querySelector('#exterior-status');
 const mapShell=root.closest('#map');
 function terrainFinish(model){
   model.traverse(part=>{
     if(!part.isMesh||!part.name.startsWith('DMG_dimian')&&!part.name.startsWith('tddb_'))return;
     const material=part.material;
     const outside=part.name.startsWith('tddb_');
     snowSurface(material,.7,.35);
     const snow=material.onBeforeCompile;
     material.onBeforeCompile=shader=>{
       snow(shader);
       shader.uniforms.grassTint={value:turf.color};
       shader.uniforms.plazaBounds={value:new T.Vector4(fromLayout(-1070,311,1050).x,fromLayout(-730,311,1050).x,fromLayout(-900,311,1050).z,fromLayout(-900,311,1470).z)};
       shader.fragmentShader='uniform vec3 grassTint; uniform vec4 plazaBounds;\n'+shader.fragmentShader;
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         float terrainLight=dot(diffuseColor.rgb,vec3(0.30,0.59,0.11));
         float grassGrain=snowNoise(snowWorld.xz*4.2);
         float turfPatches=snowNoise(snowWorld.xz*.19);
         vec3 grass=grassTint*(0.63+terrainLight*.85+grassGrain*.06+turfPatches*.14);
         diffuseColor.rgb=mix(diffuseColor.rgb,grass,${outside?'0.90':'0.76'});
         vec4 bounds=plazaBounds;
         float edge=min(min(snowWorld.x-bounds.x,bounds.y-snowWorld.x),min(snowWorld.z-bounds.z,bounds.w-snowWorld.z));
         vec3 packedEarth=vec3(.38,.29,.20)*(.93+grassGrain*.14+turfPatches*.10);
         diffuseColor.rgb=mix(diffuseColor.rgb,packedEarth,smoothstep(-.06,.14,edge));
       `);
     };
     material.customProgramCacheKey=()=> 'palace-grass-snow-'+outside;
   });
 }
 function plantExterior(layout){
   const grove=group(0,0,0);
   palaceTrees.forEach(([x,y,z],i)=>{
     const worldX=(x-layoutOrigin.x)/metresPerWorldUnit,worldZ=(z-layoutOrigin.z)/metresPerWorldUnit;
     if(namedFoundations.some(site=>contains(site.outline,worldX,worldZ)||nearLine(site.outline,worldX,worldZ,1.4,true)))return;
     const base=group(0,(y-layoutOrigin.y)/metresPerWorldUnit,0,grove);
     const angle=i*2.399963;
     for(let copy=0;copy<3;copy++){
       const spread=copy===0?0:.29+copy*.055;
       const direction=angle+copy*Math.PI;
       tree(worldX+Math.cos(direction)*spread,worldZ+Math.sin(direction)*spread,i+copy,base,.58+((i+copy)%5)*.085);
       exteriorTreeCount++;
     }
   });
   layout.updateMatrixWorld(true);
   const dryLand=[];
   layout.traverse(part=>{
     if(part.isMesh&&/^DMG_dimian/.test(part.name))dryLand.push(part);
   });
   const probe=new T.Raycaster(), down=new T.Vector3(0,-1,0);
   probe.layers.set(exteriorLayer);
   const paths=exteriorWalkways().map(path=>path.map(point=>[point.x,point.z]));
   const occupied=[];
   for(let attempt=0;addedExteriorTrees<300&&attempt<palaceTrees.length*20;attempt++){
     const index=attempt%palaceTrees.length,ring=Math.floor(attempt/palaceTrees.length);
     const [gridX,,gridZ]=palaceTrees[index];
     const origin=fromLayout(gridX,311.4,gridZ);
     const angle=attempt*2.399963, spread=.67+ring*.12;
     const x=origin.x+Math.cos(angle)*spread,z=origin.z+Math.sin(angle)*spread;
     const modelX=x*metresPerWorldUnit+layoutOrigin.x,modelZ=z*metresPerWorldUnit+layoutOrigin.z;
     if(modelX>-1073&&modelX<-727&&modelZ>1047&&modelZ<1473)continue;
     if(paths.some(path=>nearLine(path,x,z,.58))||namedFoundations.some(site=>contains(site.outline,x,z)||nearLine(site.outline,x,z,1.3,true)))continue;
     if(occupied.some(([tx,tz])=>Math.hypot(tx-x,tz-z)<.50))continue;
     probe.set(new T.Vector3(x,.5,z),down);
     const ground=probe.intersectObjects(dryLand,false)[0];
     if(!ground||ground.point.y<-.08||ground.point.y>.16)continue;
     const base=group(x,ground.point.y,z,grove);
     tree(0,0,index+ring,base,.65+(index%6)*.07);
     occupied.push([x,z]);
     exteriorTreeCount++;
     addedExteriorTrees++;
   }
   const newSectors=[
     {count:60,area:[[-185,1120],[84,1070],[57,1390],[-116,1450]]},
     {count:46,area:[[-103,700],[57,708],[97,1000],[-160,1053]]},
     {count:32,area:[[-165,1395],[52,1375],[3,1605],[-170,1580]]},
     {count:54,area:[[-1225,-225],[-949,-246],[-932,-72],[-1225,-44]]},
     {count:55,area:[[-942,-430],[-684,-410],[-664,-190],[-905,-155]]},
     {count:53,area:[[-650,-442],[-446,-396],[-404,-127],[-646,-118]]}
   ];
   const structures=[];
   layout.traverse(part=>{
     if(!part.isMesh||part.material.transparent||/^(DMG_dimian|tddb_|23[- _])/.test(part.name))return;
     if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
     const bounds=part.geometry.boundingBox.clone().applyMatrix4(part.matrixWorld);
     structures.push({part,bounds});
   });
   const used=[...occupied,...palaceTrees.map(([x,y,z])=>{
     const point=fromLayout(x,y,z);
     return [point.x,point.z];
   })];
   for(const [sector,{count,area}] of newSectors.entries()){
     const polygon=area.map(([x,z])=>{const p=fromLayout(x,311.4,z);return [p.x,p.z];});
     const xs=polygon.map(point=>point[0]),zs=polygon.map(point=>point[1]);
     const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
     let planted=0;
     for(let i=0;i<2800&&planted<count;i++){
       const x=x0+((i*.618033989+sector*.123)%1)*(x1-x0);
       const z=z0+((i*.414213562+sector*.217)%1)*(z1-z0);
       if(!contains(polygon,x,z)||nearLine(polygon,x,z,.24,true)||paths.some(path=>nearLine(path,x,z,.82)))continue;
       // Reserve the north courtyard's entrance and the sightline to its hall.
       const modelX=x*metresPerWorldUnit+layoutOrigin.x,modelZ=z*metresPerWorldUnit+layoutOrigin.z;
       if(modelX>-918&&modelX<-869&&modelZ>-438&&modelZ<-378)continue;
       if(used.some(([tx,tz])=>Math.hypot(x-tx,z-tz)<.72))continue;
       if(namedFoundations.some(site=>contains(site.outline,x,z)||nearLine(site.outline,x,z,1.3,true)))continue;
       probe.set(new T.Vector3(x,3.8,z),down);
       const ground=probe.intersectObjects(dryLand,false)[0];
       if(!ground||ground.point.y<-.045||ground.point.y>.17)continue;
       const nearby=structures.filter(({bounds})=>x>=bounds.min.x-.18&&x<=bounds.max.x+.18&&z>=bounds.min.z-.18&&z<=bounds.max.z+.18);
       if(probe.intersectObjects(nearby.map(({part})=>part),false).some(hit=>hit.point.y>ground.point.y+.09))continue;
       if(nearby.some(({bounds})=>bounds.max.y>ground.point.y+.12&&
          ((bounds.max.x-bounds.min.x<.58&&bounds.max.z-bounds.min.z<9)||(bounds.max.z-bounds.min.z<.58&&bounds.max.x-bounds.min.x<9))))continue;
       const base=group(x,ground.point.y,z,grove);
       tree(0,0,(i+sector)%4,base,.61+(i%7)*.064);
       used.push([x,z]);
       planted++;
       newGroveTrees++;
       exteriorTreeCount++;
     }
   }
   batch(grove);
   grove.traverse(part=>part.layers.set(exteriorLayer));
 }
 function buildTaiyeShore(layout){
   const importedWater=layout.getObjectByName('23_-_Default');
   if(importedWater?.isMesh){
     const lakeSurface=importedWater.material;
     lakeSurface.transparent=false;
     lakeSurface.opacity=1;
     lakeSurface.depthWrite=true;
     lakeSurface.color.multiplyScalar(.78);
     lakeSurface.roughness=.36;
     lakeSurface.onBeforeCompile=water.onBeforeCompile;
     lakeSurface.customProgramCacheKey=()=> 'taiye-water-ripples';
     lakeSurface.needsUpdate=true;
     importedWater.userData.walkThrough=true;
   }
   const shore=group(0,0,0);
   const boards=mat(0x79583d), rail=mat(0x573e2e), piling=mat(0x4b3d32);
   const leaf=mat(0x567157), reeds=mat(0x777d48), bloom=mat(0xca8c85);
   const rock=mat(0x847d68);
   const closeup=[[-861,212],[-858,196],[-841,178]];
   for(let segment=1;segment<closeup.length;segment++){
     const [x,z]=closeup[segment-1],[nx,nz]=closeup[segment];
     const position=fromLayout((x+nx)/2,311.36,(z+nz)/2);
     const pier=group(position.x,position.y,position.z,shore);
     pier.rotation.y=Math.atan2(nx-x,nz-z);
     pier.scale.setScalar(1/metresPerWorldUnit);
     const length=Math.hypot(nx-x,nz-z), width=5.1;
     box(pier,boards,0,-.18,0,width,.36,length+.75);
     for(let plank=-length/2;plank<length/2;plank+=.44){
       box(pier,rail,0,.012,plank,width,.02,.025,false);
     }
     for(const side of [-1,1]){
       const edge=side*2.30;
       for(const height of [.37,.97])box(pier,rail,edge,height,0,.12,.14,length,false);
       for(let post=-length/2+.35;post<length/2;post+=2.45){
         box(pier,rail,edge,.51,post,.20,1.10,.22);
         box(pier,piling,edge,-4.14,post,.33,8.3,.33);
       }
     }
   }
   const end=fromLayout(-841,311.36,177);
   const landing=group(end.x,end.y,end.z,shore);
   landing.scale.setScalar(1/metresPerWorldUnit);
   box(landing,boards,0,-.15,0,6.6,.3,5.6);
   for(let plank=-2.7;plank<2.8;plank+=.42)box(landing,rail,0,.012,plank,6.59,.02,.025,false);
   for(let i=-3;i<=3;i++){
     box(landing,rail,i*.99,.46,-2.58,.13,.95,.15);
     box(landing,piling,i*.99,-4.15,-2.58,.28,8.30,.28);
   }
   for(const height of [.37,.88])box(landing,rail,0,height,-2.58,6.5,.09,.11);
   for(const side of [-1,1]){
     if(side>0){
       box(landing,rail,3.02,.90,0,.14,.17,5.6);
       box(landing,boards,2.59,.48,-.28,.62,.14,2.06);
       for(const z of [-1.06,.52])box(landing,rail,2.59,.22,z,.48,.49,.25);
     }else{
       box(landing,rail,-3.02,.90,-1.25,.14,.17,2.8);
       box(landing,boards,-3.7,-.15,1.15,2.4,.3,1.85);
     }
     for(let i=0;i<20;i++){
       const x=side*(4.1+i%5*1.22),z=-13-Math.floor(i/5)*2.5+(i%3)*.46;
       obj(landing,ico,rock,x,-8.47,z,1.3,.65,1.1,false);
       for(let stem=0;stem<5;stem++){
         const blade=obj(landing,cyl,reeds,x+stem*.12,-8.03,z+stem*.08,.045,.65+(stem%3)*.23,.045,false);
         blade.rotation.z=(stem-2)*.13;
       }
       obj(landing,cyl,leaf,x-.4,-8.46,z-.39,.88,.04,.60,false);
       if(i%3===0)obj(landing,ico,bloom,x-.4,-8.30,z-.39,.20,.24,.20,false);
     }
   }
   const lower=group(end.x,end.y,end.z,shore);
   lower.scale.setScalar(1/metresPerWorldUnit);
   const [lowerWidth,lowerLength]=[3.1,6.3];
   for(let step=0;step<34;step++){
     const y=-.18*(step+1),z=-.6-step*.51;
     box(lower,boards,-4.03,y-.11,z,1.55,.22,.57);
     for(const x of [-4.92,-3.15]){
       if(step%3===0)box(lower,rail,x,y+.46,z,.11,.94,.13);
       box(lower,boards,x,y+.90,z,.10,.12,.55);
     }
   }
   box(lower,boards,-4.03,-6.25,-20.5,lowerWidth,.26,lowerLength);
   for(const x of [-5.38,-2.68])for(const z of [-18.3,-22.7]){
     box(lower,piling,x,-7.33,z,.28,2.5,.29);
   }
   const ripples=new T.RingGeometry(.95,1,36);
   const rippleColor=new T.MeshBasicMaterial({color:0x8bb0a0,transparent:true,opacity:.38,depthWrite:false});
   for(let i=0;i<11;i++){
     const pool=obj(lower,ripples,rippleColor,Math.sin(i*1.9)*6-4,-8.47,-23-i*.91,1+i%3*.30,.58+i%4*.22,1,false);
     pool.rotation.x=-Math.PI/2;
   }
   for(const x of [-5.54,-2.52]){
     box(lower,rail,x,-5.22,-20.5,.10,.12,6.3);
     for(let j=0;j<6;j++)box(lower,rail,x,-5.69,-17.4-j*1.20,.10,.93,.11);
   }
   box(lower,rail,-4.03,-5.22,-23.58,3,.12,.12);
   for(let i=0;i<22;i++){
     const side=i%2?1:-1, x=side*(3.5+(i%6)*.75)-4,z=-18.5-i*.56;
     const top=-7.8+.25*Math.sin(i*2.4);
     obj(lower,ico,rock,x,top-.62,z,1.65,.87,1.08,false).rotation.y=i*1.17;
     for(let j=0;j<7;j++){
       const blade=obj(lower,cyl,reeds,x+(j-3)*.14,top+.32,z+Math.sin(j)*.17,.042,.88+j%3*.21,.04,false);
       blade.rotation.z=(j-3)*.18;
       if(j%3===0)obj(lower,cyl,leaf,x+(j-3)*.14,top+.85,z,.081,.23,.083,false);
     }
     obj(lower,cyl,leaf,x-.3,-8.46,z-1.1,.95,.018,.72,false);
     if(i%4===0)obj(lower,ico,bloom,x-.2,-8.28,z-1.22,.31,.22,.30,false);
   }
   batch(shore);
   shore.traverse(part=>part.layers.set(exteriorLayer));
 }
 let roadSections=0;
 function paveExterior(layout){
   const ground=[];
   layout.updateMatrixWorld(true);
   layout.traverse(part=>{
     if(part.isMesh&&/^DMG_dimian/i.test(part.name))ground.push(part);
   });
   const paving=mat(0x9e9481,{roughness:.97});
   snowSurface(paving,.52,.34);
   const road=group(0,0,0);
   const ray=new T.Raycaster(), down=new T.Vector3(0,-1,0);
   const vertices=[],indices=[];
   for(const [key,steps] of exteriorPathPoints){
     if(key.endsWith(':51'))continue;
     const endpoints=key.split(':').map(Number);
     const path=[stopPose(endpoints[0])[0],...steps.map(point=>fromLayout(...point)),stopPose(endpoints[1])[0]];
     const half=key==='0:1'||key==='1:2'?.33:key==='11:15'||key==='12:15'?.11:.22;
     path.forEach((point,i)=>{
       const previous=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
       const dx=next.x-previous.x,dz=next.z-previous.z,length=Math.hypot(dx,dz)||1;
       const x=point.x,z=point.z;
       ray.set(new T.Vector3(x,.65,z),down);
       const hit=ray.intersectObjects(ground,false)[0];
       const y=Math.max(-.07,hit?.point.y??0)+.03;
       const index=vertices.length/3;
       vertices.push(x-dz/length*half,y,z+dx/length*half,x+dz/length*half,y,z-dx/length*half);
       if(i>0)indices.push(index-2,index,index-1,index-1,index,index+1);
     });
     roadSections++;
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geometry.setIndex(indices);
   geometry.computeVertexNormals();
   const mesh=new T.Mesh(geometry,paving);
   mesh.receiveShadow=true;
   road.add(mesh);
   road.traverse(part=>part.layers.set(exteriorLayer));
 }
 async function loadPalaceExterior(){
   exteriorStatus.hidden=false;
   exteriorStatus.textContent='正在加载宫城…';
   constructionButton.disabled=true;
   try{
     const loader=await createPalaceModelLoader();
     const hallRequest=loader.loadAsync('./assets/hanyuan-compact.glb?v=0.22.0').then(model=>({model}),error=>({error}));
     const layout=await loader.loadAsync('./assets/daming-compact.glb?v=0.22.0');
     terrainFinish(layout.scene);
     registerExterior(layout.scene,new T.Vector3(),true);
     plantExterior(layout.scene);
     lightExterior(layout.scene);
     wholeExterior=layout.scene;
     paveExterior(layout.scene);
     buildTaiyeShore(layout.scene);
     if(framingPalace&&phase>0){frameExterior();look.copy(panGoal);zNow=zoom;}
     exteriorStatus.textContent='宫城已加载，正在载入含元殿…';
     const {model:hall,error}=await hallRequest;
     if(error)throw error;
     const envelope=new T.Box3().setFromObject(hall.scene).getSize(new T.Vector3());
     const platform=hall.scene.getObjectByName('LDD01_dizhuan01_ry');
     if(platform){
       const size=new T.Box3().setFromObject(platform).getSize(new T.Vector3());
       hanyuanPlatformSize=[size.x,size.z];
     }
     hanyuanExteriorSize=[envelope.x,envelope.z];
     registerExterior(hall.scene,hallToLayout);
     hanyuanExterior=hall.scene;
     constructionButton.disabled=false;
     exteriorLoad='ready';
     exteriorFrame='';
     showHanyuan();
   }catch(error){
     exteriorLoad='fallback';
     exteriorStatus.textContent=wholeExterior?'含元殿加载失败，刷新可重试':'新版宫城加载失败，请刷新重试';
     console.warn('宫城模型加载失败',error);
   }
 }
 const rear=group(0,0,0);
 // The two forecourt remains provide the anchors for low flanking halls.
 // Their superstructure and courtyard surfacing are an illustrative first pass.
 const forecourtPaving=mat(0x9d927c);
 snowSurface(forecourtPaving,.65,.32);
 const [axisNorth,axisSouth]=worldLayers.roads[0];
 strip(field,forecourtPaving,axisNorth,axisSouth,4.55,.025,.025);
 const [hanyuanX,,hanyuanZ]=sites[1];
 box(field,forecourtPaving,hanyuanX,.033,hanyuanZ+8.55,18.4,.036,8.8,false);
 for(const side of [-1,1]){
   strip(field,dressedStone,[hanyuanX+side*2.22,hanyuanZ+5.5],
     [hanyuanX+side*2.22,hanyuanZ+12.7],.12,.024,.058);
 }
 for(const site of forecourtFoundations.slice(0,2)){
   const xs=site.outline.map(p=>p[0]), zs=site.outline.map(p=>p[1]);
   const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
   const width=x1-x0,depth=z1-z0;
   const court=group((x0+x1)/2,0,(z0+z1)/2,rear);
   box(court,forecourtPaving,0,.045,.60,width,.08,depth+1.35,false);
   box(court,dressedStone,0,.20,0,width*.98,.31,depth*.90);
   const gallery=group(0,.35,0,court);
   const ridgeHeight=1.02;
   for(const side of [-1,1]){
     const z=side*depth*.32;
     for(let bay=0;bay<=10;bay++){
       const x=(bay/10-.5)*width*.91;
       obj(gallery,cyl,red,x,.46,z,.12,.92,.12);
       box(gallery,fascia,x,.90,z,.21,.12,.19);
       if(bay<10&&side===-1)box(gallery,timber,x+width*.0455,.42,z,width*.081,.69,.065);
     }
     box(gallery,soffit,0,.93,z,width*.94,.13,.13);
   }
   roof(gallery,width,depth*.91,ridgeHeight,.38);
   for(let step=0;step<4;step++)box(court,trim,0,.042*(step+1),depth*.49+.30-step*.12,1.55,.084*(step+1),.14);
 }
 const residenceSpecs=[
   {width:12,depth:6.5,bays:5},
   {width:10,depth:6,bays:3},
   {width:11,depth:5.8,bays:3,court:true}
 ];
 const residenceLights=[],residenceApproaches=[];
 const screenCanvas=document.createElement('canvas');
 screenCanvas.width=128;screenCanvas.height=256;
 const ink=screenCanvas.getContext('2d');
 ink.fillStyle='#cbb687';ink.fillRect(0,0,128,256);
 for(let layer=0;layer<5;layer++){
   ink.fillStyle=['#a7a67b','#899778','#657f6a','#54695b','#766946'][layer];
   ink.beginPath();ink.moveTo(0,256);
   for(let x=0;x<=128;x+=8)ink.lineTo(x,105+layer*24+Math.sin(x/22+layer)*20+Math.cos(x/11-layer)*9);
   ink.lineTo(128,256);ink.fill();
 }
 const paintedScreen=new T.CanvasTexture(screenCanvas);
 paintedScreen.colorSpace=T.SRGBColorSpace;
 const screenPaper=mat(0xffe7bd,{map:paintedScreen});
 const glazedCeramic=mat(0x647f68,{roughness:.47});
 const jarShape=new T.LatheGeometry([new T.Vector2(.07,0),new T.Vector2(.10,.04),new T.Vector2(.15,.15),new T.Vector2(.16,.24),new T.Vector2(.11,.32),new T.Vector2(.07,.36),new T.Vector2(.09,.39)],12);
 function fitResidence(parent,index,{width,depth}){
   const room=group(0,.83,0,parent);
   doorLamps(parent,1.4,.83,depth/2+.44);
   const clay=mat(0xa48b67), wood=mat(0x533024), border=mat(0x9b7245);
   const textile=mat([0x784234,0x435d58,0x635643][index%3]);
   const paper=mat(0xc4ad7b), brass=mat(0x957044,{metalness:.27,roughness:.64});
   box(room,clay,0,.032,0,width-.38,.065,depth-.35);
   sealRoom(room,width,depth,2.76,wood,timber,width/(index===4?3:5)*.82);
   box(room,textile,0,.079,.7,2.25,.025,depth*.58,false);
   for(const side of [-1,1]){
     box(room,border,side*(width*.47),1.02,0,.075,.06,depth-.40);
   }
   const rearZ=-depth/2+.44;
   box(room,wood,0,1.38,rearZ-.24,width-.42,2.76,.13);
   for(let panel=-2;panel<=2;panel++){
     box(room,wood,panel*.72,1.32,rearZ,.72,1.68,.12);
     box(room,screenPaper,panel*.72,1.36,rearZ+.067,.58,1.48,.022,false);
     box(room,textile,panel*.72,1.28,rearZ+.084,.39,.10,.017,false);
   }
   const bed=index<2;
   const x=bed?-.6:0;
   box(room,wood,x,.27,-depth*.19,bed?3.75:2.55,.41,bed?1.61:.77);
   box(room,textile,x,.50,-depth*.19,bed?3.57:2.40,.10,bed?1.50:.67);
   if(bed)box(room,paper,x-1.25,.58,-depth*.19,.49,.10,.73,false);
   if(bed&&index===0){
     for(const end of [-1,1]){
       box(room,wood,x+end*1.74,1.37,-depth*.19,.095,1.92,1.51);
       box(room,textile,x+end*1.71,1.48,-depth*.19,.05,1.24,1.26);
     }
     box(room,wood,x,2.27,-depth*.19,3.69,.105,1.62);
   }
   for(const side of [-1,1]){
     const tableX=side*width*.32;
     box(room,wood,tableX,.30,.82,1.52,.10,.65);
     for(const end of [-1,1])box(room,wood,tableX+end*.58,.16,.82,.10,.28,.45);
     obj(room,cyl,brass,tableX,.43,.82,.21,.19,.21,false);
     box(room,index===2?paper:textile,tableX+.33,.36,.82,.37,.035,.23,false);
   }
   // Open timber bays, stepped blocks and crossbeams give the ceiling readable depth.
   for(const z of [-depth*.32,depth*.20]){
     box(room,wood,0,2.51,z,width-.58,.24,.22);
     for(const side of [-1,1]){
       const px=side*width*.37;
       obj(room,cyl,border,px,.09,z,.44,.16,.44);
       obj(room,cyl,wood,px,1.22,z,.29,2.2,.29);
       for(let layer=0;layer<3;layer++){
         box(room,layer%2?border:wood,px,2.29+layer*.09,z,.38+layer*.16,.09,.32+layer*.10);
       }
     }
   }
   for(let beam=-2;beam<=2;beam++)box(room,wood,beam*width*.17,2.68,0,.14,.15,depth-.28);
   for(const side of [-1,1]){
     const sx=side*width*.34;
     box(room,textile,sx,.08,-.85,1.35,.04,1.0,false);
     obj(room,jarShape,glazedCeramic,sx,.32,.72,.93,1,.93,false);
     obj(room,cyl,brass,sx+.38,.39,.63,.20,.08,.20,false);
   }
   if(index===3){
     box(room,textile,-width*.23,1.9,rearZ+.86,.94,1.12,.045,false);
     box(room,textile,width*.23,1.9,rearZ+.86,.94,1.12,.045,false);
   }
   if(index===4){
     for(const side of [-1,1])obj(room,jarShape,glazedCeramic,side*1.6,.12,-depth*.20,1.7,1.7,1.7,false);
   }
   if(index===5){
     for(let roll=0;roll<3;roll++){
       obj(room,cyl,paper,-width*.32+.3,.38,.58+roll*.15,.11,.57,.11,false).rotation.z=Math.PI/2;
     }
   }
   addInteriorCraft(room,width,depth,2.76,index===2?'feast':'inner');
   const light=new T.PointLight(0xffdeb9,1.8,3.5,1.6);
   light.position.set(0,1.43,.75);
   light.visible=false;
   room.add(light);
   residenceLights.push(light);
 }
 for(const [index,spec] of residenceSpecs.entries()){
   const model=buildResidence(createArchitecture(architectureKit.materials),spec);
   const [x,,z]=sites[index+9];
   model.position.set(x,0,z);
   model.scale.setScalar(.31);
   fitResidence(model,index,spec);
   rear.add(model);
   model.updateWorldMatrix(true,false);
   const local=(x,y,z)=>model.localToWorld(new T.Vector3(x,y,z));
   residenceApproaches.push([
     local(0,1.51,spec.depth/2+6.2),
     local(0,1.56,spec.depth/2+5.45),
     local(0,2.28,spec.depth/2+.92),
     local(0,2.28,spec.depth/2-.15),
     local(.46,2.28,spec.depth*.29),
     local(0,2.07,-spec.depth*.20)
   ]);
 }
 // These masses use the mapped footprints as envelopes. Superstructures are illustrative.
 const foundationModels=group(0,0,0,rear);
 const foundationRooms=[],foundationEntries=[];
 let yanyingCourtyard,qingsiCourt,yanyingRoofWidth,sanqingDoorPath;
 const foundationSpecs=[
   {width:13,depth:7,bays:5,heightScale:.29,eave:1.56,rise:1.36},
   {width:12,depth:8,bays:3,heightScale:.34,eave:1.65,rise:1.53},
   {width:13,depth:6,bays:5,heightScale:.55,eave:1.55,rise:1.32,court:true,upperHall:true},
 ];
 namedFoundations.forEach((site,index)=>{
   const spec=foundationSpecs[index],model=buildResidence(createArchitecture(architectureKit.materials),spec);
   const extent=axis=>Math.max(...site.outline.map(p=>p[axis]))-Math.min(...site.outline.map(p=>p[axis]));
   const centre=axis=>(Math.max(...site.outline.map(p=>p[axis]))+Math.min(...site.outline.map(p=>p[axis])))*.5;
   const sx=extent(0)/(spec.width+3.1);
   const sz=extent(1)/(spec.depth+(spec.court?12:6.4));
   model.scale.set(sx,spec.heightScale,sz);
   if(site.name==='延英殿')yanyingRoofWidth=(spec.width+2*spec.eave)*model.scale.x*metresPerWorldUnit;
   model.position.set(centre(0),0,centre(1)-(spec.court?3.4*sz:0));
   foundationModels.add(model);
   fitResidence(model,index+3,spec);
   const porch=group(0,.84,spec.depth/2+.49,model);
   for(const side of [-1,1]){
     const x=side*spec.width*.30;
     for(let post=0;post<3;post++)box(porch,trim,x+(post-1)*.51,.28,0,.09,.55,.09);
     box(porch,trim,x,.54,0,1.17,.09,.12);
   }
   const plaque=box(model,timber,0,3.20,spec.depth/2+.06,1.78,.37,.13);
   plaque.castShadow=false;
   box(model,trim,0,3.20,spec.depth/2+.14,1.54,.22,.025,false);
   model.updateWorldMatrix(true,false);
   if(index===0){
     const riverPorch=group(0,0,-spec.depth*.58,model);
     box(riverPorch,dressedStone,0,.65,0,spec.width*.81,.35,1.2);
     for(let post=-3;post<=3;post++){
       const x=post*spec.width*.109;
       obj(riverPorch,cyl,red,x,1.34,-.55,.19,1.0,.19);
       box(riverPorch,trim,x,.95,-.60,.26,.34,.27);
     }
     box(riverPorch,trim,0,1.10,-.60,spec.width*.73,.13,.12);
     roof(riverPorch,spec.width*.83,1.62,1.86,.45);
     const entrance=group(0,0,spec.depth*.52,model);
     box(entrance,dressedStone,0,.055,1.76,4.5,.11,2.75);
     for(const side of [-1,1]){
       const x=side*2.1;
       for(let i=0;i<3;i++)box(entrance,trim,x,.28,.38+i*.53,.13,.50,.13);
       box(entrance,trim,x,.56,.91,.15,.11,1.22);
     }
     for(let i=0;i<6;i++)box(entrance,plinthStone,0,.07*(i+1),1.21-i*.18,3.58,.14*(i+1),.20);
     model.updateWorldMatrix(true,false);
     qingsiCourt={
       eye:model.localToWorld(new T.Vector3(0,3.40,8.8)),
       look:model.localToWorld(new T.Vector3(0,2.97,.2)),
       steps:model.localToWorld(new T.Vector3(0,2.9,spec.depth*.58)),
       threshold:model.localToWorld(new T.Vector3(0,3.31,spec.depth*.40))
     };
   }
   if(index===2){
     const yard=group(0,0,0,model);
     yard.updateWorldMatrix(true,false);
     const paving=mat(0x9f8d73), yardTile=mat(0x555e54);
     snowSurface(paving,.73,.34);
     snowSurface(yardTile,.85,.35);
     box(yard,paving,0,.071,6.20,2.36,.048,6.85);
     for(let row=0;row<10;row++)box(yard,trim,0,.102,3.0+row*.67,2.34,.018,.042,false);
     for(const side of [-1,1]){
       const x=side*(spec.width*.25+.65);
       box(yard,brick,x,.66,9.62,spec.width*.50-1.3,1.32,.28);
       box(yard,yardTile,x,1.35,9.62,spec.width*.50-1.21,.14,.43);
       box(yard,stone,side*1.30,.17,9.62,.43,.34,.45);
       obj(yard,cyl,red,side*1.30,1.20,9.62,.29,1.89,.29);
       box(yard,trim,side*1.30,2.16,9.62,.52,.17,.44);
     }
     box(yard,timber,0,2.29,9.62,3.19,.23,.32);
     roof(group(0,0,9.62,yard),3.32,1.58,2.37,.71);
     yanyingCourtyard={
       eye:yard.localToWorld(new T.Vector3(0,2.54,7.15)),
       look:model.localToWorld(new T.Vector3(0,4.1,.15)),
       entry:yard.localToWorld(new T.Vector3(0,2.42,9.62)),
       steps:model.localToWorld(new T.Vector3(0,2.43,4.82)),
       threshold:model.localToWorld(new T.Vector3(0,2.86,2.75))
     };
   }
   // Use the same modeled hall for the map, entrance view and furnished room.
   model.traverse(part=>{
     part.layers.enable(exteriorLayer);
     if(part.material===architectureKit.materials.tile)part.material=exteriorTile;
   });
   addOverviewDoorLight(model.localToWorld(new T.Vector3(0,.84,spec.depth/2+.45)));
   foundationEntries.push([
     model.localToWorld(new T.Vector3(index===2?3.3:0,index===2?4.35:4.2,index===2?13.7:spec.depth*.5+11)),
     model.localToWorld(new T.Vector3(0,2.55,.5))
   ]);
   const doorPoint=(y,z)=>model.localToWorld(new T.Vector3(0,y,z));
   if(index===1)sanqingDoorPath=[
     doorPoint(1.6,spec.depth*.5+5.55),
     doorPoint(2.42,spec.depth*.5+1.36),
     doorPoint(2.42,spec.depth*.5-.28)
   ];
   const roofHeight=index===2?8.2:5.3;
   exteriorAnchors.set(sites.length+index,model.localToWorld(new T.Vector3(0,roofHeight,0)));
   foundationRooms.push([
     model.localToWorld(new T.Vector3(.65,2.27,spec.depth*.31)),
     model.localToWorld(new T.Vector3(-.20,1.98,-spec.depth*.20))
   ]);
 });
 const courtStone=mat(0xa59071), pathBrick=mat(0x7d6a59);
 snowSurface(courtStone,.70,.32);
 grain(courtStone,128,7,'land');
 const halls=[
   {site:3,z:sites[3][2],width:23,depth:10,base:1.85,courtWidth:39,courtDepth:19},
   {site:4,z:sites[4][2],width:16,depth:8,base:1.26,courtWidth:29,courtDepth:17},
 ];
 const courtScales=new Map(),courtEntries=new Map();
 for(const spec of halls){
   const {z,width,depth,base,courtWidth,courtDepth}=spec;
   const court=group(sites[spec.site][0],0,z,rear);
   const footprint=siteRecords[spec.site].footprint.map(figureWorld);
   const size=axis=>Math.max(...footprint.map(p=>p[axis]))-Math.min(...footprint.map(p=>p[axis]));
   court.scale.set(size(0)/(width+5.65),.29,size(1)/(depth+3.65));
   courtScales.set(spec.site,court.scale);

   box(court,courtStone,0,.015,3,courtWidth,.12,courtDepth);
   box(court,trim,0,.085,5.6,6.5,.035,courtDepth-4);
   for(let row=0;row<8;row++)box(court,pathBrick,0,.109,row*1.25-1,6.45,.012,.035,false);
   platform(court,width+5,depth+3,base);
   const courtHall=group(0,base,0,court);
   courtHall.scale.y=1.26;
   hall(courtHall,width*1.10,depth*1.07,1,spec.site===3?"outer-court":"inner-court");
   doorLamps(courtHall,2.15,0,depth*.54+.4);
   const stairHead=(depth+3)/2;
   court.updateWorldMatrix(true,false);
   courtEntries.set(spec.site,[
     [.55,1.7,stairHead+4.65],[.55,1.7,stairHead+4.2],
     [.55,base+1.7,stairHead-.12],[.55,base+1.75,depth*.535+.48],
     [.55,base+1.75,depth*.535-.56],[.55,base+1.75,depth*.33]
   ].map(point=>court.localToWorld(new T.Vector3(...point))));
   const railX=width/2+2;
   for(const side of [-1,1]){
     const x=side*railX;
     for(let postZ=-4;postZ<=4;postZ+=2)box(court,trim,x,base+.28,postZ,.17,.56,.18);
     box(court,trim,x,base+.5,0,.17,.12,8.15);
   }
 }
 // Linde Hall is shown as linked halls sharing a raised platform.
 const linde=group(sites[5][0],0,sites[5][2],rear);
 const lindeScale=new T.Vector3(.38,.51,.42);
 courtScales.set(5,lindeScale);
 linde.scale.copy(lindeScale);
 const lindeBase=siteRecords[5].footprint.map(figureWorld).map(([x,z])=>[
   (x-sites[5][0])/lindeScale.x,(z-sites[5][2])/lindeScale.z
 ]);
 const terraceEdge=mat(0x8e8370,{side:T.DoubleSide});
 snowSurface(terraceEdge,.65,.3);
 bank(linde,lindeBase,terraceEdge,0,1.65);
 surface(lindeBase,dressedStone,1.65,linde);
 for(const y of [.12,.55,1.10,1.62])bank(linde,lindeBase,plinthStone,y-.045,y+.045);
 // Three linked halls on the surveyed base. Storeys and galleries are illustrative.
 const frontHall=group(0,1.65,8.1,linde);
 frontHall.scale.y=.82;
 const {frontWidth,frontBays}=palaceDimensions[5];
 const lindeFrontModelWidth=frontWidth/(lindeScale.x*metresPerWorldUnit);
 hall(frontHall,lindeFrontModelWidth,6.2,1,'side-hall',frontBays);
 doorLamps(frontHall,3.7,0,3.74);
 const centralHall=group(0,1.65,-.48,linde);
 hall(centralHall,17.6,7.8,2,'linde');
 doorLamps(centralHall,2.2,0,4.24);
 const backHall=group(0,1.65,-8.72,linde);
 backHall.scale.y=.89;
 hall(backHall,15,4.65,1,'side-hall');
 doorLamps(backHall,2.2,0,2.72);
 const accent=mat(0x49635a);
 for(const side of [-1,1]){
   const x=side*11.3;
   const wing=group(x,1.65,3.65,linde);
   box(wing,dressedStone,0,.76,0,5.43,1.52,6.15);
   box(wing,plinthStone,0,1.49,0,5.56,.17,6.3);
   const pavilion=group(0,1.56,0,wing);
   pavilion.scale.y=.75;
   hall(pavilion,4.48,4.82);
   const gallery=group(side*11.7,1.65,10.25,linde);
   box(gallery,dressedStone,0,.05,0,2.31,.10,8.22);
   for(const line of [-1,1])for(let i=0;i<6;i++){
     const z=(i-2.5)*1.53;
     obj(gallery,cyl,red,line*.94,.84,z,.23,1.65,.23);
     box(gallery,accent,line*.94,1.62,z,.42,.13,.43);
   }
   roof(gallery,2.82,8.59,1.75,.72);
   for(let i=0;i<6;i++)box(linde,trim,side*4.8,1.94,11.92+i*.42,.14,.58,.15);
   box(linde,trim,side*4.8,2.22,12.96,.16,.10,2.34);
 }
 for(const [x,width] of [[0,7.5],[-8.5,2.8],[8.5,2.8]]){
   for(let i=0;i<12;i++){
     box(linde,i%3===0?trim:dressedStone,x,(i+1)*.067,17.1-i*.23,width,(i+1)*.134,.25);
   }
 }
 gate.scale.setScalar(.40);westGate.scale.setScalar(.36);
 northGate.scale.setScalar(.36);outerGate.scale.setScalar(.39);
 const lake=group(0,0,0);
 const bankMaterial=mat(0x899267,{side:T.DoubleSide});
 snowSurface(bankMaterial,.81,.33);
 for(const polygon of worldLayers.pools){
   surface(polygon,water,.08,lake);
   bank(lake,polygon,bankMaterial,-.055,.118).castShadow=false;
 }
 for(const polygon of worldLayers.islands){
   bank(lake,polygon,bankMaterial,.078,.18).castShadow=false;
   surface(polygon,hill,.18,lake);
 }
 const [islandX,islandZ]=figureWorld([813,420]);
 const island=group(islandX,0,islandZ,lake);
 island.scale.setScalar(.55);
 const pavilion=group(0,.28,0,island), lakeWood=mat(0x66432b), post=mat(0x984b34), reed=mat(0x626b43);
 box(pavilion,stone,0,.03,0,6.5,.32,5.7);
 box(pavilion,lakeWood,0,.24,0,6.15,.12,5.3);
 for(const x of [-2.45,0,2.45])for(const z of [-1.65,1.65]){
   obj(pavilion,cyl,post,x,1.75,z,.24,3.0,.24);
   box(pavilion,ridge,x,3.12,z,.51,.20,.36);
 }
 for(const x of [-2.91,2.91]){
   box(pavilion,lakeWood,x,.76,0,.15,.12,4.85);
   for(let z=-2.1;z<=2.2;z+=.6)box(pavilion,post,x,.53,z,.09,.49,.09);
 }
 for(const z of [-2.05,-1.81,-1.57])box(pavilion,lakeWood,0,.53,z,4.4,.15,.19);
 for(let i=0;i<15;i++)box(pavilion,timber,(i-7)*.39,.312,0,.017,.018,5.0,false);
 roof(pavilion,7.1,5.7,3.22,1.62);
 for(let i=0;i<18;i++){
   const a=i*.47,x=Math.cos(a)*(3.1+(i%3)*.4),z=Math.sin(a)*(2.08+(i%4)*.28);
   if(Math.abs(x)<1.6&&z>0)continue;
   for(let j=0;j<3;j++){const stem=obj(island,cyl,reed,x+j*.1,.34,z,.045,.57+(j%2)*.22,.045,false);stem.rotation.z=(j-1)*.16;}
 }
 // A few sparse reed clumps follow only the mapped shore. Planting is illustrative.
 for(const index of [2,5,11,16,29,38,42,46]){
   const shore=worldLayers.pools[0];
   const [x,z]=shore[index],[nx,nz]=shore[(index+1)%shore.length];
   for(let blade=0;blade<6;blade++){
     const t=blade/8;
     const stem=obj(lake,cyl,reed,x+(nx-x)*t,.21,z+(nz-z)*t,.045,.32+(blade%3)*.10,.045,false);
     stem.rotation.z=(blade-2.5)*.12;
   }
 }
 function tree(x,z,k,parent=s,scale=1){
   const p=group(x,0,z,parent);
   placePalaceTree(rand,scale,(...part)=>obj(p,cyl,timber,...part),
     (px,y,pz,sx,sy,sz,rotation)=>{
       obj(p,ico,foliage[k%4],px,y,pz,sx,sy,sz).rotation.y=rotation;
     });
 }
 function contains(points,x,z){
   return points.reduce((inside,[ax,az],i)=>{
     const [bx,bz]=points[(i+1)%points.length];
     return (az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax?!inside:inside;
   },false);
 }
 for(let i=0;i<240;i++){
   const x=rand()*270-135,z=rand()*255-184;
   if(contains(worldLayers.outline[0],x,z)||worldLayers.pools.some(p=>contains(p,x,z)))continue;
   if(sites.some(([sx,,sz])=>Math.hypot(x-sx,z-sz)<8)||z>-165&&z<-147&&x>-70&&x<43)continue;
   tree(x,z,i);
 }
 // Plant only in open landscaping areas, with clearance around mapped features.
 const vegetation=group(0,0,0,field);
 function nearLine(points,x,z,clearance,closed=false){
   const edges=closed?points.length:points.length-1;
   for(let i=0;i<edges;i++){
     const [ax,az]=points[i], [bx,bz]=points[(i+1)%points.length];
     const dx=bx-ax,dz=bz-az;
     const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
     if(Math.hypot(x-ax-t*dx,z-az-t*dz)<clearance)return true;
   }
   return false;
 }
 const landscapePolygons=[...worldLayers.footprints,...worldLayers.pools];
 const landscapeLines=[...worldLayers.walls,...worldLayers.brokenWalls,...worldLayers.roads,...worldLayers.visitorPaths,...worldLayers.channels];
 function openGround(x,z,margin){
   return contains(worldLayers.outline[0],x,z)
     && !landscapePolygons.some(p=>contains(p,x,z)||nearLine(p,x,z,margin,true))
     && !landscapeLines.some(p=>nearLine(p,x,z,margin))
     && !sites.some(([sx,,sz])=>Math.hypot(x-sx,z-sz)<(margin+3))
     && !(z>sites[1][2]&&Math.abs(x)<12);
 }
 const groveCentres=[[637,789],[974,792],[652,629],[968,645],[698,470],[871,352],[635,319],[867,290],[714,793],[899,788],[648,703],[985,704],[660,573],[945,567],[733,452],[923,406],[664,379],[784,309],[887,315],[947,520]].map(figureWorld);
 for(const [cx,cz] of groveCentres){
   for(let i=0;i<28;i++){
     const x=cx+(grassRandom()-.5)*19,z=cz+(grassRandom()-.5)*22;
     if(i<13){
       if(openGround(x,z,3.0))tree(x,z,i%4,vegetation,.80);
     }else if(openGround(x,z,1.7)){
       const size=.32+grassRandom()*.32;
       obj(vegetation,ico,foliage[i%3===0?1:2],x,size*.41,z,size,size*.58,size*.87,false);
     }
   }
 }
 // Fill the larger open lawns with small groups rather than an even grid.
 let addedGardenTrees=0;
 const infillGroves=[
   [645,825],[693,819],[742,774],[861,773],[933,824],[976,845],
   [633,755],[967,747],[679,665],[951,666],[647,596],[977,607],
   [653,524],[958,531],[690,407],[895,381],[928,321],[762,286],
 ];
 for(const [cx,cz] of infillGroves.map(figureWorld)){
   for(let i=0;i<20;i++){
     const theta=grassRandom()*Math.PI*2,radius=2+grassRandom()*8;
     const x=cx+Math.cos(theta)*radius,z=cz+Math.sin(theta)*radius;
     if(openGround(x,z,3.9)){
       tree(x,z,(i+1)%4,vegetation,.72+grassRandom()*.27);
       addedGardenTrees++;
     }
   }
 }
 // Batch repeated static objects; keep timeline branches independent.
 function batch(branch,exclude=[]){
 branch.updateWorldMatrix(true,true);const inv=branch.matrixWorld.clone().invert(), buckets=new Map(), skip=new Set(exclude);
 branch.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||skip.has(o)||o.material.transparent)return;let k=[o.geometry.id,o.material.id,o.castShadow,o.receiveShadow,o.layers.mask].join(':');if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);});
 for(const list of buckets.values()){if(list.length<4)continue;const src=list[0],m=new T.InstancedMesh(src.geometry,src.material,list.length);m.castShadow=src.castShadow;m.receiveShadow=src.receiveShadow;m.layers.mask=src.layers.mask;
 list.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent();});m.computeBoundingSphere();branch.add(m);}
 }
 for(const [model,z] of [[gate,6.0],[westGate,4.0],[eastGate,4.7],[northGate,5.3],[outerGate,4.4],[northwestGate,4.7],...southSideGates.map(model=>[model,4.8])]){
   doorLamps(model,1.78,.18,z);
 }
 [gate,great,rear,lake,palaceWalls].forEach(g=>s.remove(g));
 batch(s);
 foundationModels.removeFromParent();
 for(const g of [gate,great,rear,lake,palaceWalls]){
   s.add(g);
   if(g!==great)batch(g);
 }
 rear.add(foundationModels);
 for(const model of foundationModels.children)batch(model);
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
 const palettes={spring:['#a99386','#cfa2a0','#67824b','#b37b87','#81965d','#6f8866','#598c79','#a7b193'],summer:['#788b46','#799f57','#496844','#617f42','#73864e','#637e61','#348577','#a5b096'],autumn:['#a48346','#d0843f','#566343','#9d4c31','#818252','#697659','#548d80','#b5aa87'],winter:['#a5a898','#c7c4af','#677d74','#a9a6a0','#b7c2b5','#98a99f','#6b9396','#b3c0bc']};
 let target=new T.Vector3(0,0,12),look=target.clone(), zoom=1,zNow=1, panGoal=target.clone(), W=1,H=1,season='spring',night=false, phase=1;
 const delta=new T.Vector3(49,93,123), world=new T.Vector3();
 let framingPalace=false;
 const fit=()=>{W=root.clientWidth||1;H=root.clientHeight||1;r.setSize(W,H,false);if(framingPalace&&wholeExterior&&phase>0){frameExterior();look.copy(panGoal);zNow=zoom;}};
 new ResizeObserver(fit).observe(root);fit();
 const skyCanvas=document.createElement('canvas');
 skyCanvas.width=4;
 skyCanvas.height=128;
 const skyContext=skyCanvas.getContext('2d');
 const skyGradient=skyContext.createLinearGradient(0,0,0,128);
 skyGradient.addColorStop(0,'#87b8dc');
 skyGradient.addColorStop(.55,'#b7d8ef');
 skyGradient.addColorStop(1,'#e3eef1');
 skyContext.fillStyle=skyGradient;
 skyContext.fillRect(0,0,4,128);
 const clearSky=new T.CanvasTexture(skyCanvas);
 clearSky.colorSpace=T.SRGBColorSpace;
 function environment(light,time){
   night=light==='night';season=time;
   const colors=palettes[season], winter=season==='winter';
   [...foliage,turf,hill,water].forEach((material,i)=>material.color.set(colors[i]));
   groundInside.color.set(({spring:'#869055',summer:'#7d8753',autumn:'#908756',winter:'#9eaa83'})[season]);
   snowAmount.value=winter?1:0;
   const clearDay=!night&&!winter;
   s.background=clearDay?clearSky:fog.color;
   fog.color.set(clearDay?'#c1ddef':night?'#252e43':winter?'#bfcdd3':colors[7]);
   sun.color.set(night?'#939ddf':winter?'#e5efff':clearDay?'#fff0d6':'#ffdb9d');
   fog.density=clearDay?.0013:.0018;
   sun.intensity=night?1.08:winter?2.0:2.7;
   hemi.intensity=night?.87:winter?1.9:clearDay?1.85:1.65;
   hemi.color.set(clearDay?'#f2f6ff':'#ffedd9');
   glow.emissiveIntensity=night?1.45:0;
   if(exteriorLamps.userData.glows)exteriorLamps.userData.glows.visible=night;
   doorPaper.emissiveIntensity=night?2.3:.16;
   tile.color.set(winter?'#3c4851':'#4d5149');
   r.toneMappingExposure=night?1.03:1.02;
 }
 // A bounded, authored ground-level route. The overview camera stays intact.
 const exteriorStops=new Map([
   [0,[[-900,313.1,1738],[-901,327,1654]]],
   [1,[[-900,313.1,1564],[-900,330,1021]]],
   [2,[[-900,313.1,1140],[-900,330,1021]]],
   [6,[[-912,320,1684],[-901,328,1654]]],
   [7,[[-841,313.1,178],[-844,307.3,149]]],
   [8,[[-848,313.1,927],[-892,326,849]]],
   [9,[[-883,324,650],[-892,325,579]]],
   [10,[[-1270,313.1,250],[-1415,325,146]]],
   [11,[[-1026,313.1,-663],[-1026,325,-702]]],
   [12,[[-1028,313.1,-753],[-1028,317,-768]]],
   [15,[[-1028,313.1,-724],[-1028,317,-768]]],
   [13,[[-1573,314,452],[-1537,323,452]]],
   [14,[[-861,313.1,212],[-842,315,64]]],
   [51,[[-845.03,306.99,155.8],[-849.7,303.3,140.4]]],
   [19,[[-769,322,424],[-776,321,379]]],
   [20,[[-644,321,375],[-650,320,328]]],
   [21,[[-509,322,162],[-512,321,109]]]
 ].map(([index,pose])=>[index,pose.map(point=>fromLayout(...point))]));
 function stopPose(index){return (wholeExterior&&exteriorStops.get(index))||route[index];}
 const routeSites=[0,1,1,1,1,1,0,2,3,4,5,6,7,8,2,7,5,3,4,9,10,11,9,10,11];
 const oldAnchors=[[0,50],[0,7],[-47,-42],[0,-24],[0,-54],[-34,-76],[0,-102],[0,-125],[-66,-13],[30,-49],[22,-69],[24,-85]];
 const modelScales=[.40,.37,.65,.29,.29,.44,.36,.39,.36,.31,.31,.31];
 const route=[
   {eye:[0,2.9,75],at:[0,7.4,47]},
   {eye:[0,3.8,80],at:[0,8.8,5]},
   {eye:[-1.8,4.5,52],at:[0,9.6,6]},
   {eye:[.45,7.05,10.7],at:[0,6.95,1.6]},
   {eye:[4.25,7.15,8.15],at:[5.7,8.45,2.9]},
   {eye:[1.25,6.94,5.05],at:[-.35,6.78,1.45]},
   {eye:[-3.1,3.2,71.8],at:[0,5.8,50]},
   {eye:[-41.4,2.65,-29.2],at:[-47,2.55,-47]},
   {eye:[4.4,3.1,-8],at:[0,3.85,-24]},
   {eye:[-4.1,2.7,-36.5],at:[0,3.15,-53]},
   {eye:[-10,7.5,-48],at:[-34,7.3,-73]},
   {eye:[-5,3.05,-85],at:[0,4.35,-102]},
   {eye:[5.1,2.6,-109],at:[0,4,-125]},
   {eye:[-85,2.8,-4.7],at:[-66,4.1,-13]},
   {eye:[-46.2,2.35,-17.0],at:[-47.0,2.65,-44.7]},
   {eye:[1.3,2.22,-109.5],at:[0,3.6,-124.4]},
   {eye:[-43.1,3.09,-76],at:[-32.5,2.66,-76]},
   {eye:[.7,3.38,-19.8],at:[0,3.55,-27.7]},
   {eye:[-.6,2.76,-50.8],at:[0,2.85,-56.8]},
   {eye:[31,2.3,-35],at:[30,2.65,-49]},
   {eye:[24,2.2,-56],at:[22,2.45,-69]},
   {eye:[27,2.45,-72],at:[24,2.35,-85]},
   {eye:[31.1,2.36,-46.7],at:[29.5,2.05,-50.45]},
   {eye:[23.1,2.34,-66.9],at:[21.5,2.0,-70.1]},
   {eye:[25.1,2.37,-82.9],at:[23.8,2.1,-86.1]}
 ].map(({eye,at},i)=>{
   if(i===7||i===14){
     const [x,z]=figureWorld(i===7?[817,466]:[767,472]);
     return [new T.Vector3(x,1.7,z),new T.Vector3(islandX,1.65,islandZ)];
   }
   const site=routeSites[i], [oldX,oldZ]=oldAnchors[site], [x,,z]=sites[site], scale=modelScales[site];
   const courtScale=courtScales.get(site);
   return [eye,at].map(([vx,y,vz])=>new T.Vector3(x+(vx-oldX)*(courtScale?.x??scale),y*scale,z+(vz-oldZ)*(courtScale?.z??scale)));
 });
 route.push(
   [eastGatePoint(0,2.65,12),eastGatePoint(0,4,.4)],
   [eastGatePoint(0,2.65,-11),eastGatePoint(0,2.4,-20)]
 );
 for(const entrance of southSideGates){
   entrance.updateWorldMatrix(true,false);
   const pose=(y,z)=>entrance.localToWorld(new T.Vector3(0,y,z));
   route.push([pose(2.72,13),pose(4,0)],[pose(2.72,-12),pose(2.7,-21)]);
 }
 northwestGate.updateWorldMatrix(true,false);
 const northwestPose=(y,z)=>northwestGate.localToWorld(new T.Vector3(0,y,z));
 const [watchX,watchZ]=figureWorld([654,341]);
 const [templeX,templeZ]=figureWorld(namedFoundations.find(site=>site.name==='三清殿').point);
 route.push(
   [northwestPose(2.72,13),northwestPose(4,0)],
   [northwestPose(2.72,-12),northwestPose(2.72,-26)],
   [new T.Vector3(watchX,1.45,watchZ),new T.Vector3(templeX,.95,templeZ)]
 );
 route.push(...foundationRooms);
 for(const site of forecourtFoundations){
   const [x,z]=figureWorld(site.point);
   route.push([new T.Vector3(x+2.2,2.15,z+4.2),new T.Vector3(x,.18,z)]);
 }

 const [yanyingApproachX,yanyingApproachZ]=figureWorld([750,592]);
 route.push([new T.Vector3(yanyingApproachX,1.28,yanyingApproachZ),yanyingCourtyard.entry],
   [yanyingCourtyard.eye,yanyingCourtyard.look]);
 const [qingsiApproachX,qingsiApproachZ]=figureWorld([979,477]);
 route.push([new T.Vector3(qingsiApproachX,1.38,qingsiApproachZ),qingsiCourt.eye],
   [qingsiCourt.eye,qingsiCourt.look]);
 route.push(...foundationEntries);
 // Use the furnished residence model on both sides of its doorway.
 for(const [i,points] of residenceApproaches.entries()){
   exteriorStops.delete(19+i);
   route[19+i]=[points[0],points[5]];
   route[22+i]=[points[4],points[5]];
 }
 // The four modeled entrances share geometry with their furnished rooms.
 great.updateWorldMatrix(true,false);
 linde.updateWorldMatrix(true,false);
 const scalePath=(model,points)=>points.map(point=>model.localToWorld(new T.Vector3(...point)));
 const hanyuanEntry=scalePath(great,[
   [0,1.65,30.5],[0,1.65,15.85],[0,1.72,15.26],[0,5.05,11.10],
   [0,7.05,6.96],[0,7.05,5.54],[0,7.18,4.25],[.45,7.18,3.55]
 ]);
 const lindeEntry=scalePath(linde,[
   [0,1.65,17.65],[0,1.70,17.13],[0,3.32,14.43],
   [8.12,3.32,14.31],[8.12,3.32,4.42],[.58,3.32,4.42],
   [.58,3.32,3.10],[.58,3.50,2.35]
 ]);
 const hallDoorPaths=new Map([
   [47,[3,hanyuanEntry]],[48,[17,courtEntries.get(3)]],
   [49,[18,courtEntries.get(4)]],[50,[16,lindeEntry]]
 ]);
 const hallExitStops=new Map([[47,52],[48,53],[49,54],[50,55]]);
 for(const [approach,[inside,points]] of hallDoorPaths){
   const outside=points[0];
   route[hallExitStops.get(approach)]=[outside,outside.clone().lerp(points[1],-1)];
   route[approach]=[points[0],points.at(-1)];
   route[inside]=[points.at(-1),route[inside][1]];
 }
 // The mapped foundation halls are visible in both layers.
 for(const index of [34,35,36,40,41,42,43,44,45,46])exteriorStops.set(index,route[index]);

 // Waypoints keep the camera in gates and on dry routes between supported stops.
 const paths=[
   [0,1,[[803,876],[803,856],[802,780]]],
   [1,2,[]],
   [3,4,[]],
   [4,5,[]],
   [14,7,[[777,479],[798,478],[818,471]]],
   [7,10,[[817,477],[779,483],[718,472],[702,462],[677,465]]],
   [11,15,[[757,253],[757,240],[756,230]]],
   [15,12,[[757,227],[757,213]]],
   [25,26,[]],
   [27,28,[]],
   [28,30,[[673,842],[803,841],[932,842]]],
   [30,29,[]],
   [31,32,[]],
   [32,33,[[622,324],[638,334],[649,340]]],
   [40,41,[[737,584],[737,576]]],
   [40,46,[]],
   [46,41,[]],
   [42,44,[]],
   [44,43,[]],
   [41,36,[]],
   [42,43,[[965,472],[950,468],[937,468],[920,462]]],
   [43,34,[]],
   [45,35,[]],
 ];
 const thresholds=new Map([
   ['40:41',[yanyingCourtyard.entry]],
   ['46:41',[yanyingCourtyard.entry]],
   ['41:36',[yanyingCourtyard.steps,yanyingCourtyard.threshold]],
   ['43:34',[qingsiCourt.steps,qingsiCourt.threshold]],
   ['45:35',sanqingDoorPath]
 ]);
 const walkingPaths=new Map();
 for(const [from,to,waypoints] of paths){
   const points=[route[from][0],...waypoints.map(point=>{
     const [x,z]=figureWorld(point);
     return new T.Vector3(x,1.45,z);
   }),...(thresholds.get(from+':'+to)??[]),route[to][0]];
   walkingPaths.set(from+':'+to,points);
   walkingPaths.set(to+':'+from,points.slice().reverse());
 }
 for(const [i,points] of residenceApproaches.entries()){
   const path=points.slice(0,5);
   walkingPaths.set((19+i)+':'+(22+i),path);
   walkingPaths.set((22+i)+':'+(19+i),path.slice().reverse());
 }
 for(const [approach,[inside,points]] of hallDoorPaths){
   walkingPaths.set(approach+':'+inside,points);
   walkingPaths.set(inside+':'+approach,points.slice().reverse());
   const exit=hallExitStops.get(approach);
   const from=inside===3?5:inside;
   const exitPath=[...(from===5?[route[5][0],route[4][0]]:[]),...points.slice().reverse()];
   walkingPaths.set(from+':'+exit,exitPath);
   walkingPaths.set(exit+':'+from,exitPath.slice().reverse());
 }
 const walkingRay=new T.Raycaster();
 const walkingDirection=new T.Vector3();
 const walkingBounds=new WeakMap();
 function walkingSurfaces(layer){
   s.updateMatrixWorld(true);
   walkingRay.layers.set(layer);
   const surfaces=[];
   s.traverseVisible(part=>{
     if(!part.isMesh||!part.layers.isEnabled(layer)||part.material.transparent||part.userData.walkThrough||
        /^(DMG_dimian|tddb_|23[- _])/.test(part.name))return;
     let bounds=walkingBounds.get(part);
     if(!bounds){
       if(part.isInstancedMesh&&!part.boundingBox)part.computeBoundingBox();
       if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
       bounds=(part.boundingBox??part.geometry.boundingBox).clone().applyMatrix4(part.matrixWorld);
       walkingBounds.set(part,bounds);
     }
     surfaces.push([part,bounds]);
   });
   return surfaces;
 }
 const segmentBounds=new T.Box3();
 function walkingHit(start,end,surfaces){
   const length=walkingDirection.subVectors(end,start).length();
   if(length<.025)return null;
   segmentBounds.makeEmpty().expandByPoint(start).expandByPoint(end).expandByScalar(.01);
   walkingRay.set(start,walkingDirection.divideScalar(length));
   walkingRay.near=.006;
   walkingRay.far=length-.006;
   const candidates=surfaces.filter(([,bounds])=>bounds.intersectsBox(segmentBounds)).map(([part])=>part);
   return walkingRay.intersectObjects(candidates,false).find(({object,point})=>
     !reservedMaterials.has(object.material)||!reservedCourts.some(b=>point.y>.08&&point.x>b.x&&point.x<b.z&&point.z>b.y&&point.z<b.w));
 }
 function pathIsClear(points,surfaces){
   for(let i=1;i<points.length;i++){
     const hit=walkingHit(points[i-1],points[i],surfaces);
     if(hit){
       if(new URLSearchParams(location.search).has('qa')){
         const point=hit.point.clone().multiplyScalar(metresPerWorldUnit).add(layoutOrigin);
         const matrix=hit.object.matrixWorld.clone();
         if(Number.isInteger(hit.instanceId)){
           const instance=new T.Matrix4();
           hit.object.getMatrixAt(hit.instanceId,instance);
           matrix.multiply(instance);
         }
         const bounds=hit.object.geometry.boundingBox.clone().applyMatrix4(matrix);
         const coordinates=[bounds.min,bounds.max].map(vector=>vector.multiplyScalar(metresPerWorldUnit).add(layoutOrigin).toArray().map(value=>+value.toFixed(2)));
         console.debug('Walk obstruction',hit.object.name,hit.object.material.color?.getHexString(),point.toArray().map(value=>value.toFixed(2)).join(', '),JSON.stringify(coordinates));
       }
       return false;
     }
   }
   return true;
 }
 function centerWalkingPath(points,surfaces){
   const centered=points.map(point=>point.clone());
   for(let i=1;i<points.length-1;i++){
     const point=points[i], before=points[i-1], after=points[i+1];
     const dx=after.x-before.x,dz=after.z-before.z, length=Math.hypot(dx,dz);
     if(length<.10)continue;
     const normal=new T.Vector3(-dz/length,0,dx/length);
     const range=.95;
     const left=walkingHit(point,point.clone().addScaledVector(normal,range),surfaces)?.distance??range;
     const right=walkingHit(point,point.clone().addScaledVector(normal,-range),surfaces)?.distance??range;
     if(Math.min(left,right)>.54||Math.abs(left-right)<.16)continue;
     const shift=T.MathUtils.clamp((left-right)*.5,-.32,.32);
     const candidate=point.clone().addScaledVector(normal,shift);
     if(walkingHit(centered[i-1],candidate,surfaces)||walkingHit(candidate,points[i+1],surfaces))continue;
     centered[i].copy(candidate);
   }
   return centered;
 }
 let travel=null;
 const travelHeading=new T.Vector3(),travelLook=new T.Vector3();
 function canTravel(from,to){
   if(wholeExterior&&(exteriorStops.has(from)||exteriorStops.has(to))&&!(from>=34&&to>=34)){
     return exteriorPathPoints.has(Math.min(from,to)+':'+Math.max(from,to));
   }
   return walkingPaths.has(from+':'+to);
 }
 function travelTo(stop,onArrival){
   if(!canTravel(walkIndex,stop)||travel)return false;
   const first=Math.min(walkIndex,stop),last=Math.max(walkIndex,stop);
   const exteriorPoints=wholeExterior&&exteriorPathPoints.get(first+':'+last);
   const path=exteriorPoints
     ? [stopPose(walkIndex)[0],...(walkIndex===first?exteriorPoints:exteriorPoints.slice().reverse()).map(p=>fromLayout(...p)),stopPose(stop)[0]]
     : walkingPaths.get(walkIndex+':'+stop);
   const original=[walkEye.clone(),...path.slice(1)];
   const surfaces=walkingSurfaces(exteriorStops.has(walkIndex)&&wholeExterior?exteriorLayer:0);
   const adjusted=exteriorPoints&&!([7,51].includes(first)||last===51)?centerWalkingPath(original,surfaces):original;
   const centered=adjusted!==original&&pathIsClear(adjusted,surfaces);
   const points=centered?adjusted:original;
   if(!centered&&!pathIsClear(points,surfaces))return false;
   const centeredWaypoints=points.filter((point,index)=>point.distanceToSquared(original[index])>.001).length;
   const distances=points.slice(1).map((point,i)=>point.distanceTo(points[i]));
   const length=distances.reduce((sum,value)=>sum+value,0);
   const startLook=walkAt.clone().sub(walkEye).normalize();
   travel={points,distances,length,speed:.5*T.MathUtils.clamp(length*.00010,.00016,.0032),centeredWaypoints,to:stop,road:Boolean(exteriorPoints),onArrival,position:0,time:performance.now(),paused:false,startLook,heading:startLook.clone()};
   walkSettled=true;
   return true;
 }
 function toggleTravel(){
   if(!travel)return false;
   travel.paused=!travel.paused;
   travel.time=performance.now();
   return travel.paused;
 }
 function advanceTravel(ms){
   if(!travel||travel.paused)return;
   const ride=travel;
   const elapsed=Math.max(0,Math.min(ms-ride.time,110));
   ride.position=Math.min(ride.length,ride.position+elapsed*ride.speed);
   ride.time=ms;
   if(ride.position>=ride.length){
     walkEye.copy(ride.points.at(-1));
     travel=null;
     ride.onArrival();
     return;
   }
   let segment=0,offset=ride.position;
   while(segment<ride.distances.length-1&&offset>=ride.distances[segment]){
     offset-=ride.distances[segment++];
   }
   const a=ride.points[segment],b=ride.points[segment+1];
   walkEye.lerpVectors(a,b,offset/Math.max(.001,ride.distances[segment]));
   // Look a short distance along the actual route before a turn.
   let aheadSegment=segment,aheadOffset=offset+Math.min(1.15,ride.length-ride.position);
   while(aheadSegment<ride.distances.length-1&&aheadOffset>=ride.distances[aheadSegment]){
     aheadOffset-=ride.distances[aheadSegment++];
   }
   travelHeading.lerpVectors(ride.points[aheadSegment],ride.points[aheadSegment+1],
     T.MathUtils.clamp(aheadOffset/Math.max(.001,ride.distances[aheadSegment]),0,1));
   travelHeading.sub(walkEye);
   travelHeading.y=0;
   travelHeading.normalize();
   const start=Math.min(1,ride.position/Math.min(2,ride.length*.24));
   travelHeading.lerpVectors(ride.startLook,travelHeading,start);
   const finish=1-Math.min(1,(ride.length-ride.position)/Math.min(3,ride.length*.28));
   const [destination,lookAt]=stopPose(ride.to);
   travelLook.subVectors(lookAt,destination).normalize();
   travelHeading.lerp(travelLook,finish).normalize();
   ride.heading.lerp(travelHeading,1-Math.exp(-elapsed/160)).normalize();
   walkAt.copy(walkEye).addScaledVector(ride.heading,8);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const walkEye=new T.Vector3(),walkAt=new T.Vector3();
 const walkDirection=new T.Vector3(), walkTarget=new T.Vector3(), walkAngles=new T.Spherical();
 let walkYaw=0,walkPitch=0,walkZoom=1;
 let walkIndex=-1,walkSettled=true,fadeOnArrival=false;
 const indoorStops=new Set([3,4,5,16,17,18,22,23,24,34,35,36]);
 function walk(i){
   travel=null;
   if(i>=0)clearFoundation();
   const was=walkIndex;
   fadeOnArrival=was>=0&&i>=0&&was!==i&&walkEye.distanceToSquared(stopPose(i)[0])>.04&&!reduced.matches;
   walkIndex=i;showHanyuan();walkYaw=0;walkPitch=0;walkZoom=1;interiorLights.forEach(light=>light.visible=i>=3&&i<=5);lindeLights.forEach(light=>light.visible=i===16);residenceLights.forEach((light,index)=>light.visible=i===(index<3?22+index:31+index));courtLights.forEach((light,stop)=>light.visible=stop===i);if(i<0){if(was>=37&&was<=39)clearFoundation();walkSettled=true;return};
   const [eye,at]=stopPose(i);
   walkEye.copy(eye);walkAt.copy(at);walkSettled=true;
   if(i>=37&&i<=39)markFoundationOutline(forecourtFoundations[i-37]);
 }
 let assemblyViewer=null;
 const foundationLabel=document.querySelector('#foundation-locator');
 const outlineGeometry=new T.BufferGeometry();
 const outlineMaterial=new T.LineBasicMaterial({color:0xffd18a});
 const markedFoundation=new T.LineLoop(outlineGeometry,outlineMaterial);
 markedFoundation.visible=false;
 markedFoundation.frustumCulled=false;
 markedFoundation.layers.enable(exteriorLayer);
 s.add(markedFoundation);
 let foundationAnchor=null,selectedFoundationName=null;
 function clearFoundation(){
   foundationAnchor=null;selectedFoundationName=null;
   if(!foundationModels.visible)sun.shadow.needsUpdate=true;
   foundationModels.visible=true;
   showReservedCourts.value=1;
   markedFoundation.visible=false;
   foundationLabel.hidden=true;
 }
 let overhead=false,archaeologyFocus=false;
 // Outer silhouette of the GLB wall and gate meshes, in source x/z metres.
 const enclosureFrame=[[-1544,-551],[-1095,-771],[-948,-771],[-450,-551],
   [46,644],[119,1013],[-24,1663],[-974,1665],[-1350,1663],[-1524,1326],[-1544,471]]
   .map(([x,z])=>new T.Vector3(x,311.2,z).sub(layoutOrigin).divideScalar(metresPerWorldUnit));
 const topDelta=new T.Vector3(0,290,.001);
 const [mapX,mapZ]=figureWorld([815.5,544]);
 const mapWidth=planSize.width*metresPerPixel/metresPerWorldUnit;
 const mapHeight=planSize.height*metresPerPixel/metresPerWorldUnit;
 const markedSites=[...sites,...namedFoundations.map(site=>{
   const [x,z]=figureWorld(site.point);return [x,2.20,z];
 })];
 const pinOrder=[...[0,1,2].map(index=>[pins[index],index]),
   ...pins.slice(sites.length).map((pin,index)=>[pin,sites.length+index]),
   ...pins.slice(3,sites.length).map((pin,index)=>[pin,index+3])];
 let last=0,exteriorFrame='',renderedFrames=0;function render(ms){if(document.hidden||assemblyViewer||exteriorLoad==='loading'||(exteriorLoad==='fallback'&&!wholeExterior&&phase>0))return;if(!pointers.size&&walkSettled&&ms-last<32)return;last=ms;renderedFrames++;look.lerp(panGoal,.125);zNow+=(zoom-zNow)*.13;cam.position.copy(look).add(overhead?topDelta:delta);cam.lookAt(look);
 const h=(overhead?Math.max(mapHeight,mapWidth*H/W):W/H<1.35?174:162)/zNow,w=h*W/H;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.5,far:680});cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(walkIndex>=0)advanceTravel(ms);
 const usingExterior=Boolean(wholeExterior&&phase>0&&(walkIndex<0?!archaeologyFocus:exteriorStops.has(walkIndex)));
 const activeLayer=usingExterior?exteriorLayer:0;
 updateDoorLighting(walkIndex>=0?walkEye:look,activeLayer,walkIndex<0);
 cam.layers.set(activeLayer);
 walkCam.layers.set(activeLayer);
 if(!sun.shadow.camera.layers.isEnabled(activeLayer)){
   const shadowCentre=usingExterior?new T.Vector3(18,0,-57):new T.Vector3();
   sun.target.position.copy(shadowCentre);
   sun.position.set(-78,110,66).add(shadowCentre);
   const shadowSpan=usingExterior?151:104;
   Object.assign(sun.shadow.camera,{left:-shadowSpan,right:shadowSpan,top:shadowSpan,bottom:-shadowSpan,far:340});
   sun.shadow.camera.updateProjectionMatrix();
   sun.shadow.camera.layers.set(activeLayer);
   sun.shadow.needsUpdate=true;
 }
 const pinBoxes=[];
 for(const [pin,i] of pinOrder){
   world.set(...markedSites[i]);
   if(usingExterior&&exteriorAnchors.has(i))world.copy(exteriorAnchors.get(i));
   world.project(cam);
   const x=(world.x*.5+.5)*W,y=(-world.y*.5+.5)*H;
   pin.hidden=overhead||walkIndex>=0||(usingExterior&&!exteriorAnchors.has(i))||(phase===0&&i!==0)||(i>=sites.length&&(!foundationModels.visible||namedFoundations[i-sites.length].name===selectedFoundationName))||x<28||x>W-28||y<42||y>H-19;
   if(pin.hidden)continue;
   const half=Math.max(47,pin.textContent.length*6);
   const left=x-half,right=x+half;
   let dy=0;
   while(dy<93&&pinBoxes.some(box=>left<box.right&&right>box.left&&y-dy>box.top&&y-dy-30<box.bottom))dy+=31;
   pin.style.left=x+'px';pin.style.top=(y-dy)+'px';
   pin.style.setProperty('--pin-stem',15+dy+'px');
   pinBoxes.push({left,right,top:y-dy-30,bottom:y-dy});
 }

 if(foundationAnchor){
   world.copy(foundationAnchor).project(cam);
   const x=(world.x*.5+.5)*W,y=(-world.y*.5+.5)*H;
   foundationLabel.hidden=x<40||x>W-40||y<40||y>H-10;
   foundationLabel.style.left=x+'px'; foundationLabel.style.top=y+'px';
 }
 if(!reduced.matches)waterTime.value=ms/1000;
if(walkIndex>=0){
   walkCam.aspect=W/H;walkCam.fov=W/H<1?(walkIndex===6?82:walkIndex===5||walkIndex>=8?78:68):(walkIndex>=8?66:walkIndex===5?62:54);walkCam.fov/=walkZoom;
   walkCam.updateProjectionMatrix();
   walkCam.position.copy(walkEye);
   walkAngles.setFromVector3(walkDirection.subVectors(walkAt,walkEye));
   walkAngles.theta+=walkYaw;
   walkAngles.phi=T.MathUtils.clamp(walkAngles.phi+walkPitch,.18,Math.PI-.18);
   walkTarget.copy(walkEye).add(walkDirection.setFromSpherical(walkAngles));
   walkCam.lookAt(walkTarget);
   if(indoorStops.has(walkIndex)){
     const {toneMappingExposure}=r, direct=sun.intensity, ambient=hemi.intensity;
     // Preserve shadow shape and warm local lights while limiting outdoor daylight indoors.
     sun.intensity*=.27;
     hemi.intensity*=.70;
     r.toneMappingExposure*=night?.82:.77;
     r.render(s,walkCam);
     r.toneMappingExposure=toneMappingExposure;
     sun.intensity=direct;
     hemi.intensity=ambient;
   }else r.render(s,walkCam);
 }else if(overhead){
   const density=fog.density;fog.density=0;r.render(s,cam);fog.density=density;
 }else r.render(s,cam);
 if(fadeOnArrival){
   fadeOnArrival=false;
   r.domElement.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'});
 }
 if(mapShell.hasAttribute('data-scene-loading')){
   mapShell.removeAttribute('data-scene-loading');
   if(exteriorLoad==='ready')exteriorStatus.hidden=true;
 }
 }
 const zoomBy=k=>{
   framingPalace=false;
   if(walkIndex>=0)walkZoom=T.MathUtils.clamp(walkZoom*k,.85,1.9);
   else zoom=T.MathUtils.clamp(zoom*k,.46,9);
 };
 function frameExterior(){
   const orientation=new T.Matrix4().lookAt(overhead?topDelta:delta,new T.Vector3(),new T.Vector3(0,1,0));
   const right=new T.Vector3().setFromMatrixColumn(orientation,0);
   const up=new T.Vector3().setFromMatrixColumn(orientation,1);
   const xs=enclosureFrame.map(point=>point.dot(right));
   const ys=enclosureFrame.map(point=>point.dot(up));
   const left=Math.min(...xs),rightEdge=Math.max(...xs);
   const bottom=Math.min(...ys),top=Math.max(...ys)+(overhead?0:3.6*up.y);
   const topInset=overhead?16:22,bottomInset=18;
   const height=Math.max((top-bottom)*H/Math.max(H-topInset-bottomInset,H*.65),
     (rightEdge-left)*H/(W*.94));
   const midX=(left+rightEdge)*.5;
   const midY=(bottom+top)*.5+(topInset-bottomInset)*height/(2*H);
   const cross=right.x*up.z-right.z*up.x;
   panGoal.set((midX*up.z-midY*right.z)/cross,0,(right.x*midY-up.x*midX)/cross);
   const base=overhead?Math.max(mapHeight,mapWidth*H/W):W/H<1.35?174:162;
   zoom=base/height;
 }
 const fullPlan=(top=false)=>{
   clearFoundation();
   framingPalace=true;archaeologyFocus=false;
   overhead=top;panGoal.set(mapX,0,mapZ);zoom=top?1:(W/H<1?.46:.57);
   if(wholeExterior&&phase>0)frameExterior();
   if(top||wholeExterior){look.copy(panGoal);zNow=zoom;}
 };
 const reset=()=>fullPlan(false);
 // Frame the chosen site around its mapped anchor, including wings or water.
 const siteViewWidths=[29,39,123,27,23,34,28,28,27,23,23,23,26,26,26,26];
 const focus=i=>{
   clearFoundation();framingPalace=false;overhead=false;
   const anchor=wholeExterior&&phase>0?exteriorAnchors.get(i):null;
   archaeologyFocus=!exteriorAnchors.has(i);
   const [x,,z]=anchor?anchor.toArray():sites[i];
   const ratio=W/H;
   const viewWidth=siteViewWidths[i];
   const viewHeight=Math.max(viewWidth/ratio,viewWidth*.70);
   panGoal.set(x,i===2?0:.85,z);
   zoom=(ratio<1.35?174:162)/viewHeight;
   if(wholeExterior&&phase>0){look.copy(panGoal);zNow=zoom;}
 };
 function markFoundationOutline(site){
   outlineGeometry.setFromPoints(site.outline.map(([x,z])=>new T.Vector3(x,.135,z)));
   markedFoundation.visible=true;
 }
 function locateFoundation(site,showModels=true){
   const [x,z]=figureWorld(site.point);
   overhead=false;framingPalace=false;archaeologyFocus=false;
   const index=namedFoundations.findIndex(entry=>entry.name===site.name);
   const anchor=index>=0?exteriorAnchors.get(sites.length+index):null;
   panGoal.set(anchor?.x??x,0,anchor?.z??z);
   zoom=(W/H<1.35?174:162)/Math.max((index===2?35:28)/(W/H),20);
   look.copy(panGoal);zNow=zoom;
   selectedFoundationName=site.name;
   foundationAnchor=showModels&&anchor?anchor.clone():new T.Vector3(x,.18,z);
   foundationModels.visible=showModels||site.reconstructed===false;
   showReservedCourts.value=foundationModels.visible?1:0;
   foundationLabel.textContent=site.name+(showModels?' · 示意复原':' · 考古基址');
   sun.shadow.needsUpdate=true;
   markFoundationOutline(site);
 }
 // Invert the orthographic camera projection onto the ground plane.
 // Dragging moves the camera opposite the pointer so the map stays under the hand.
 const pointers=new Map(), horizontal=Math.hypot(delta.x,delta.z), pitch=Math.abs(delta.y)/delta.length();
 const rightX=delta.z/horizontal,rightZ=-delta.x/horizontal;
 const pan=(dx,dy,direct=false)=>{
   framingPalace=false;
   if(walkIndex>=0){
     const sensitivity=1.65/Math.max(H,1)/walkZoom;
     const yaw=walkYaw+dx*sensitivity;
     walkYaw=([15,26,28,30].includes(walkIndex))?T.MathUtils.euclideanModulo(yaw+Math.PI,2*Math.PI)-Math.PI:T.MathUtils.clamp(yaw,-1.15,1.15);
     walkPitch=T.MathUtils.clamp(walkPitch-dy*sensitivity,-.65,.65);
     return;
   }
   const q=(overhead?Math.max(mapHeight,mapWidth*H/W):W/H<1.35?174:162)/(H*zNow);
   if(direct)panGoal.copy(look);
   if(overhead){panGoal.x-=q*dx;panGoal.z-=q*dy;if(direct)look.copy(panGoal);return;}
   panGoal.x=T.MathUtils.clamp(panGoal.x-q*(dx*rightX-dy*rightZ/pitch),-124,124);
   panGoal.z=T.MathUtils.clamp(panGoal.z-q*(dx*rightZ+dy*rightX/pitch),-174,107);
   if(direct)look.copy(panGoal);
 };
 root.addEventListener('pointerdown',e=>{if(e.button!==0)return;root.setPointerCapture(e.pointerId);if(!pointers.size&&walkIndex<0){panGoal.copy(look);zoom=zNow;}pointers.set(e.pointerId,[e.clientX,e.clientY]);});
 root.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const before=pointers.get(e.pointerId),other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];pointers.set(e.pointerId,[e.clientX,e.clientY]);if(other){const prev=Math.hypot(before[0]-other[0],before[1]-other[1]);if(prev>0)zoomBy(Math.hypot(e.clientX-other[0],e.clientY-other[1])/prev);}else pan(e.clientX-before[0],e.clientY-before[1],true);});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,e=>pointers.delete(e.pointerId));
 root.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0012));},{passive:false});
 r.setAnimationLoop(render);
 function construction(host,onUpdate){
   if(assemblyViewer)return assemblyViewer;
   if(!hanyuanExterior)throw new Error('含元殿模型尚未就绪');
   const imported=createImportedArchitecture(hanyuanExterior,name=>{
     if(/wa0[0-9]|xunling|tutaoshou|wujiao|fei|xuanyu|ldd01_ji01/i.test(name))return 4;
     if(/dougong|hongmu|hyd_pb/i.test(name))return 3;
     if(/zhuzi|shitou/i.test(name))return 1;
     if(/dizhuan|taiji|louti|shilangan|shibian|dimian|ldm_zhuan|ldm_shicai|hyd_hongqiang/i.test(name))return 0;
     return 2;
   });
   const viewer=openArchitectureViewer(host,imported,{
     background:s.background===clearSky?'#bdd8e8':fog.color,
     fog:fog.color,density:fog.density,exposure:r.toneMappingExposure,
     sun:sun.color,sunIntensity:sun.intensity,sky:hemi.color,skyIntensity:hemi.intensity,night,winter:season==='winter'
   },onUpdate);
   assemblyViewer={
     ...viewer,
     close(){
       viewer.close();
       assemblyViewer=null;
       showHanyuan();
     }
   };
   return assemblyViewer;
 }
 if (new URLSearchParams(location.search).has('community')) {
   exteriorLoad='ready';
   constructionButton.disabled=false;
   exteriorStatus.hidden=true;
 } else void loadPalaceExterior();
 return {construction,walk,canTravel,travelTo,toggleTravel,zoomBy,reset,fullPlan,focus,locateFoundation,pan,environment,hasExteriorAnchor:i=>exteriorAnchors.has(i),era:i=>{phase=i;showHanyuan();rear.visible=i>0;lake.visible=i>0;gate.visible=i>0;palaceWalls.visible=i>0;sun.shadow.needsUpdate=true;},snapshot:()=>({hanyuanDisplayScale,yanyingRoofWidth,hanyuanPlatformSize,hanyuanExteriorSize,lindeFrontSpan:lindeFrontModelWidth*linde.scale.x*metresPerWorldUnit,exteriorLoad,roadSections,treeScale:.5,reconstructedHalls:foundationModels.children.filter(model=>model.children.some(part=>part.layers.isEnabled(exteriorLayer))).length,solidRoofParts,mixedRoofParts,exteriorRoute:walkIndex>=0&&wholeExterior&&exteriorStops.has(walkIndex),exteriorCasters,exteriorLanterns:night?exteriorLamps.userData.count??0:0,addedLanterns,roundLanterns:addedLanterns-200,exteriorDoorPairs,activeDoorLights:doorLightRig.filter(lamp=>lamp.intensity>0).length,overviewDoorLights:overviewDoorLights.filter(lamp=>lamp.intensity>0).length,addedExteriorTrees,newGroveTrees,annotatedDoorPairs,annotatedPathLamps,exteriorTrees:exteriorTreeCount,hanyuanImported:Boolean(hanyuanExterior&&phase>0&&walkIndex<0),hanyuanProcedural:great.visible,addedGardenTrees,foundationModels:foundationModels.visible,foundation:foundationAnchor?.toArray(),travel:travel&&{paused:travel.paused,position:travel.position,to:travel.to,road:travel.road,speed:travel.speed,length:travel.length,centeredWaypoints:travel.centeredWaypoints},overhead,walkIndex,walkSettled,walkYaw,walkPitch,walkZoom,snowCoverage:snowAmount.value,clearSky:s.background===clearSky,eye:walkEye.toArray(),zoom,x:look.x,z:look.z,phase,night,season,triangles:r.info.render.triangles,renderedFrames,construction:assemblyViewer?.snapshot()})};
}
