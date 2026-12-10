import * as T from './vendor/three.module.js';

const doorPlane=35.614;
const openingHalfWidth=.68;

export function hideClosedTaiheDoor(material) {
  const prepare=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|taihe-open-door';
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 taiheDoorPosition;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 doorVertex=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          doorVertex=instanceMatrix*doorVertex;
        #endif
        taiheDoorPosition=(modelMatrix*doorVertex).xyz;
      `);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 taiheDoorPosition;')
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        if(abs(taiheDoorPosition.x)<${openingHalfWidth} &&
           taiheDoorPosition.y>.145 && taiheDoorPosition.y<1.19 &&
           abs(taiheDoorPosition.z-${doorPlane})<.019) discard;
      `);
  };
}

export function addOpenTaiheLeaves(scene) {
  const leafMaterial=new T.MeshStandardMaterial({color:0x742620,roughness:.76});
  const studs=new T.MeshStandardMaterial({color:0xa97a38,roughness:.67,metalness:.24});
  const geometry=new T.BoxGeometry(.046,1.01,.67);
  const bead=new T.SphereGeometry(.021,10,8);
  for(const side of [-1,1]){
    const hinge=new T.Group();
    hinge.position.set(side*.649,.668,doorPlane-.343);
    const leaf=new T.Mesh(geometry,leafMaterial);
    leaf.castShadow=leaf.receiveShadow=true;
    hinge.add(leaf);
    for(let row=0;row<6;row++)for(let col=0;col<4;col++){
      const stud=new T.Mesh(bead,studs);
      stud.position.set(-side*.029,.34-row*.126,.235-col*.147);
      hinge.add(stud);
    }
    scene.add(hinge);
  }
}

// The simplified peripheral building meshes are batched across whole districts.
const clearedLandings=new WeakSet();
export function clearOuterLanding(material) {
  if (clearedLandings.has(material)) return;
  clearedLandings.add(material);
  const prepare=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|gate-landings';
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 landingPosition;')
      .replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlandingPosition=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 landingPosition;')
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        if(abs(landingPosition.z-39.93)<1.34 &&
          abs(landingPosition.x)>43.0 && abs(landingPosition.x)<48.9) discard;
      `);
  };
}
