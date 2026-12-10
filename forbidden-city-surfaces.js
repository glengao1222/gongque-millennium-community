import * as T from './vendor/three.module.js';

// Work in scene units so roof detail has the same pitch across the imported groups.
function finishArchitecture(material, tileReference, facadeReference) {
  const useFacade = material.name === 'Palace red timber';
  material.onBeforeCompile = shader => {
    shader.uniforms.palaceTiles = {value:tileReference};
    shader.uniforms.palaceFacade = {value:facadeReference};
    shader.uniforms.palaceFacadeWeight = {value:useFacade ? .45 : 0};
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 palacePosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\npalacePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 palacePosition;\nuniform sampler2D palaceTiles, palaceFacade;\nuniform float palaceFacadeWeight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 dx = dFdx(palacePosition), dy = dFdy(palacePosition);
        vec3 face = normalize(cross(dx, dy));
        vec3 original = diffuseColor.rgb;
        float slope = abs(face.y);
        float amber = smoothstep(.018, .075, original.r - original.g)
                    * smoothstep(.015, .062, original.g - original.b);
        float tiles = amber * smoothstep(.14,.30,slope) * (1. - smoothstep(.94, .995, slope));
        float across = abs(face.x) > abs(face.z) ? palacePosition.z : palacePosition.x;
        float along = abs(face.x) > abs(face.z) ? palacePosition.x : palacePosition.z;
        float ribs = across * 10.;
        float courses = along * 7.;
        float rib = cos(ribs * 6.283185) * (1. - smoothstep(.24,.75,fwidth(ribs)));
        float seam = (1. - smoothstep(.03,.1,abs(fract(courses)-.5))) * (1. - smoothstep(.22,.8,fwidth(courses)));
        vec3 glazedTile = mix(original, vec3(.52,.274,.087), .42);
        vec3 tileSample = texture2D(palaceTiles, vec2(across * .43, along * .58)).rgb;
        float tileTone = dot(tileSample,vec3(.299,.587,.114));
        diffuseColor.rgb = mix(original,glazedTile * (.85 + .42 * tileTone + .15 * rib - .1 * seam),tiles);
        float wallFace = (1. - smoothstep(.07,.30,slope)) * palaceFacadeWeight;
        vec2 facadeUV = vec2(.02 + .46 * fract(across * .55),
                             .26 + .23 * fract(palacePosition.y * 1.05));
        diffuseColor.rgb = mix(diffuseColor.rgb,texture2D(palaceFacade,facadeUV).rgb,wallFace);
        float darkFace = (1. - smoothstep(.028,.085,max(max(original.r,original.g),original.b)))
                       * (1. - smoothstep(.2,.5,slope));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(original,vec3(.125,.076,.052),.6), darkFace);
      `);
  };
  material.customProgramCacheKey = () => 'forbidden-city-architecture-v2';
}

export async function finishPalaceExterior(content, parser, origin, scale) {
  // The crop follows the outer banks of the rectangular palace moat.
  const limits = [-640, 245, -3179, -2042];
  const [west,east] = limits.slice(0,2).map(x => (x-origin.x)*scale);
  const [north,south] = limits.slice(2).map(z => (z-origin.z)*scale);
  const planes = [
    new T.Plane(new T.Vector3(1,0,0),-west), new T.Plane(new T.Vector3(-1,0,0),east),
    new T.Plane(new T.Vector3(0,0,1),-north), new T.Plane(new T.Vector3(0,0,-1),south)
  ];
  const textureLoader = new T.TextureLoader();
  const [tileReference,facadeReference] = await Promise.all([
    textureLoader.loadAsync('./assets/forbidden-city-reference-tiles.jpg'),
    textureLoader.loadAsync('./assets/forbidden-city-reference-facade.jpg')
  ]);
  tileReference.colorSpace = T.SRGBColorSpace;
  tileReference.wrapS = tileReference.wrapT = T.RepeatWrapping;
  tileReference.anisotropy = 4;
  facadeReference.colorSpace = T.SRGBColorSpace;
  const finishes = new Map();
  content.traverse(object => {
    if (!object.isMesh) return;
    // Multi-primitive nodes have their source node index on the containing group.
    const index = parser.associations.get(object)?.nodes ?? parser.associations.get(object.parent)?.nodes;
    const architecture = index >= 726;
    const apply = source => {
      let variants = finishes.get(source);
      if (!variants) {
        variants = new Map();
        finishes.set(source, variants);
      }
      if (!variants.has(architecture)) {
        const material = source.clone();
        material.clippingPlanes = planes;
        material.clipShadows = true;
        if (architecture) finishArchitecture(material,tileReference,facadeReference);
        variants.set(architecture, material);
      }
      return variants.get(architecture);
    };
    object.material = Array.isArray(object.material) ? object.material.map(apply) : apply(object.material);
  });
}

// South-facing terrace wings sampled from the three surfaces in the GLB.
// Keep the wide central stair approach open at each level.
export function buildTaiheBalustrades(origin, scale) {
  const rails = new T.Group();
  rails.name = 'Taihe Hall south terrace balustrades';
  rails.position.copy(origin).multiplyScalar(-scale);
  rails.scale.setScalar(scale);
  const stone = new T.MeshStandardMaterial({color:0xc6bda9,roughness:.83});
  const cube = new T.BoxGeometry(1,1,1);
  const part = (x,y,z,w,h,d) => {
    const mesh = new T.Mesh(cube,stone);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rails.add(mesh);
  };
  const runs = [
    [7.9,-2475.8,-245,-228,-154,-139],
    [5.8,-2470.8,-251,-236,-150,-132],
    [3.7,-2465.8,-257,-240,-147,-126]
  ];
  for (const [y,z,leftStart,leftEnd,rightStart,rightEnd] of runs) {
    for (const [start,end] of [[leftStart,leftEnd],[rightStart,rightEnd]]) {
      const bays = Math.round((end-start)/2.8);
      const bay = (end-start)/bays;
      const middle = (start+end)/2;
      part(middle,y+.18,z,end-start,.30,.40);
      part(middle,y+1.06,z,end-start,.20,.36);
      for (let i=0;i<=bays;i++) {
        const x = start+i*bay;
        part(x,y+.67,z,.42,1.32,.43);
        part(x,y+1.32,z,.54,.16,.52);
        if (i<bays) part(x+bay/2,y+.60,z,bay-.59,.48,.21);
      }
    }
  }
  return rails;
}
