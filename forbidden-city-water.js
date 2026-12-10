import * as T from './vendor/three.module.js';

export const palaceWaterColor=0x365c57;
const waveClock={value:0};

export function createPalaceWater() {
  const material=new T.MeshStandardMaterial({color:palaceWaterColor,roughness:.82,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.palaceWaveTime=waveClock;
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec2 palaceWaterXZ;')
      .replace('#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 waterVertex=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          waterVertex=instanceMatrix*waterVertex;
        #endif
        palaceWaterXZ=(modelMatrix*waterVertex).xz;`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec2 palaceWaterXZ; uniform float palaceWaveTime;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=palaceWaterXZ;
        float a=sin(dot(p,vec2(.81,2.65))+sin(p.x*.91)*1.1-palaceWaveTime*.89);
        float b=sin(dot(p,vec2(-.61,3.9))+sin(p.y*.66)*1.4+palaceWaveTime*.67);
        float ripple=smoothstep(.68,.98,a*.64+b*.36);
        diffuseColor.rgb*=.94+.11*a+.23*ripple;
        diffuseColor.rgb+=vec3(.023,.037,.038)*ripple;
      `);
  };
  return material;
}

export function setPalaceWaveTime(seconds) {
  waveClock.value=seconds;
}
