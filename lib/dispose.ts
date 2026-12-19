import * as THREE from "three";

/** Frees GPU memory held by everything inside a scene. */
export function disposeScene(scene: THREE.Scene) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (!mat) return;
    (Array.isArray(mat) ? mat : [mat]).forEach((x) => {
      const any = x as THREE.MeshStandardMaterial;
      any.map?.dispose();
      any.bumpMap?.dispose();
      x.dispose();
    });
  });
}
