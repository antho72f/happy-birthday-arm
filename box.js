import * as THREE from 'three';

export function createBox(scene, collision, {
    x, y, z, width, height, depth,
    material, castShadow = true, solid = true
}) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth), material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    scene.add(mesh);

    collision.register(mesh, solid);   
    return mesh;
}