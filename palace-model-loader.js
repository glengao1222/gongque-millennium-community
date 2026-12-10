// Both palace chapters load local GLBs through the same Meshopt pipeline.
export async function createPalaceModelLoader() {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import('./vendor/addons/loaders/GLTFLoader.js'),
    import('./vendor/meshopt_decoder.js')
  ]);
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}
