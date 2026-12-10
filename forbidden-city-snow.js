// Preserve the underlying stone and tile textures where the snow is thin.
export function createPalaceSnow() {
  const amount={value:0};
  const finished=new WeakSet();
  function apply(material, gradeArchitecture=false) {
    if (finished.has(material) || !material.isMeshStandardMaterial) return;
    finished.add(material);
    const prepare=material.onBeforeCompile;
    const cacheKey=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>cacheKey+'|palace-snow:'+Number(gradeArchitecture);
    material.onBeforeCompile=(shader,renderer)=>{
      prepare.call(material,shader,renderer);
      shader.uniforms.palaceSnow=amount;
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\nvarying vec3 snowPosition;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vec4 snowVertex=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            snowVertex=instanceMatrix*snowVertex;
          #endif
          snowPosition=(modelMatrix*snowVertex).xyz;`);
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>',`#include <common>
          uniform float palaceSnow;
          varying vec3 snowPosition;
          float snowHash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
          float snowNoise(vec2 p) {
            vec2 i=floor(p), f=fract(p);
            f=f*f*(3.-2.*f);
            return mix(mix(snowHash(i),snowHash(i+vec2(1.,0.)),f.x),
              mix(snowHash(i+vec2(0.,1.)),snowHash(i+1.),f.x),f.y);
          }`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          ${gradeArchitecture ? `
          vec3 pigment=diffuseColor.rgb;
          float cinnabar=smoothstep(.12,.48,pigment.r-max(pigment.g,pigment.b)*1.85);
          float blue=smoothstep(.09,.42,pigment.b-max(pigment.r,pigment.g)*1.55);
          diffuseColor.rgb=mix(pigment,pigment*vec3(.69,1.12,1.02),cinnabar*.62);
          diffuseColor.rgb=mix(diffuseColor.rgb,pigment*vec3(1.13,1.45,.61),blue*.66);
          ` : ''}
          if (palaceSnow>0.) {
            // Geometric slope keeps grout and normal-map detail from punching holes in snow.
            float up=inverseTransformDirection(nonPerturbedNormal,viewMatrix).y;
            float coverageNoise=.68*snowNoise(snowPosition.xz*.66)+.32*snowNoise(snowPosition.xz*4.2);
            float layer=smoothstep(.19,.64,up) * mix(.45,.98,smoothstep(.24,.72,coverageNoise));
            vec3 snowTint=mix(vec3(.69,.76,.83),vec3(.93,.96,1.),coverageNoise);
            diffuseColor.rgb=mix(diffuseColor.rgb,snowTint,palaceSnow*layer);
          }`);
    };
    material.needsUpdate=true;
  }
  return {apply,set(season){amount.value=season===3?1:0;}};
}
