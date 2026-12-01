import * as THREE from 'three';

const textureUrls = {
  brick: '/models/Brick.png',
  glass: '/models/Glass.png',
  iron: '/models/Iron.png',
  light: '/models/Flash.png',
  mana: '/models/Magic.png',
  sand: '/models/Sand.png',
  stone: '/models/Stone.png',
  water: '/models/Water.png',
  wood: '/models/Wood.png',
  grass: '/models/Grass.png',
};

const loadedTextures = {};
const pendingTextures = {};

export const getBlockTexture = (material) => {
  if (!textureUrls[material]) return null;
  const cached = loadedTextures[material];
  if (cached === false) return null;
  if (cached?.image?.naturalWidth > 0) return cached;
  if (!pendingTextures[material]) {
    pendingTextures[material] = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      textureUrls[material],
      (texture) => {
        if (!texture.image || texture.image.naturalWidth === 0) {
          loadedTextures[material] = false;
          return;
        }
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.needsUpdate = true;
        loadedTextures[material] = texture;
      },
      undefined,
      () => {
        loadedTextures[material] = false;
      },
    );
  }
  return null;
};
