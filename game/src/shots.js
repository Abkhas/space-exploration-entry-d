// shots.js — the four judged framings. Each shot pins the camera, the
// ship pose, and the HUD mode. The canonical save state never changes;
// only the viewpoint does.

export const SHOTS = ['cover', 'decision', 'ledger', 'discovery'];

export function applyShot(world, mode) {
  const { camera, ship, derelict } = world;
  derelict.visible = false;
  ship.position.set(0, 0.2, 0);
  ship.rotation.set(0, 0, 0.08);

  if (mode === 'cover') {
    camera.position.set(0, 1.6, 15);
    camera.lookAt(0, 0.4, -8);
  } else if (mode === 'decision') {
    // closer in, low over the arc: the choice reads mid-flight
    camera.position.set(1.5, 0.2, 11.5);
    camera.lookAt(-3, 0.2, -9);
    ship.position.set(0.6, 0.1, 0);
    ship.rotation.z = 0.22;
  } else if (mode === 'ledger') {
    // pulled back; the scene is the backdrop, the ledger is the proof
    camera.position.set(0, 2.4, 18);
    camera.lookAt(0, 0, -8);
  } else if (mode === 'discovery') {
    // alongside the derelict: ship noses at K-7's broken hull, both readable
    derelict.visible = true;
    ship.position.set(-7.0, -1.8, -0.5);
    ship.rotation.set(0, -0.15, -0.05);
    camera.position.set(-3.5, 0.8, 6.5);
    camera.lookAt(-5.2, -2.4, -2);
  }
}
