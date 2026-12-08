import * as THREE from 'three';
import {
  createAubussonTapestryTextures,
  createContactShadowTexture,
  createSheetMusicTexture,
  createTapestryShawlTexture,
  createWeinbachLogoTexture,
} from './textures';

export interface SalonMaterials {
  mahogany: THREE.MeshStandardMaterial;
  carvedWalnut: THREE.MeshStandardMaterial;
  darkEbonyWalnut: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  aubussonDamask: THREE.MeshStandardMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
}

export function createSalonMaterials(maxAnisotropy = 8): SalonMaterials {
  const tapestryTex = createAubussonTapestryTextures(maxAnisotropy);
  const shadowTex = createContactShadowTexture();

  return {
    mahogany: new THREE.MeshStandardMaterial({
      color: 0x4f2014,
      roughness: 0.2,
      metalness: 0.14,
    }),
    carvedWalnut: new THREE.MeshStandardMaterial({
      color: 0x5c2c18,
      roughness: 0.28,
      metalness: 0.12,
    }),
    darkEbonyWalnut: new THREE.MeshStandardMaterial({
      color: 0x1b120e,
      roughness: 0.28,
      metalness: 0.16,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xdcb35c,
      roughness: 0.18,
      metalness: 0.92,
    }),
    aubussonDamask: new THREE.MeshStandardMaterial({
      map: tapestryTex.map,
      bumpMap: tapestryTex.bumpMap,
      bumpScale: 0.009,
      roughness: 0.7,
      metalness: 0.02,
    }),
    contactShadowMat: new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  };
}

export function addContactShadow(
  parent: THREE.Object3D,
  mats: SalonMaterials,
  width: number,
  depth: number,
  x = 0,
  z = 0
): void {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, 0.008, z);
  parent.add(shadow);
}

export function createCabrioleLegMesh(
  material: THREE.Material,
  height = 0.41,
  topRadius = 0.032
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, height, 0),
    new THREE.Vector3(0.028, height * 0.72, 0.028),
    new THREE.Vector3(-0.012, height * 0.32, -0.012),
    new THREE.Vector3(0.016, 0.025, 0.016),
    new THREE.Vector3(0.022, 0, 0.022),
  ]);
  const geo = new THREE.TubeGeometry(curve, 18, topRadius * 0.72, 10, false);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;

  const knee = new THREE.Mesh(new THREE.SphereGeometry(topRadius * 1.15, 10, 8), material);
  knee.scale.set(1.1, 1.35, 1.1);
  knee.position.set(0.022, height * 0.76, 0.022);
  mesh.add(knee);

  const footScroll = new THREE.Mesh(new THREE.SphereGeometry(topRadius * 0.85, 10, 8), material);
  footScroll.position.set(0.022, 0.022, 0.022);
  mesh.add(footScroll);

  return mesh;
}

export function createLouisXVChair(
  x: number,
  z: number,
  rotY: number,
  exhibitId: string,
  mats: SalonMaterials,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const chair = new THREE.Group();
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;

  addContactShadow(chair, mats, 0.92, 0.88);

  const seatShape = new THREE.Shape();
  seatShape.moveTo(-0.31, -0.24);
  seatShape.quadraticCurveTo(0, -0.28, 0.31, -0.24);
  seatShape.quadraticCurveTo(0.35, 0, 0.3, 0.25);
  seatShape.quadraticCurveTo(0, 0.31, -0.3, 0.25);
  seatShape.quadraticCurveTo(-0.35, 0, -0.31, -0.24);

  const railGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  railGeo.rotateX(Math.PI / 2);
  const railMesh = new THREE.Mesh(railGeo, mats.carvedWalnut);
  railMesh.position.y = 0.43;
  railMesh.castShadow = true;
  chair.add(railMesh);

  const cushionGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.028,
    bevelThickness: 0.032,
  });
  cushionGeo.rotateX(Math.PI / 2);
  const seatCushion = new THREE.Mesh(cushionGeo, mats.aubussonDamask);
  seatCushion.position.y = 0.505;
  seatCushion.scale.set(0.96, 1, 0.96);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  chair.add(seatCushion);

  const legConfigs: [number, number, number][] = [
    [-0.28, 0.23, 0.2],
    [0.28, 0.23, -1.7],
    [-0.27, -0.22, 1.5],
    [0.27, -0.22, 3.0],
  ];
  legConfigs.forEach(([lx, lz, lRot]) => {
    const leg = createCabrioleLegMesh(mats.carvedWalnut, 0.41, 0.03);
    leg.position.set(lx, 0, lz);
    leg.rotation.y = lRot;
    chair.add(leg);
  });

  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.48, -0.24);
  backGroup.rotation.x = -0.14;

  const backShape = new THREE.Shape();
  backShape.moveTo(-0.23, 0.05);
  backShape.bezierCurveTo(-0.31, 0.22, -0.29, 0.46, -0.11, 0.54);
  backShape.quadraticCurveTo(0, 0.59, 0.11, 0.54);
  backShape.bezierCurveTo(0.29, 0.46, 0.31, 0.22, 0.23, 0.05);
  backShape.quadraticCurveTo(0, 0.02, -0.23, 0.05);

  const backFrameGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.016,
  });
  const backFrame = new THREE.Mesh(backFrameGeo, mats.carvedWalnut);
  backFrame.position.z = -0.022;
  backFrame.castShadow = true;
  backGroup.add(backFrame);

  const crest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.038, 1), mats.carvedWalnut);
  crest.scale.set(1.5, 0.85, 0.7);
  crest.position.set(0, 0.585, 0);
  backGroup.add(crest);

  const backPadGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.052,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.024,
  });
  const backPad = new THREE.Mesh(backPadGeo, mats.aubussonDamask);
  backPad.scale.set(0.87, 0.87, 1);
  backPad.position.set(0, 0.038, -0.012);
  backPad.castShadow = true;
  backGroup.add(backPad);

  [-0.21, 0.21].forEach((sx) => {
    const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.14, 10), mats.carvedWalnut);
    stile.position.set(sx, 0.03, 0);
    backGroup.add(stile);
  });

  chair.add(backGroup);

  [-1, 1].forEach((side) => {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.26, 0.72, -0.24),
      new THREE.Vector3(side * 0.33, 0.69, -0.05),
      new THREE.Vector3(side * 0.32, 0.66, 0.16),
      new THREE.Vector3(side * 0.29, 0.45, 0.21),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.021, 10, false), mats.carvedWalnut);
    armTube.castShadow = true;
    chair.add(armTube);

    const padCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.29, 0.715, -0.14),
      new THREE.Vector3(side * 0.325, 0.695, -0.02),
      new THREE.Vector3(side * 0.32, 0.675, 0.1),
    ]);
    const armPad = new THREE.Mesh(new THREE.TubeGeometry(padCurve, 12, 0.029, 10, false), mats.aubussonDamask);
    armPad.scale.set(1.25, 0.75, 1);
    chair.add(armPad);
  });

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.12, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.54;
  registerInteractive(hitBox, exhibitId);
  chair.add(hitBox);

  return chair;
}

export function createLouisXVSettee(
  x: number,
  z: number,
  rotY: number,
  exhibitId: string,
  mats: SalonMaterials,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const settee = new THREE.Group();
  settee.position.set(x, 0, z);
  settee.rotation.y = rotY;

  addContactShadow(settee, mats, 1.95, 0.96);

  const wHalf = 0.78;
  const seatShape = new THREE.Shape();
  seatShape.moveTo(-wHalf, -0.26);
  seatShape.quadraticCurveTo(0, -0.3, wHalf, -0.26);
  seatShape.quadraticCurveTo(wHalf + 0.05, 0, wHalf - 0.02, 0.27);
  seatShape.quadraticCurveTo(0, 0.33, -wHalf + 0.02, 0.27);
  seatShape.quadraticCurveTo(-wHalf - 0.05, 0, -wHalf, -0.26);

  const railGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  railGeo.rotateX(Math.PI / 2);
  const railMesh = new THREE.Mesh(railGeo, mats.carvedWalnut);
  railMesh.position.y = 0.43;
  railMesh.castShadow = true;
  settee.add(railMesh);

  const cushionGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.032,
  });
  cushionGeo.rotateX(Math.PI / 2);
  const seatCushion = new THREE.Mesh(cushionGeo, mats.aubussonDamask);
  seatCushion.position.y = 0.508;
  seatCushion.scale.set(0.97, 1, 0.96);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  settee.add(seatCushion);

  const legs: [number, number, number][] = [
    [-0.72, 0.25, 0.2],
    [0, 0.28, 0],
    [0.72, 0.25, -1.7],
    [-0.71, -0.24, 1.5],
    [0, -0.26, 3.1],
    [0.71, -0.24, 3.0],
  ];
  legs.forEach(([lx, lz, lRot]) => {
    const leg = createCabrioleLegMesh(mats.carvedWalnut, 0.41, 0.031);
    leg.position.set(lx, 0, lz);
    leg.rotation.y = lRot;
    settee.add(leg);
  });

  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.48, -0.26);
  backGroup.rotation.x = -0.13;

  const backShape = new THREE.Shape();
  backShape.moveTo(-0.72, 0.05);
  backShape.bezierCurveTo(-0.78, 0.24, -0.74, 0.48, -0.4, 0.56);
  backShape.quadraticCurveTo(-0.2, 0.59, 0, 0.51);
  backShape.quadraticCurveTo(0.2, 0.59, 0.4, 0.56);
  backShape.bezierCurveTo(0.74, 0.48, 0.78, 0.24, 0.72, 0.05);
  backShape.quadraticCurveTo(0, 0.02, -0.72, 0.05);

  const backFrameGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.016,
  });
  const backFrame = new THREE.Mesh(backFrameGeo, mats.carvedWalnut);
  backFrame.position.z = -0.022;
  backFrame.castShadow = true;
  backGroup.add(backFrame);

  const backPadGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.052,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.022,
    bevelThickness: 0.024,
  });
  const backPad = new THREE.Mesh(backPadGeo, mats.aubussonDamask);
  backPad.scale.set(0.93, 0.87, 1);
  backPad.position.set(0, 0.038, -0.012);
  backGroup.add(backPad);

  settee.add(backGroup);

  [-1, 1].forEach((side) => {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.73, 0.72, -0.25),
      new THREE.Vector3(side * 0.8, 0.69, -0.05),
      new THREE.Vector3(side * 0.79, 0.66, 0.17),
      new THREE.Vector3(side * 0.75, 0.45, 0.22),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.022, 10, false), mats.carvedWalnut);
    armTube.castShadow = true;
    settee.add(armTube);

    const padCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.76, 0.715, -0.14),
      new THREE.Vector3(side * 0.795, 0.695, -0.02),
      new THREE.Vector3(side * 0.79, 0.675, 0.1),
    ]);
    const armPad = new THREE.Mesh(new THREE.TubeGeometry(padCurve, 12, 0.029, 10, false), mats.aubussonDamask);
    armPad.scale.set(1.25, 0.75, 1);
    settee.add(armPad);
  });

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.12, 0.78), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.55;
  registerInteractive(hitBox, exhibitId);
  settee.add(hitBox);

  return settee;
}

export function buildWeinbachGrandPiano(
  x: number,
  z: number,
  rotY: number,
  mats: SalonMaterials,
  isSoftwareGl: boolean,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const pianoGroup = new THREE.Group();
  pianoGroup.position.set(x, 0, z);
  pianoGroup.rotation.y = rotY;

  addContactShadow(pianoGroup, mats, 2.7, 2.1, 0, 0.15);

  const rimShape = new THREE.Shape();
  rimShape.moveTo(-1.15, -0.68);
  rimShape.lineTo(1.15, -0.68);
  rimShape.lineTo(1.15, 0.15);
  rimShape.bezierCurveTo(1.15, 0.72, 0.45, 0.88, -0.15, 0.65);
  rimShape.bezierCurveTo(-0.65, 0.46, -1.15, 0.55, -1.15, 0.05);
  rimShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  bodyGeo.rotateX(Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.mahogany);
  bodyMesh.position.y = 0.98;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  pianoGroup.add(bodyMesh);

  const soundboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.02, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xba8d43, metalness: 0.72, roughness: 0.28 })
  );
  soundboard.position.set(0, 0.95, -0.05);
  pianoGroup.add(soundboard);

  const lidMesh = new THREE.Mesh(bodyGeo, mats.mahogany);
  lidMesh.position.set(-0.02, 1.03, -0.02);
  lidMesh.rotation.z = -0.34;
  lidMesh.castShadow = true;
  pianoGroup.add(lidMesh);

  const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.86, 12), mats.mahogany);
  propStick.position.set(0.84, 1.38, -0.35);
  propStick.rotation.z = 0.16;
  pianoGroup.add(propStick);

  // Music desk & open chamber sheet music
  const musicDesk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.022), mats.mahogany);
  musicDesk.position.set(0, 1.06, 0.46);
  musicDesk.rotation.x = -0.26;
  pianoGroup.add(musicDesk);

  const sheetMusic = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.24),
    new THREE.MeshStandardMaterial({ map: createSheetMusicTexture(), roughness: 0.75 })
  );
  sheetMusic.position.set(0, 1.07, 0.475);
  sheetMusic.rotation.x = -0.26;
  pianoGroup.add(sheetMusic);

  const keybed = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 0.28), mats.mahogany);
  keybed.position.set(0, 0.74, 0.68);
  keybed.castShadow = true;
  pianoGroup.add(keybed);

  const whiteKeys = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.03, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.22 })
  );
  whiteKeys.position.set(0, 0.79, 0.72);
  pianoGroup.add(whiteKeys);

  const blackKeyMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.3 });
  for (let k = -24; k <= 24; k++) {
    const mod = ((k % 7) + 7) % 7;
    if (mod === 2 || mod === 6) continue;
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.095), blackKeyMat);
    bk.position.set(k * 0.041, 0.81, 0.685);
    pianoGroup.add(bk);
  }

  const fallboard = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.11, 0.04), mats.mahogany);
  fallboard.position.set(0, 0.85, 0.63);
  pianoGroup.add(fallboard);

  const logoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.11),
    new THREE.MeshBasicMaterial({ map: createWeinbachLogoTexture(), transparent: true })
  );
  logoPlane.position.set(0, 0.85, 0.652);
  pianoGroup.add(logoPlane);

  const legPositions: [number, number, number][] = [
    [-0.98, 0.36, 0.56],
    [0.98, 0.36, 0.56],
    [-0.45, 0.36, -0.52],
  ];
  for (const [lx, ly, lz] of legPositions) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.042, 0.72, 4), mats.mahogany);
    leg.position.set(lx, ly, lz);
    leg.rotation.y = Math.PI / 4;
    leg.castShadow = true;
    pianoGroup.add(leg);

    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.04, 12), mats.brass);
    caster.position.set(lx, 0.02, lz);
    pianoGroup.add(caster);
  }

  const lyre = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.06), mats.mahogany);
  lyre.position.set(0, 0.38, 0.42);
  pianoGroup.add(lyre);

  [-0.06, 0, 0.06].forEach((px) => {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.018, 0.12), mats.brass);
    pedal.position.set(px, 0.09, 0.48);
    pianoGroup.add(pedal);
  });

  // Leather Piano Bench
  const benchGroup = new THREE.Group();
  benchGroup.position.set(0, 0, 1.08);
  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.09, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.4 })
  );
  cushion.position.y = 0.51;
  cushion.castShadow = true;
  benchGroup.add(cushion);

  [
    [-0.36, 0.16],
    [0.36, 0.16],
    [-0.36, -0.16],
    [0.36, -0.16],
  ].forEach(([bx, bz]) => {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.48, 0.055), mats.darkEbonyWalnut);
    bLeg.position.set(bx, 0.24, bz);
    bLeg.castShadow = true;
    benchGroup.add(bLeg);
  });
  pianoGroup.add(benchGroup);

  // Cut-Glass Vase with White & Cream Roses
  const vaseGroup = new THREE.Group();
  vaseGroup.position.set(-0.28, 1.02, 0.38);
  const glassVase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.055, 0.24, 18),
    new THREE.MeshPhysicalMaterial({
      color: 0xdff2ea,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.5 : 0.9,
      depthWrite: false,
    })
  );
  glassVase.position.y = 0.12;
  glassVase.renderOrder = 2;
  vaseGroup.add(glassVase);

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2d4a26, roughness: 0.7 });
  const roseWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf6eb, roughness: 0.42 });
  const roseCreamMat = new THREE.MeshStandardMaterial({ color: 0xf2dfc1, roughness: 0.42 });

  for (let f = 0; f < 16; f++) {
    const angle = (f / 16) * Math.PI * 2;
    const rad = 0.04 + (f % 3) * 0.045;
    const h = 0.26 + (f % 4) * 0.045;

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), foliageMat);
    leaf.scale.set(1.3, 0.5, 0.8);
    leaf.position.set(Math.cos(angle) * rad, h - 0.03, Math.sin(angle) * rad);
    vaseGroup.add(leaf);

    const rose = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.042, 1),
      f % 2 === 0 ? roseWhiteMat : roseCreamMat
    );
    rose.position.set(Math.cos(angle) * (rad * 1.15), h, Math.sin(angle) * (rad * 1.15));
    vaseGroup.add(rose);
  }
  pianoGroup.add(vaseGroup);

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.75, 1.85), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.set(0, 0.88, 0.22);
  registerInteractive(hitBox, 'weinbach-piano');
  pianoGroup.add(hitBox);

  return pianoGroup;
}

export function buildTapestryTableAndMarigolds(
  x: number,
  z: number,
  mats: SalonMaterials,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const tableGroup = new THREE.Group();
  tableGroup.position.set(x, 0, z);

  addContactShadow(tableGroup, mats, 1.18, 1.18);

  const tabletop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.045, 28), mats.carvedWalnut);
  tabletop.position.y = 0.78;
  tabletop.castShadow = true;
  tableGroup.add(tabletop);

  const shawlMat = new THREE.MeshStandardMaterial({
    map: createTapestryShawlTexture(),
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const shawlTop = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.02, 28), shawlMat);
  shawlTop.position.y = 0.805;
  tableGroup.add(shawlTop);

  // Flowing side drapes
  [-0.45, 0.45].forEach((sx) => {
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.74, 0.64), shawlMat);
    drape.position.set(sx, 0.43, 0);
    drape.rotation.z = sx > 0 ? -0.05 : 0.05;
    drape.castShadow = true;
    tableGroup.add(drape);
  });

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = createCabrioleLegMesh(mats.carvedWalnut, 0.76, 0.026);
    leg.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
    leg.rotation.y = a;
    tableGroup.add(leg);
  }

  const stretcher1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.024, 0.03), mats.carvedWalnut);
  stretcher1.position.y = 0.22;
  stretcher1.rotation.y = Math.PI / 4;
  const stretcher2 = stretcher1.clone();
  stretcher2.rotation.y = -Math.PI / 4;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), mats.carvedWalnut);
  finial.position.y = 0.25;
  tableGroup.add(stretcher1, stretcher2, finial);

  const urnMat = new THREE.MeshStandardMaterial({ color: 0x202624, roughness: 0.36, metalness: 0.58 });
  const planterBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.13, 0.22, 20), urnMat);
  planterBowl.position.y = 0.94;
  planterBowl.castShadow = true;
  tableGroup.add(planterBowl);

  const planterFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.09, 16), urnMat);
  planterFoot.position.y = 0.83;
  tableGroup.add(planterFoot);

  const orangeFlowerMat = new THREE.MeshStandardMaterial({ color: 0xe67324, roughness: 0.55 });
  const yellowFlowerMat = new THREE.MeshStandardMaterial({ color: 0xf2b938, roughness: 0.55 });
  const greenLeafMat = new THREE.MeshStandardMaterial({ color: 0x38522b, roughness: 0.7 });

  for (let b = 0; b < 34; b++) {
    const theta = (b / 34) * Math.PI * 2 * 2.5;
    const r = 0.05 + (b % 5) * 0.048;
    const y = 1.06 + Math.cos(r * 5) * 0.11;
    const blossom = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.036, 0),
      b % 3 === 0 ? greenLeafMat : b % 2 === 0 ? orangeFlowerMat : yellowFlowerMat
    );
    blossom.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    tableGroup.add(blossom);
  }

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.32, 1.05), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.66;
  registerInteractive(hitBox, 'historical-mural');
  tableGroup.add(hitBox);

  return tableGroup;
}

export function buildKeroseneLampTable(
  x: number,
  z: number,
  mats: SalonMaterials,
  isSoftwareGl: boolean,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const lampTableGroup = new THREE.Group();
  lampTableGroup.position.set(x, 0, z);

  addContactShadow(lampTableGroup, mats, 0.92, 0.92);

  const ochreClothMat = new THREE.MeshStandardMaterial({
    color: 0xc29338,
    roughness: 0.78,
  });
  const drapedTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.78, 24), ochreClothMat);
  drapedTable.position.y = 0.39;
  drapedTable.castShadow = true;
  lampTableGroup.add(drapedTable);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.14, 18), mats.brass);
  lampBase.position.y = 0.85;
  lampTableGroup.add(lampBase);

  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.24, 14), mats.brass);
  lampStem.position.y = 1.02;
  lampTableGroup.add(lampStem);

  const oilFont = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), mats.brass);
  oilFont.scale.set(1, 0.75, 1);
  oilFont.position.y = 1.16;
  lampTableGroup.add(oilFont);

  const glassChimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.052, 0.32, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.45 : 0.85,
      depthWrite: false,
    })
  );
  glassChimney.position.y = 1.38;
  glassChimney.renderOrder = 2;
  lampTableGroup.add(glassChimney);

  const lampGlow = new THREE.PointLight(0xffb74d, 2.2, 4.2, 1.7);
  lampGlow.position.set(0, 1.32, 0);
  lampTableGroup.add(lampGlow);

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.55, 0.75), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.78;
  registerInteractive(hitBox, 'gallery-wall');
  lampTableGroup.add(hitBox);

  return lampTableGroup;
}

export function buildSamovarConsoleEnsemble(
  x: number,
  z: number,
  mats: SalonMaterials,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const samovarGroup = new THREE.Group();
  samovarGroup.position.set(x, 0, z);

  addContactShadow(samovarGroup, mats, 1.78, 1.05);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.055, 0.8), mats.darkEbonyWalnut);
  tableTop.position.y = 0.83;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  samovarGroup.add(tableTop);

  const subTop = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.03, 0.72), mats.darkEbonyWalnut);
  subTop.position.y = 0.795;
  samovarGroup.add(subTop);

  const frontApron = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.13, 0.045), mats.darkEbonyWalnut);
  frontApron.position.set(0, 0.725, -0.32);
  frontApron.castShadow = true;
  samovarGroup.add(frontApron);

  const backApron = frontApron.clone();
  backApron.position.z = 0.32;
  samovarGroup.add(backApron);

  [-0.42, 0, 0.42].forEach((rx) => {
    const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), mats.darkEbonyWalnut);
    rosette.scale.set(1.3, 1.1, 0.5);
    rosette.position.set(rx, 0.725, -0.345);
    samovarGroup.add(rosette);
  });

  [
    [-0.64, -0.31],
    [0.64, -0.31],
    [-0.64, 0.31],
    [0.64, 0.31],
  ].forEach(([lx, lz]) => {
    const leg = createCabrioleLegMesh(mats.darkEbonyWalnut, 0.78, 0.042);
    leg.position.set(lx, 0, lz);
    leg.rotation.y = Math.atan2(lx, lz);
    samovarGroup.add(leg);

    [0.24, 0.52].forEach((ry) => {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.012, 8, 16), mats.darkEbonyWalnut);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(lx, ry, lz);
      samovarGroup.add(collar);
    });
  });

  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 0.52), mats.darkEbonyWalnut);
  lowerShelf.position.y = 0.22;
  lowerShelf.castShadow = true;
  samovarGroup.add(lowerShelf);

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.44), mats.brass);
  tray.position.set(-0.08, 0.867, 0);
  tray.castShadow = true;
  samovarGroup.add(tray);

  const samovarPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.11, 0.04),
    new THREE.Vector2(0.055, 0.09),
    new THREE.Vector2(0.13, 0.17),
    new THREE.Vector2(0.165, 0.28),
    new THREE.Vector2(0.145, 0.38),
    new THREE.Vector2(0.105, 0.43),
    new THREE.Vector2(0.125, 0.46),
    new THREE.Vector2(0.055, 0.51),
    new THREE.Vector2(0.068, 0.54),
    new THREE.Vector2(0.0, 0.54),
  ];
  const samovarGeo = new THREE.LatheGeometry(samovarPoints, 32);
  const samovarBody = new THREE.Mesh(samovarGeo, mats.brass);
  samovarBody.position.set(-0.18, 0.876, 0);
  samovarBody.castShadow = true;
  samovarGroup.add(samovarBody);

  [-1, 1].forEach((side) => {
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, 1.24, side * 0.14),
      new THREE.Vector3(-0.18, 1.26, side * 0.22),
      new THREE.Vector3(-0.18, 1.14, side * 0.22),
      new THREE.Vector3(-0.18, 1.12, side * 0.15),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 14, 0.011, 8, false), mats.brass);
    samovarGroup.add(handle);
  });

  const spigot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.13, 12), mats.brass);
  spigot.rotation.z = Math.PI / 2;
  spigot.position.set(-0.01, 1.05, 0);
  samovarGroup.add(spigot);

  const tapNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.045, 10), mats.brass);
  tapNozzle.position.set(0.045, 1.03, 0);
  samovarGroup.add(tapNozzle);

  const tapKey = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.014, 0.014), mats.brass);
  tapKey.position.set(0.01, 1.08, 0);
  samovarGroup.add(tapKey);

  const bowlPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.055, 0.0),
    new THREE.Vector2(0.075, 0.03),
    new THREE.Vector2(0.095, 0.075),
    new THREE.Vector2(0.088, 0.075),
    new THREE.Vector2(0.068, 0.032),
    new THREE.Vector2(0.0, 0.025),
  ];
  const dripBowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPoints, 24), mats.brass);
  dripBowl.position.set(0.07, 0.876, 0);
  dripBowl.castShadow = true;
  samovarGroup.add(dripBowl);

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.55, 0.96), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.78;
  registerInteractive(hitBox, 'brass-samovar');
  samovarGroup.add(hitBox);

  return samovarGroup;
}

// =============================================================================
// HALL II BUILDERS — MERANI PYRAMID, MONITORS, WARDROBE, CANDLE STAND & BOOK TABLE
// =============================================================================

export interface AnimatedMeraniPyramid {
  group: THREE.Group;
  update: (timeSec: number) => void;
}

export function buildMeraniPyramidDisplay(
  x: number,
  z: number,
  mats: SalonMaterials,
  baseTexture: THREE.CanvasTexture,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): AnimatedMeraniPyramid {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  addContactShadow(group, mats, 1.55, 1.55);

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x101214,
    roughness: 0.45,
    metalness: 0.25,
  });

  // Central plinth column + flared black housing box (matching Image 1)
  const floorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.62), matteBlackMat);
  floorPlate.position.y = 0.02;
  group.add(floorPlate);

  const column = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.46), matteBlackMat);
  column.position.y = 0.48;
  column.castShadow = true;
  group.add(column);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.2, 1.18), matteBlackMat);
  deck.position.y = 1.02;
  deck.castShadow = true;
  group.add(deck);

  // Glowing 4-way holographic projection plate on deck top
  const projScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 1.06),
    new THREE.MeshBasicMaterial({ map: baseTexture })
  );
  projScreen.rotation.x = -Math.PI / 2;
  projScreen.position.y = 1.123;
  group.add(projScreen);

  // Inverted 4-sided truncated optical glass pyramid (Image 1 & Image 2)
  const pyramidGeo = new THREE.CylinderGeometry(0.66, 0.14, 0.54, 4, 1, true);
  const pyramidGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xaeeeff,
    roughness: 0.06,
    metalness: 0.12,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pyramidMesh = new THREE.Mesh(pyramidGeo, pyramidGlassMat);
  pyramidMesh.rotation.y = Math.PI / 4;
  pyramidMesh.position.y = 1.41;
  pyramidMesh.renderOrder = 3;
  group.add(pyramidMesh);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(pyramidGeo),
    new THREE.LineBasicMaterial({ color: 0x72e2ff, transparent: true, opacity: 0.55 })
  );
  edges.rotation.y = Math.PI / 4;
  edges.position.y = 1.41;
  group.add(edges);

  // Glowing 3D Articulated Galloping Horse ("Merani") suspended inside the pyramid
  const horseGroup = new THREE.Group();
  horseGroup.position.set(0, 1.44, 0);
  horseGroup.rotation.y = -0.35;

  const holoMat = new THREE.MeshStandardMaterial({
    color: 0x62f2ff,
    emissive: 0x26d8ff,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    transparent: true,
    opacity: 0.88,
  });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.19, 8, 12), holoMat);
  torso.rotation.z = Math.PI / 2;
  horseGroup.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.16, 10), holoMat);
  neck.position.set(0.11, 0.09, 0);
  neck.rotation.z = -0.55;
  horseGroup.add(neck);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.11, 8), holoMat);
  head.position.set(0.18, 0.13, 0);
  head.rotation.z = -1.85;
  horseGroup.add(head);

  // Flowing holographic mane & tail
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.015), holoMat);
  mane.position.set(0.08, 0.14, 0);
  mane.rotation.z = -0.45;
  horseGroup.add(mane);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.13, 0.03, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.15, 8), holoMat);
  tail.position.set(-0.07, -0.02, 0);
  tail.rotation.z = 1.2;
  tailPivot.add(tail);
  horseGroup.add(tailPivot);

  // 4 Articulated Legs
  const makeLeg = (lx: number, lz: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, -0.02, lz);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.01, 0.16, 8), holoMat);
    legMesh.position.y = -0.08;
    pivot.add(legMesh);
    horseGroup.add(pivot);
    return pivot;
  };

  const legFL = makeLeg(0.08, 0.035);
  const legFR = makeLeg(0.08, -0.035);
  const legBL = makeLeg(-0.09, 0.035);
  const legBR = makeLeg(-0.09, -0.035);

  group.add(horseGroup);

  const holoLight = new THREE.PointLight(0x3be4ff, 2.8, 3.6, 1.6);
  holoLight.position.set(0, 1.48, 0);
  group.add(holoLight);

  // Hanging Visitor Headphones on side of pedestal (matching Image 1)
  [-0.28, 0, 0.28].forEach((hz) => {
    const hp = new THREE.Group();
    hp.position.set(0.59, 0.88, hz);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 16, Math.PI), matteBlackMat);
    hp.add(band);
    [-0.055, 0.055].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), matteBlackMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(cx, -0.01, 0);
      hp.add(cup);
    });
    group.add(hp);
  });

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 1.25), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.88;
  registerInteractive(hitBox, 'merani-pyramid');
  group.add(hitBox);

  const update = (timeSec: number) => {
    const p = timeSec * 5.2;
    horseGroup.position.y = 1.44 + Math.sin(p * 2) * 0.025;
    horseGroup.rotation.z = Math.cos(p) * 0.08;
    legFL.rotation.z = Math.sin(p) * 0.72;
    legFR.rotation.z = Math.sin(p + 0.75) * 0.72;
    legBL.rotation.z = Math.sin(p + Math.PI) * 0.68;
    legBR.rotation.z = Math.sin(p + Math.PI + 0.7) * 0.68;
    tailPivot.rotation.z = Math.sin(p * 1.5) * 0.25;
  };

  return { group, update };
}

export function buildMuseumVideoMonitor(
  x: number,
  y: number,
  z: number,
  screenTexture: THREE.CanvasTexture,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = Math.PI; // Faces -Z into Hall II from the right wall (+Z)

  const blackPanelMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f10,
    roughness: 0.48,
    metalness: 0.22,
  });

  // Wall backplate
  const backplate = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.92, 0.03), blackPanelMat);
  group.add(backplate);

  // Protruding angled/boxed monitor shroud (matching Image 1)
  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.24), blackPanelMat);
  shroud.position.set(0, 0.06, 0.13);
  shroud.castShadow = true;
  group.add(shroud);

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.5),
    new THREE.MeshBasicMaterial({ map: screenTexture })
  );
  screenMesh.position.set(0, 0.06, 0.252);
  group.add(screenMesh);

  // Subtle screen glow cast onto floor/wall
  const screenGlow = new THREE.PointLight(0xaad0c0, 0.9, 2.8, 2);
  screenGlow.position.set(0, 0.06, 0.35);
  group.add(screenGlow);

  // Twin Hanging Museum Headphones underneath monitor (matching Image 1)
  [-0.14, 0.14].forEach((hx) => {
    const hp = new THREE.Group();
    hp.position.set(hx, -0.34, 0.06);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 8, 16, Math.PI), blackPanelMat);
    hp.add(band);
    [-0.052, 0.052].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10), blackPanelMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(cx, -0.01, 0);
      hp.add(cup);
    });
    group.add(hp);
  });

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.05, 0.36), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.z = 0.14;
  registerInteractive(hitBox, 'video-monitors');
  group.add(hitBox);

  return group;
}

export function buildBaratashviliWardrobe(
  x: number,
  z: number,
  rotY: number,
  mats: SalonMaterials,
  isSoftwareGl: boolean,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  addContactShadow(group, mats, 2.35, 0.86);

  // Main 3-bay dark walnut cabinet body
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.08, 2.24, 0.58), mats.carvedWalnut);
  body.position.y = 1.16;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Moulded top cornice & plinth base
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.1, 0.68), mats.darkEbonyWalnut);
  cornice.position.y = 2.32;
  group.add(cornice);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.1, 0.62), mats.darkEbonyWalnut);
  plinth.position.y = 0.05;
  group.add(plinth);

  // 3 Front Doors (left & right carved wood, center arched glass bay)
  [-0.68, 0, 0.68].forEach((dx, idx) => {
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 1.98, 0.035),
      idx === 1
        ? new THREE.MeshPhysicalMaterial({
            color: 0x24160e,
            roughness: 0.18,
            transmission: isSoftwareGl ? 0 : 0.45,
            transparent: true,
            opacity: 0.72,
          })
        : mats.mahogany
    );
    door.position.set(dx, 1.18, 0.295);
    group.add(door);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.025), mats.brass);
    handle.position.set(dx + (idx === 2 ? -0.22 : 0.22), 1.14, 0.32);
    group.add(handle);
  });

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 1.2;
  registerInteractive(hitBox, 'memorial-alcove');
  group.add(hitBox);

  return group;
}

export function buildTallCandleLampStand(
  x: number,
  z: number,
  mats: SalonMaterials,
  isSoftwareGl: boolean,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  addContactShadow(group, mats, 0.72, 0.72);

  // Slender tripod pedestal table (Image 4 center-right)
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 24), mats.carvedWalnut);
  top.position.y = 0.78;
  top.castShadow = true;
  group.add(top);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.62, 14), mats.carvedWalnut);
  shaft.position.y = 0.46;
  group.add(shaft);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const foot = createCabrioleLegMesh(mats.carvedWalnut, 0.22, 0.02);
    foot.position.set(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18);
    foot.rotation.y = a;
    group.add(foot);
  }

  // Tall Brass Candle / Kerosene Lamp Stand (Image 4)
  const brassBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 0.12, 16), mats.brass);
  brassBase.position.y = 0.85;
  group.add(brassBase);

  const brassStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.42, 14), mats.brass);
  brassStem.position.y = 1.12;
  group.add(brassStem);

  const reservoir = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 14), mats.brass);
  reservoir.scale.set(1, 0.78, 1);
  reservoir.position.y = 1.35;
  group.add(reservoir);

  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.044, 0.34, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0xfff8e6,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.5 : 0.85,
      depthWrite: false,
    })
  );
  chimney.position.y = 1.56;
  group.add(chimney);

  const flameGlow = new THREE.PointLight(0xffb854, 2.4, 4.5, 1.7);
  flameGlow.position.set(0, 1.52, 0);
  group.add(flameGlow);

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.75, 0.55), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.88;
  registerInteractive(hitBox, 'memorial-alcove');
  group.add(hitBox);

  return group;
}

export function buildBookSideTable(
  x: number,
  z: number,
  rotY: number,
  mats: SalonMaterials,
  registerInteractive: (mesh: THREE.Object3D, id: string) => void
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  addContactShadow(group, mats, 1.05, 0.82);

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.045, 0.62), mats.carvedWalnut);
  top.position.y = 0.76;
  top.castShadow = true;
  group.add(top);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.52), mats.carvedWalnut);
  apron.position.y = 0.7;
  group.add(apron);

  [
    [-0.36, -0.24],
    [0.36, -0.24],
    [-0.36, 0.24],
    [0.36, 0.24],
  ].forEach(([lx, lz]) => {
    const leg = createCabrioleLegMesh(mats.carvedWalnut, 0.72, 0.026);
    leg.position.set(lx, 0, lz);
    leg.rotation.y = Math.atan2(lx, lz);
    group.add(leg);
  });

  // Open Antique Book / Manuscript on Table (Image 4 foreground right)
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.02, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x3f2317, roughness: 0.6 })
  );
  cover.position.set(0, 0.795, 0.02);
  cover.rotation.y = -0.15;
  group.add(cover);

  const pageMat = new THREE.MeshStandardMaterial({ color: 0xe9dec4, roughness: 0.72 });
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.27), pageMat);
  leftPage.position.set(-0.095, 0.812, 0.02);
  leftPage.rotation.set(0, -0.15, -0.08);
  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.27), pageMat);
  rightPage.position.set(0.095, 0.812, 0.02);
  rightPage.rotation.set(0, -0.15, 0.08);
  group.add(leftPage, rightPage);

  const hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.y = 0.5;
  registerInteractive(hitBox, 'memorial-alcove');
  group.add(hitBox);

  return group;
}

