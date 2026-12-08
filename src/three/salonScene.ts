import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ADJOINING_ROOM_START,
  EXHIBITS,
  MAIN_SALON_START,
  ROOM_DIMENSIONS,
  type RoomId,
} from '../data/exhibits';
import {
  buildBaratashviliWardrobe,
  buildBookSideTable,
  buildKeroseneLampTable,
  buildMeraniPyramidDisplay,
  buildMuseumVideoMonitor,
  buildSamovarConsoleEnsemble,
  buildTallCandleLampStand,
  buildTapestryTableAndMarigolds,
  buildWeinbachGrandPiano,
  createLouisXVChair,
  createLouisXVSettee,
  createSalonMaterials,
  type AnimatedMeraniPyramid,
} from './furniture';
import {
  createArchivalWritingsPanelTexture,
  createBaratashviliMirrorTexture,
  createDoorPlaqueTexture,
  createDustMoteTexture,
  createHistoricalMuralTexture,
  createLaceDoilyTexture,
  createLightBeamTexture,
  createMeraniBaseUpdater,
  createOrnateParquetTextures,
  createParchmentPlacardTexture,
  createPorcelainPlateTexture,
  createSalonFrameArtworkTexture,
  createStreetMonitorUpdater,
  createWindowDaylightTexture,
  type AnimatedCanvasTexture,
} from './textures';

export interface SalonCallbacks {
  onHoverExhibit: (exhibitId: string | null, label: string | null, x: number, y: number) => void;
  onSelectExhibit: (exhibitId: string) => void;
  onRoomChanged: (room: RoomId) => void;
  onDoorOpened: () => void;
  onContextLost: (lost: boolean) => void;
  onReady: () => void;
}

export interface TouchWalkState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

const _dir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _goalCamPos = new THREE.Vector3(...MAIN_SALON_START.pos);
const _goalLookTarget = new THREE.Vector3(...MAIN_SALON_START.target);
const _currentLookTarget = new THREE.Vector3(...MAIN_SALON_START.target);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class TbilisiSalonController {
  private container: HTMLElement;
  private callbacks: SalonCallbacks;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private isSoftwareGl: boolean;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private interactiveMeshes: THREE.Object3D[] = [];
  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2();

  private dustMotes: THREE.Points | null = null;
  private leftDoorPivot = new THREE.Group();
  private rightDoorPivot = new THREE.Group();
  private doorOpenTarget = 0;
  private doorOpenCurrent = 0;

  // Hall II dynamic animations
  private meraniPyramid: AnimatedMeraniPyramid | null = null;
  private meraniBaseUpdater: AnimatedCanvasTexture | null = null;
  private monitorUpdaters: AnimatedCanvasTexture[] = [];
  private mirrorFigureMesh: THREE.Mesh | null = null;
  private lastDynamicTexMs = 0;

  private currentRoom: RoomId = 'main-salon';
  private yaw = 0;
  private pitch = 0;
  private isZoomedIn = false;
  private targetFov = 56;
  private isAutoTouring = false;

  private isDragging = false;
  private pointerDownPos = { x: 0, y: 0 };
  private lastPointerPos = { x: 0, y: 0 };
  private lastRaycastMs = 0;

  private keys: Record<string, boolean> = {};
  public touchMove: TouchWalkState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
  };

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: SalonCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x041711);
    this.scene.fog = new THREE.FogExp2(0x041711, 0.016);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 60);
    this.camera.position.copy(_goalCamPos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.45; // Subtle specular reflections without flattening dark shadows
    pmremGenerator.dispose();

    this.buildLighting();
    this.buildArchitectureAndRooms();
    this.syncAnglesFromLookTarget(this.camera.position, _goalLookTarget);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.callbacks.onReady();
    this.startLoop();
  }

  private registerInteractive = (mesh: THREE.Object3D, exhibitId: string) => {
    mesh.userData.exhibitId = exhibitId;
    this.interactiveMeshes.push(mesh);
  };

  private buildLighting(): void {
    // Moody museum ambient fill so deep shadows gather in corners while focal pools glow
    const hemiLight = new THREE.HemisphereLight(0xb9d0c4, 0x4b331d, 0.36);
    hemiLight.position.set(0, 4.5, 0);
    this.scene.add(hemiLight);

    const beamTex = createLightBeamTexture();
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addSalonSpotlight = (
      pos: THREE.Vector3,
      targetPos: THREE.Vector3,
      color = 0xffe4b5,
      intensity = 17,
      withBeam = true
    ) => {
      const fixture = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.075, 0.2, 12),
        new THREE.MeshStandardMaterial({ color: 0x161817, metalness: 0.72, roughness: 0.28 })
      );
      fixture.position.copy(pos);
      fixture.lookAt(targetPos);
      fixture.rotateX(Math.PI / 2);
      this.scene.add(fixture);

      const spot = new THREE.SpotLight(color, intensity, 15, Math.PI / 4.4, 0.68, 1.35);
      spot.position.copy(pos);
      spot.target.position.copy(targetPos);
      this.scene.add(spot);
      this.scene.add(spot.target);

      if (withBeam) {
        const coneH = pos.distanceTo(targetPos) * 0.72;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, coneH, 16, 1, true), beamMat);
        const mid = pos.clone().lerp(targetPos, 0.38);
        cone.position.copy(mid);
        cone.lookAt(targetPos);
        cone.rotateX(-Math.PI / 2);
        this.scene.add(cone);
      }
    };

    // Room I Warm Curatorial Spotlights
    addSalonSpotlight(new THREE.Vector3(-4.0, 4.44, -2.4), new THREE.Vector3(-4.2, 1.1, -4.15), 0xffdfa8, 19, true);
    addSalonSpotlight(new THREE.Vector3(0.72, 4.44, -2.3), new THREE.Vector3(0.72, 1.9, -4.85), 0xffe6bd, 21, true);
    addSalonSpotlight(new THREE.Vector3(-3.8, 4.44, -0.3), new THREE.Vector3(-6.45, 2.2, -0.3), 0xffe2b0, 17, false);
    addSalonSpotlight(new THREE.Vector3(-4.25, 4.44, 2.6), new THREE.Vector3(-4.25, 1.9, 4.95), 0xffe4b8, 13, false);
    addSalonSpotlight(new THREE.Vector3(1.15, 4.44, 2.4), new THREE.Vector3(1.15, 1.8, 4.95), 0xffdfb0, 12, false);
    addSalonSpotlight(new THREE.Vector3(4.3, 4.44, 0.0), new THREE.Vector3(6.65, 1.8, 0.0), 0xffe3b5, 14, false);

    // Subtle atmospheric daylight beams from twin South windows (X = -1.65 and X = +3.95)
    [-1.65, 3.95].forEach((wx, idx) => {
      const daylight = new THREE.SpotLight(0xdcebf7, 18, 16, Math.PI / 3.2, 0.62, 1.15);
      daylight.position.set(wx, 3.25, 5.55);
      daylight.target.position.set(wx - 0.1, 0.35, 0.6);
      if (idx === 0 && !this.isSoftwareGl) {
        daylight.castShadow = true;
        daylight.shadow.mapSize.width = 1024;
        daylight.shadow.mapSize.height = 1024;
        daylight.shadow.bias = -0.0005;
        daylight.shadow.normalBias = 0.02;
      }
      this.scene.add(daylight);
      this.scene.add(daylight.target);

      // Soft angled daylight mist plane
      const shaftPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 4.2),
        new THREE.MeshBasicMaterial({
          map: beamTex,
          color: 0xdbeeff,
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      shaftPlane.position.set(wx, 2.05, 3.65);
      shaftPlane.rotation.x = 0.72;
      this.scene.add(shaftPlane);
    });

    // Soft circular glowing dust motes (no sharp white square pixels)
    const moteCount = 95;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const baseX = i % 2 === 0 ? -1.65 : 3.95;
      motePositions[i * 3] = baseX + (Math.random() - 0.5) * 1.7;
      motePositions[i * 3 + 1] = 0.75 + Math.random() * 2.6;
      motePositions[i * 3 + 2] = 1.8 + Math.random() * 3.1;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      map: createDustMoteTexture(),
      color: 0xfff3d4,
      size: 0.055,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustMotes = new THREE.Points(moteGeo, moteMat);
    this.scene.add(this.dustMotes);
  }

  private buildArchitectureAndRooms(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const mats = createSalonMaterials(maxAniso);

    const { width: W, depth: D, height: H, halfW, halfD, room2Width: W2, room2Depth: D2 } = ROOM_DIMENSIONS;
    const northZ = -halfD;
    const southZ = halfD;
    const westX = -halfW;
    const eastX = halfW;
    const wallThick = 0.45;

    const emeraldWallMat = new THREE.MeshStandardMaterial({
      color: 0x0c4231,
      roughness: 0.8,
      metalness: 0.03,
    });
    const emeraldCeilingMat = new THREE.MeshStandardMaterial({
      color: 0x072c21,
      roughness: 0.88,
    });
    const moldingMat = new THREE.MeshStandardMaterial({
      color: 0x06241b,
      roughness: 0.65,
      metalness: 0.06,
    });

    // -------------------------------------------------------------------------
    // 1. FLOOR & CEILING (ROOM I)
    // -------------------------------------------------------------------------
    const parquetSet = createOrnateParquetTextures(maxAniso);
    const floorMat = new THREE.MeshStandardMaterial({
      map: parquetSet.map,
      roughnessMap: parquetSet.roughnessMap,
      bumpMap: parquetSet.bumpMap,
      bumpScale: 0.005,
      roughness: 0.46,
      metalness: 0.08,
    });

    const floor1 = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.5, D - 0.5), floorMat);
    floor1.rotation.x = -Math.PI / 2;
    floor1.position.y = 0.002;
    floor1.receiveShadow = true;
    this.scene.add(floor1);

    const floor1Border = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ color: 0x331d0d, roughness: 0.36 })
    );
    floor1Border.rotation.x = -Math.PI / 2;
    floor1Border.receiveShadow = true;
    this.scene.add(floor1Border);

    const ceiling1 = new THREE.Mesh(new THREE.PlaneGeometry(W, D), emeraldCeilingMat);
    ceiling1.rotation.x = Math.PI / 2;
    ceiling1.position.y = H;
    this.scene.add(ceiling1);

    const beams: [number, number, number, number, number, number][] = [
      [W, 0.14, 0.12, 0, H - 0.07, northZ + 0.06],
      [W, 0.14, 0.12, 0, H - 0.07, southZ - 0.06],
      [0.12, 0.14, D, westX + 0.06, H - 0.07, 0],
      [0.12, 0.14, D, eastX - 0.06, H - 0.07, 0],
      [W, 0.16, 0.04, 0, 0.08, northZ + 0.02],
      [0.04, 0.16, D, westX + 0.02, 0.08, 0],
    ];
    beams.forEach(([bw, bh, bd, bx, by, bz]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), moldingMat);
      m.position.set(bx, by, bz);
      this.scene.add(m);
    });

    // -------------------------------------------------------------------------
    // 2. NORTH WALL (Z = -5.3)
    // -------------------------------------------------------------------------
    const addNorthWallBlock = (x1: number, x2: number, y1: number, y2: number) => {
      const bw = x2 - x1;
      const bh = y2 - y1;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, wallThick), emeraldWallMat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, northZ - wallThick / 2);
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    };

    addNorthWallBlock(-halfW, -2.625, 0, H);
    addNorthWallBlock(-1.475, 2.975, 0, H);
    addNorthWallBlock(4.125, halfW, 0, H);
    addNorthWallBlock(-2.625, -1.475, 0, 0.85);
    addNorthWallBlock(-2.625, -1.475, 3.65, H);
    addNorthWallBlock(2.975, 4.125, 0, 0.85);
    addNorthWallBlock(2.975, 4.125, 3.65, H);

    this.scene.add(
      buildWeinbachGrandPiano(-4.2, -4.15, 0.04, mats, this.isSoftwareGl, this.registerInteractive)
    );
    this.buildRecessedVitrine(-2.05, northZ, 'porcelain-vitrine', false, mats);
    this.buildRecessedVitrine(3.55, northZ, 'artifacts-vitrine', true, mats);

    const muralMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.76, 2.8),
      new THREE.MeshStandardMaterial({
        map: createHistoricalMuralTexture(maxAniso),
        roughness: 0.65,
        metalness: 0.04,
      })
    );
    muralMesh.position.set(0.72, 2.25, northZ + 0.015);
    this.registerInteractive(muralMesh, 'historical-mural');
    this.scene.add(muralMesh);

    this.scene.add(buildTapestryTableAndMarigolds(0.72, -4.42, mats, this.registerInteractive));
    this.scene.add(createLouisXVChair(-0.34, -4.36, 0.22, 'historical-mural', mats, this.registerInteractive));
    this.scene.add(createLouisXVChair(1.78, -4.36, -0.22, 'historical-mural', mats, this.registerInteractive));

    // -------------------------------------------------------------------------
    // 3. WEST WALL (X = -6.7): TWO-TONE GALLERY + CORNER CHAIRS & LAMP
    // -------------------------------------------------------------------------
    const lowerWallH = 1.48;
    const upperWallH = H - lowerWallH;

    const oliveWainscotMat = new THREE.MeshStandardMaterial({
      color: 0x4f6227,
      roughness: 0.74,
      metalness: 0.04,
    });
    const charcoalUpperMat = new THREE.MeshStandardMaterial({
      color: 0x151815,
      roughness: 0.8,
      metalness: 0.04,
    });

    const westLower = new THREE.Mesh(new THREE.BoxGeometry(wallThick, lowerWallH, D), oliveWainscotMat);
    westLower.position.set(westX - wallThick / 2, lowerWallH / 2, 0);
    westLower.receiveShadow = true;
    this.scene.add(westLower);

    const westUpperCharcoal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.38, 8.8), charcoalUpperMat);
    westUpperCharcoal.position.set(westX + 0.02, lowerWallH + 1.19, -0.35);
    westUpperCharcoal.receiveShadow = true;
    this.scene.add(westUpperCharcoal);

    const westEmeraldBackdrop = new THREE.Mesh(new THREE.BoxGeometry(wallThick, upperWallH, D), emeraldWallMat);
    westEmeraldBackdrop.position.set(westX - wallThick / 2, lowerWallH + upperWallH / 2, 0);
    westEmeraldBackdrop.receiveShadow = true;
    this.scene.add(westEmeraldBackdrop);

    const framesLayout: [number, number, number, number, number, 'portrait' | 'manuscript', number][] = [
      [-3.75, 2.75, 0.42, 0.52, 0x2b241d, 'portrait', 1],
      [-3.65, 2.08, 0.36, 0.46, 0xc89d4c, 'manuscript', 2],
      [-3.12, 2.28, 0.38, 0.34, 0x1e2421, 'portrait', 3],
      [-3.05, 2.95, 0.34, 0.44, 0x3a2a1d, 'manuscript', 4],
      [-2.35, 2.15, 0.46, 0.42, 0x1a1c19, 'portrait', 5],
      [-2.25, 2.85, 0.42, 0.54, 0x4a3520, 'manuscript', 6],
      [-1.45, 3.15, 0.54, 0.68, 0x6e4e2a, 'manuscript', 7],
      [-1.4, 2.22, 0.64, 0.68, 0x292622, 'manuscript', 8],
      [-0.55, 2.98, 0.48, 0.56, 0x3b2c1e, 'portrait', 9],
      [-0.5, 2.18, 0.44, 0.48, 0x4a2f22, 'portrait', 10],
      [0.25, 2.3, 0.38, 0.42, 0x22201e, 'portrait', 11],
      [0.32, 3.12, 0.28, 0.52, 0x8c6838, 'manuscript', 12],
      [0.98, 2.16, 0.4, 0.46, 0xd4b88c, 'manuscript', 13],
      [1.05, 2.74, 0.36, 0.42, 0xb8682b, 'portrait', 14],
    ];

    framesLayout.forEach(([fz, fy, fw, fh, fColor, artType, seed]) => {
      const frameGroup = new THREE.Group();
      frameGroup.position.set(westX + 0.065, fy, fz);
      frameGroup.rotation.y = Math.PI / 2;

      const outerFrame = new THREE.Mesh(
        new THREE.BoxGeometry(fw + 0.06, fh + 0.06, 0.035),
        new THREE.MeshStandardMaterial({ color: fColor, roughness: 0.36, metalness: 0.48 })
      );
      outerFrame.castShadow = true;
      frameGroup.add(outerFrame);

      const artPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(fw, fh),
        new THREE.MeshStandardMaterial({
          map: createSalonFrameArtworkTexture(artType, seed),
          roughness: 0.55,
        })
      );
      artPlane.position.z = 0.02;
      frameGroup.add(artPlane);

      this.registerInteractive(outerFrame, 'gallery-wall');
      this.registerInteractive(artPlane, 'gallery-wall');
      this.scene.add(frameGroup);
    });

    this.scene.add(createLouisXVChair(-5.92, 1.65, Math.PI / 2 - 0.28, 'gallery-wall', mats, this.registerInteractive));
    this.scene.add(buildKeroseneLampTable(-6.02, 2.52, mats, this.isSoftwareGl, this.registerInteractive));
    this.scene.add(createLouisXVChair(-5.92, 3.42, Math.PI / 2 + 0.34, 'gallery-wall', mats, this.registerInteractive));

    // -------------------------------------------------------------------------
    // 4. SOUTH WALL (Z = +5.3): SOFA+WRITINGS -> WINDOW 1 -> SAMOVAR -> WINDOW 2
    // -------------------------------------------------------------------------
    const addSouthWallBlock = (x1: number, x2: number, y1: number, y2: number) => {
      const bw = x2 - x1;
      const bh = y2 - y1;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.75), emeraldWallMat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, southZ + 0.375);
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    };

    addSouthWallBlock(-halfW, -2.475, 0, H);
    addSouthWallBlock(-0.825, 3.125, 0, H);
    addSouthWallBlock(4.775, halfW, 0, H);

    [-2.475, 3.125].forEach((wx1) => {
      const wx2 = wx1 + 1.65;
      addSouthWallBlock(wx1, wx2, 0, 0.72);
      addSouthWallBlock(wx1, wx2, 4.05, H);
    });

    this.scene.add(createLouisXVSettee(-4.25, 4.72, Math.PI, 'sofa-writings', mats, this.registerInteractive));

    const sofaWritingsPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.25),
      new THREE.MeshStandardMaterial({
        map: createArchivalWritingsPanelTexture('sofa-chronicle', maxAniso),
        roughness: 0.56,
        metalness: 0.05,
      })
    );
    sofaWritingsPanel.position.set(-4.25, 2.52, southZ - 0.015);
    sofaWritingsPanel.rotation.y = Math.PI;
    this.registerInteractive(sofaWritingsPanel, 'sofa-writings');
    this.scene.add(sofaWritingsPanel);

    const windowTex = createWindowDaylightTexture();
    this.buildShutteredWindow(-1.65, southZ, windowTex, 'brass-samovar');
    this.buildShutteredWindow(3.95, southZ, windowTex, 'brass-samovar');

    this.scene.add(buildSamovarConsoleEnsemble(1.15, 4.48, mats, this.registerInteractive));

    const samovarPosterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.76, 2.52),
      new THREE.MeshStandardMaterial({
        map: createArchivalWritingsPanelTexture('samovar-chronicle', maxAniso),
        roughness: 0.56,
        metalness: 0.05,
      })
    );
    samovarPosterMesh.position.set(1.15, 2.42, southZ - 0.015);
    samovarPosterMesh.rotation.y = Math.PI;
    this.registerInteractive(samovarPosterMesh, 'brass-samovar');
    this.scene.add(samovarPosterMesh);

    // -------------------------------------------------------------------------
    // 5. EAST WALL (X = +6.7): DOUBLE-LEAF MUSEUM PORTAL
    // -------------------------------------------------------------------------
    const { doorWidth, doorHeight, doorCenterZ } = ROOM_DIMENSIONS;
    const doorZ1 = doorCenterZ - doorWidth / 2;
    const doorZ2 = doorCenterZ + doorWidth / 2;

    const addEastWallBlock = (z1: number, z2: number, y1: number, y2: number) => {
      const bd = z2 - z1;
      const bh = y2 - y1;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(wallThick, bh, bd), emeraldWallMat);
      mesh.position.set(eastX + wallThick / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    };

    addEastWallBlock(-halfD, doorZ1, 0, H);
    addEastWallBlock(doorZ2, halfD, 0, H);
    addEastWallBlock(doorZ1, doorZ2, doorHeight, H);

    const doorFrameMat = new THREE.MeshStandardMaterial({
      color: 0x06291f,
      roughness: 0.42,
      metalness: 0.1,
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.14, 0.16, doorWidth + 0.28), doorFrameMat);
    lintel.position.set(eastX + wallThick / 2, doorHeight + 0.08, doorCenterZ);
    this.scene.add(lintel);

    [doorZ1 - 0.08, doorZ2 + 0.08].forEach((pz) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.12, doorHeight, 0.16), doorFrameMat);
      jamb.position.set(eastX + wallThick / 2, doorHeight / 2, pz);
      this.scene.add(jamb);
    });

    const buildDoorLeaf = (isLeft: boolean) => {
      const leafW = doorWidth / 2 - 0.01;
      const leafGroup = new THREE.Group();
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x0c3d2e,
        roughness: 0.4,
        metalness: 0.12,
      });

      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorHeight - 0.02, leafW), leafMat);
      slab.position.set(0, doorHeight / 2, isLeft ? leafW / 2 : -leafW / 2);
      slab.castShadow = true;
      slab.receiveShadow = true;
      leafGroup.add(slab);

      const panelZ = isLeft ? leafW / 2 : -leafW / 2;
      [0.85, 2.25].forEach((py, idx) => {
        const panelH = idx === 0 ? 1.05 : 1.25;
        const raised = new THREE.Mesh(new THREE.BoxGeometry(0.082, panelH, leafW * 0.68), doorFrameMat);
        raised.position.set(0, py, panelZ);
        leafGroup.add(raised);
      });

      const handleZ = isLeft ? leafW - 0.12 : -(leafW - 0.12);
      [-0.055, 0.055].forEach((hx) => {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.045), mats.brass);
        plate.position.set(hx, 1.06, handleZ);
        leafGroup.add(plate);

        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.12), mats.brass);
        lever.position.set(hx + (hx > 0 ? 0.022 : -0.022), 1.09, handleZ + (isLeft ? -0.04 : 0.04));
        leafGroup.add(lever);
      });

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, doorHeight, leafW),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(0, doorHeight / 2, panelZ);
      this.registerInteractive(hit, 'east-doorway');
      leafGroup.add(hit);

      return leafGroup;
    };

    this.leftDoorPivot.position.set(eastX + wallThick / 2, 0, doorZ1);
    this.leftDoorPivot.add(buildDoorLeaf(true));
    this.scene.add(this.leftDoorPivot);

    this.rightDoorPivot.position.set(eastX + wallThick / 2, 0, doorZ2);
    this.rightDoorPivot.add(buildDoorLeaf(false));
    this.scene.add(this.rightDoorPivot);

    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.26, 0.62), mats.brass);
    plaqueFrame.position.set(eastX - 0.01, 1.82, doorZ1 - 0.52);
    this.scene.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.22),
      new THREE.MeshStandardMaterial({ map: createDoorPlaqueTexture(), roughness: 0.35 })
    );
    plaqueFace.rotation.y = -Math.PI / 2;
    plaqueFace.position.set(eastX - 0.024, 1.82, doorZ1 - 0.52);
    this.registerInteractive(plaqueFace, 'east-doorway');
    this.scene.add(plaqueFace);

    // -------------------------------------------------------------------------
    // 6. HALL II — NIKOLOZ BARATASHVILI HOLOGRAM & MEMORIAL WING (Images 1–4)
    // -------------------------------------------------------------------------
    this.buildHallTwo(eastX + wallThick, W2, D2, H, floorMat, mats);
  }

  private buildHallTwo(
    r2StartX: number,
    W2: number,
    D2: number,
    H: number,
    floorMat: THREE.MeshStandardMaterial,
    mats: ReturnType<typeof createSalonMaterials>
  ): void {
    const r2CenterX = r2StartX + W2 / 2;
    const r2EndX = r2StartX + W2;
    const r2HalfD = D2 / 2;
    const wallThick = 0.45;

    const darkPlasterMat = new THREE.MeshStandardMaterial({
      color: 0x222527,
      roughness: 0.88,
      metalness: 0.03,
    });
    const darkCeilingMat = new THREE.MeshStandardMaterial({
      color: 0x16181a,
      roughness: 0.9,
    });
    const slateParapetMat = new THREE.MeshStandardMaterial({
      color: 0x3b4044,
      roughness: 0.72,
      metalness: 0.06,
    });

    // Matching Parquet Floor + Threshold Sill + Dark Plaster Ceiling
    const floor2 = new THREE.Mesh(new THREE.PlaneGeometry(W2, D2), floorMat);
    floor2.rotation.x = -Math.PI / 2;
    floor2.position.set(r2CenterX, 0.002, 0);
    floor2.receiveShadow = true;
    this.scene.add(floor2);

    const thresholdSill = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.06, 0.012, ROOM_DIMENSIONS.doorWidth),
      new THREE.MeshStandardMaterial({ color: 0x3b210e, roughness: 0.34 })
    );
    thresholdSill.position.set(r2StartX - wallThick / 2, 0.006, 0);
    this.scene.add(thresholdSill);

    const ceiling2 = new THREE.Mesh(new THREE.PlaneGeometry(W2, D2), darkCeilingMat);
    ceiling2.rotation.x = Math.PI / 2;
    ceiling2.position.set(r2CenterX, H, 0);
    this.scene.add(ceiling2);

    // North Wall (-Z = Left side when entering from Room I) with Recessed Vertical Amber Niche (Image 1)
    const addR2NorthBlock = (x1: number, x2: number, y1: number, y2: number) => {
      const bw = x2 - x1;
      const bh = y2 - y1;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, wallThick), darkPlasterMat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, -r2HalfD - wallThick / 2);
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    };

    // Niche at x = 9.55..10.55, y = 1.0..3.45
    addR2NorthBlock(r2StartX, 9.55, 0, H);
    addR2NorthBlock(10.55, r2EndX, 0, H);
    addR2NorthBlock(9.55, 10.55, 0, 1.0);
    addR2NorthBlock(9.55, 10.55, 3.45, H);

    const nicheBack = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 2.45),
      new THREE.MeshStandardMaterial({ color: 0x2c2824, roughness: 0.72 })
    );
    nicheBack.position.set(10.05, 2.225, -r2HalfD - 0.25);
    this.scene.add(nicheBack);

    const nicheFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 2.52, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xdbd3c2, roughness: 0.65 })
    );
    nicheFrame.position.set(10.05, 2.225, -r2HalfD - 0.01);
    // Keep front open by placing frame sides instead
    nicheFrame.visible = false;

    const nicheSpot = new THREE.SpotLight(0xffcb88, 9, 4.5, Math.PI / 5, 0.7, 1.4);
    nicheSpot.position.set(10.05, 3.35, -r2HalfD - 0.12);
    nicheSpot.target.position.set(10.05, 1.8, -r2HalfD - 0.24);
    this.scene.add(nicheSpot);
    this.scene.add(nicheSpot.target);

    // South Wall (+Z = Right side) + Far East Wall
    const r2SouthWall = new THREE.Mesh(new THREE.BoxGeometry(W2, H, wallThick), darkPlasterMat);
    r2SouthWall.position.set(r2CenterX, H / 2, r2HalfD + wallThick / 2);
    r2SouthWall.receiveShadow = true;
    this.scene.add(r2SouthWall);

    const r2EastWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, H, D2), darkPlasterMat);
    r2EastWall.position.set(r2EndX + wallThick / 2, H / 2, 0);
    r2EastWall.receiveShadow = true;
    this.scene.add(r2EastWall);

    // Hall II Subtle Moody Gallery Illumination
    const hall2Ambient = new THREE.PointLight(0xd8dcd8, 6.5, 11, 1.6);
    hall2Ambient.position.set(9.8, 3.85, 0);
    this.scene.add(hall2Ambient);

    // -------------------------------------------------------------------------
    // LEFT (-Z): MERANI INVERTED GLASS PYRAMID HOLOGRAM (Image 1 & Image 2)
    // -------------------------------------------------------------------------
    this.meraniBaseUpdater = createMeraniBaseUpdater();
    this.meraniPyramid = buildMeraniPyramidDisplay(
      9.65,
      -2.35,
      mats,
      this.meraniBaseUpdater.texture,
      this.registerInteractive
    );
    this.scene.add(this.meraniPyramid.group);

    // -------------------------------------------------------------------------
    // RIGHT (+Z): TWIN WALL-MOUNTED ANIMATED VIDEO MONITORS (Image 1 & Image 3)
    // -------------------------------------------------------------------------
    const mon0 = createStreetMonitorUpdater(0);
    const mon1 = createStreetMonitorUpdater(1);
    this.monitorUpdaters.push(mon0, mon1);

    this.scene.add(buildMuseumVideoMonitor(9.5, 1.68, r2HalfD - 0.02, mon0.texture, this.registerInteractive));
    this.scene.add(buildMuseumVideoMonitor(11.15, 1.68, r2HalfD - 0.02, mon1.texture, this.registerInteractive));

    // -------------------------------------------------------------------------
    // FRONT ARCH & PEPPER'S-GHOST MIRROR STAGE (X = 12.6, Image 1 & Image 4)
    // -------------------------------------------------------------------------
    const archX = 12.6;
    const archHalfW = 2.65;
    const archShape = new THREE.Shape();
    archShape.moveTo(-r2HalfD, 0);
    archShape.lineTo(r2HalfD, 0);
    archShape.lineTo(r2HalfD, H);
    archShape.lineTo(-r2HalfD, H);
    archShape.closePath();

    const holePath = new THREE.Path();
    holePath.moveTo(-archHalfW, 0);
    holePath.lineTo(-archHalfW, 2.75);
    holePath.quadraticCurveTo(0, 3.62, archHalfW, 2.75);
    holePath.lineTo(archHalfW, 0);
    holePath.closePath();
    archShape.holes.push(holePath);

    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 0.36,
      bevelEnabled: false,
    });
    const archWall = new THREE.Mesh(archGeo, darkPlasterMat);
    archWall.rotation.y = Math.PI / 2;
    archWall.position.set(archX - 0.18, 0, 0);
    archWall.receiveShadow = true;
    this.scene.add(archWall);

    // Low Slate Parapet Wall across bottom of arch opening (Image 1)
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.86, archHalfW * 2), slateParapetMat);
    parapet.position.set(archX, 0.43, 0);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    this.scene.add(parapet);

    // Aged Cream Exhibition Placard leaning against bottom-left of parapet (Image 1)
    const placard = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.92, 0.72),
      new THREE.MeshStandardMaterial({ map: createParchmentPlacardTexture(), roughness: 0.78 })
    );
    placard.position.set(archX - 0.22, 0.46, -2.18);
    placard.rotation.z = -0.14;
    this.registerInteractive(placard, 'mirror-hologram');
    this.scene.add(placard);

    // Ceiling Projector mounted at top center of arch (Image 1)
    const projector = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.24, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.4 })
    );
    projector.position.set(archX + 0.1, 3.12, 0);
    this.scene.add(projector);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.06, 12),
      new THREE.MeshBasicMaterial({ color: 0xdff8ff })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(archX + 0.1, 3.06, 0.18);
    this.scene.add(lens);

    // Large Angled Trapezoidal Pepper's-Ghost Mirror Screen (Image 1 & Image 4)
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(archX + 0.22, 0.86, 0);

    const trapShape = new THREE.Shape();
    trapShape.moveTo(-1.35, 0);
    trapShape.lineTo(1.35, 0);
    trapShape.lineTo(1.98, 2.18);
    trapShape.lineTo(-1.98, 2.18);
    trapShape.closePath();

    const trapGeo = new THREE.ShapeGeometry(trapShape);
    const mirrorGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb6d6d8,
      roughness: 0.05,
      metalness: 0.18,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mirrorPlane = new THREE.Mesh(trapGeo, mirrorGlassMat);
    mirrorPlane.rotation.y = -Math.PI / 2;
    mirrorPlane.rotation.z = 0.04;
    mirrorPlane.renderOrder = 3;
    mirrorGroup.add(mirrorPlane);

    const mirrorEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(trapGeo),
      new THREE.LineBasicMaterial({ color: 0x1e2224, linewidth: 2 })
    );
    mirrorEdges.rotation.y = -Math.PI / 2;
    mirrorEdges.rotation.z = 0.04;
    mirrorGroup.add(mirrorEdges);

    // Ghostly Holographic Nikoloz Baratashvili Apparition inside the Mirror (Image 4)
    const figureMat = new THREE.MeshBasicMaterial({
      map: createBaratashviliMirrorTexture(),
      transparent: true,
      opacity: 0.84,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mirrorFigureMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.95), figureMat);
    this.mirrorFigureMesh.rotation.y = -Math.PI / 2;
    this.mirrorFigureMesh.position.set(0.06, 1.02, -0.05);
    this.mirrorFigureMesh.renderOrder = 4;
    mirrorGroup.add(this.mirrorFigureMesh);

    const mirrorHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 2.2, 3.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    mirrorHit.position.set(0, 1.1, 0);
    this.registerInteractive(mirrorHit, 'mirror-hologram');
    mirrorGroup.add(mirrorHit);

    this.scene.add(mirrorGroup);

    // -------------------------------------------------------------------------
    // BACK MEMORIAL ALCOVE (X = 13.0..16.75, Image 4):
    // WARDROBE (left), 2 CHAIRS + CANDLE LAMP STAND (center-right), BOOK TABLE (right)
    // -------------------------------------------------------------------------
    const alcoveLight = new THREE.PointLight(0xffdfb0, 11, 8.5, 1.5);
    alcoveLight.position.set(14.8, 3.4, 0.2);
    this.scene.add(alcoveLight);

    // 1. Grand Carved Dark Walnut Wardrobe on Left Back Wall (Image 4)
    this.scene.add(
      buildBaratashviliWardrobe(15.65, -2.35, -Math.PI / 2 + 0.14, mats, this.isSoftwareGl, this.registerInteractive)
    );

    // Dark high-back armchair foreground-left of wardrobe (Image 4 far left)
    this.scene.add(
      createLouisXVChair(14.35, -3.15, -Math.PI / 2 - 0.3, 'memorial-alcove', mats, this.registerInteractive)
    );

    // 2. Two Floral Rococo Chairs flanking the Tall Brass Candle Lamp Stand (Image 4 center-right)
    this.scene.add(
      createLouisXVChair(15.85, -0.35, -Math.PI / 2 - 0.18, 'memorial-alcove', mats, this.registerInteractive)
    );
    this.scene.add(
      buildTallCandleLampStand(15.98, 0.65, mats, this.isSoftwareGl, this.registerInteractive)
    );
    this.scene.add(
      createLouisXVChair(15.85, 1.65, -Math.PI / 2 + 0.22, 'memorial-alcove', mats, this.registerInteractive)
    );

    // 3. Carved Side Table with Open Antique Book in Right Foreground (Image 4 far right)
    this.scene.add(
      buildBookSideTable(14.35, 2.55, -Math.PI / 2 + 0.24, mats, this.registerInteractive)
    );

    // 4. Gilt Brass Wall Sconce on Upper Right Back Wall (Image 4 top-right corner)
    const sconcePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14), mats.brass);
    sconcePlate.rotation.z = Math.PI / 2;
    sconcePlate.position.set(16.25, 2.65, 2.85);
    this.scene.add(sconcePlate);

    const sconceGlow = new THREE.PointLight(0xffcf82, 2.2, 3.8, 1.8);
    sconceGlow.position.set(16.05, 2.75, 2.85);
    this.scene.add(sconceGlow);
  }

  private buildRecessedVitrine(
    centerX: number,
    northZ: number,
    exhibitId: string,
    isRightVitrine: boolean,
    mats: ReturnType<typeof createSalonMaterials>
  ): void {
    const vitrineGroup = new THREE.Group();
    const vW = 1.15;
    const vH = 2.8;
    const vY = 0.85 + vH / 2;
    const recessDepth = 0.36;

    const backMat = new THREE.MeshStandardMaterial({ color: 0x0d4f3c, roughness: 0.65 });
    const backPanel = new THREE.Mesh(new THREE.PlaneGeometry(vW, vH), backMat);
    backPanel.position.set(centerX, vY, northZ - recessDepth);
    vitrineGroup.add(backPanel);

    const sideGeo = new THREE.PlaneGeometry(recessDepth, vH);
    const leftReveal = new THREE.Mesh(sideGeo, backMat);
    leftReveal.position.set(centerX - vW / 2, vY, northZ - recessDepth / 2);
    leftReveal.rotation.y = Math.PI / 2;
    vitrineGroup.add(leftReveal);

    const rightReveal = new THREE.Mesh(sideGeo, backMat);
    rightReveal.position.set(centerX + vW / 2, vY, northZ - recessDepth / 2);
    rightReveal.rotation.y = -Math.PI / 2;
    vitrineGroup.add(rightReveal);

    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(vW, 0.05, recessDepth),
      new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.75 })
    );
    shelf.position.set(centerX, 0.875, northZ - recessDepth / 2);
    vitrineGroup.add(shelf);

    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(vW, vH),
      new THREE.MeshPhysicalMaterial({
        color: 0xe6f4ef,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: 0.16,
        reflectivity: 0.9,
        depthWrite: false,
      })
    );
    glassPane.position.set(centerX, vY, northZ - 0.02);
    glassPane.renderOrder = 2;
    vitrineGroup.add(glassPane);

    const internalSpot = new THREE.PointLight(0xffe4b5, 4.2, 4.5, 1.5);
    internalSpot.position.set(centerX, 3.45, northZ - 0.16);
    this.scene.add(internalSpot);

    if (!isRightVitrine) {
      const laceDoily = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.3),
        new THREE.MeshStandardMaterial({ map: createLaceDoilyTexture(), roughness: 0.85 })
      );
      laceDoily.rotation.x = -Math.PI / 2;
      laceDoily.position.set(centerX, 0.903, northZ - recessDepth / 2);
      vitrineGroup.add(laceDoily);

      const plateCoords: [number, number, number][] = [
        [-0.22, 2.95, 0.14],
        [0.24, 2.86, 0.13],
        [-0.26, 2.38, 0.17],
        [0.25, 2.28, 0.18],
        [0.02, 2.55, 0.09],
      ];
      plateCoords.forEach(([ox, py, rad], idx) => {
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(rad, rad * 0.7, 0.025, 24),
          new THREE.MeshStandardMaterial({
            map: createPorcelainPlateTexture(idx),
            roughness: 0.18,
            metalness: 0.08,
          })
        );
        plate.rotation.x = Math.PI / 2;
        plate.position.set(centerX + ox, py, northZ - recessDepth + 0.02);
        vitrineGroup.add(plate);
      });

      const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.18 });
      const teapotBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), porcelainMat);
      teapotBody.scale.set(1, 1.25, 1);
      teapotBody.position.set(centerX - 0.28, 1.03, northZ - 0.18);
      vitrineGroup.add(teapotBody);

      const sugarBowl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), porcelainMat);
      sugarBowl.position.set(centerX - 0.05, 0.98, northZ - 0.18);
      vitrineGroup.add(sugarBowl);

      const teacup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.032, 0.06, 16), porcelainMat);
      teacup.position.set(centerX + 0.16, 0.94, northZ - 0.16);
      vitrineGroup.add(teacup);
    } else {
      const mini1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.03), mats.brass);
      mini1.position.set(centerX - 0.24, 2.88, northZ - recessDepth + 0.025);
      vitrineGroup.add(mini1);

      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.12, 0.025, 24),
        new THREE.MeshStandardMaterial({ map: createPorcelainPlateTexture(2), roughness: 0.2 })
      );
      plate.rotation.x = Math.PI / 2;
      plate.position.set(centerX - 0.22, 2.25, northZ - recessDepth + 0.02);
      vitrineGroup.add(plate);

      const bookGroup = new THREE.Group();
      bookGroup.position.set(centerX + 0.18, 1.95, northZ - 0.18);
      bookGroup.rotation.x = 0.45;
      const pageMat = new THREE.MeshStandardMaterial({ color: 0xefe6d4, roughness: 0.65 });
      const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.28), pageMat);
      leftPage.position.x = -0.11;
      leftPage.rotation.z = -0.14;
      const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.28), pageMat);
      rightPage.position.x = 0.11;
      rightPage.rotation.z = 0.14;
      bookGroup.add(leftPage, rightPage);
      vitrineGroup.add(bookGroup);

      const urn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.11, 0.26, 18),
        new THREE.MeshStandardMaterial({ color: 0x263834, roughness: 0.35, metalness: 0.4 })
      );
      urn.position.set(centerX + 0.26, 1.03, northZ - 0.18);
      vitrineGroup.add(urn);
    }

    const hitBox = new THREE.Mesh(new THREE.BoxGeometry(vW, vH, 0.45), new THREE.MeshBasicMaterial({ visible: false }));
    hitBox.position.set(centerX, vY, northZ - 0.15);
    this.registerInteractive(hitBox, exhibitId);
    vitrineGroup.add(hitBox);

    this.scene.add(vitrineGroup);
  }

  private buildShutteredWindow(
    centerX: number,
    southZ: number,
    windowTex: THREE.CanvasTexture,
    exhibitId: string
  ): void {
    const whiteShutterMat = new THREE.MeshStandardMaterial({
      color: 0xe6e5e0,
      emissive: 0x6f8ca0,
      emissiveIntensity: 0.22,
      roughness: 0.45,
    });
    const windowGlowMat = new THREE.MeshBasicMaterial({ map: windowTex });

    const windowBacking = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 3.35), windowGlowMat);
    windowBacking.position.set(centerX, 2.38, southZ + 0.73);
    windowBacking.rotation.y = Math.PI;
    this.scene.add(windowBacking);

    const windowSill = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.82), whiteShutterMat);
    windowSill.position.set(centerX, 0.73, southZ + 0.34);
    this.scene.add(windowSill);

    const createPaneledShutter = (xPos: number, rotY: number) => {
      const shutterGroup = new THREE.Group();
      shutterGroup.position.set(xPos, 2.38, southZ + 0.42);
      shutterGroup.rotation.y = rotY;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.56, 3.24, 0.055), whiteShutterMat);
      slab.castShadow = true;
      shutterGroup.add(slab);

      [-0.85, 0.75].forEach((py) => {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 1.15, 0.075),
          new THREE.MeshStandardMaterial({ color: 0xd9d8d2, roughness: 0.48 })
        );
        panel.position.y = py;
        shutterGroup.add(panel);
      });
      this.scene.add(shutterGroup);
    };

    createPaneledShutter(centerX - 0.66, 0.48);
    createPaneledShutter(centerX + 0.66, -0.48);

    const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.66, 3.3, 0.6), new THREE.MeshBasicMaterial({ visible: false }));
    hitBox.position.set(centerX, 2.38, southZ + 0.35);
    this.registerInteractive(hitBox, exhibitId);
    this.scene.add(hitBox);
  }

  private syncAnglesFromLookTarget(pos: THREE.Vector3, target: THREE.Vector3): void {
    _dir.subVectors(target, pos).normalize();
    this.pitch = Math.asin(THREE.MathUtils.clamp(_dir.y, -0.82, 0.82));
    this.yaw = Math.atan2(-_dir.x, -_dir.z);
  }

  private clampRoomBoundaries(pos: THREE.Vector3): void {
    const inDoorBand = Math.abs(pos.z) < 0.72 && this.doorOpenCurrent > 0.6;
    if (pos.x <= 6.75 && !inDoorBand) {
      pos.x = THREE.MathUtils.clamp(pos.x, -5.05, 5.9);
      pos.z = THREE.MathUtils.clamp(pos.z, -3.25, 3.85);
    } else if (pos.x > 6.75 && !inDoorBand) {
      pos.x = THREE.MathUtils.clamp(pos.x, 7.6, 12.1);
      pos.z = THREE.MathUtils.clamp(pos.z, -3.7, 3.7);
    } else {
      pos.x = THREE.MathUtils.clamp(pos.x, -5.05, 12.1);
      pos.z = THREE.MathUtils.clamp(pos.z, -0.68, 0.68);
    }

    const nextRoom: RoomId = pos.x > 6.9 ? 'adjoining-room' : 'main-salon';
    if (nextRoom !== this.currentRoom) {
      this.currentRoom = nextRoom;
      this.callbacks.onRoomChanged(nextRoom);
    }
  }

  public focusExhibit(exhibitId: string): void {
    const ex = EXHIBITS.find((e) => e.id === exhibitId);
    if (!ex) return;
    _goalCamPos.set(...ex.cameraPos);
    _goalLookTarget.set(...ex.cameraTarget);
    this.isAutoTouring = true;
    if (ex.room !== this.currentRoom) {
      this.doorOpenTarget = 1;
      this.currentRoom = ex.room;
      this.callbacks.onRoomChanged(ex.room);
    }
  }

  public centerActiveRoom(): void {
    if (this.currentRoom === 'adjoining-room') {
      _goalCamPos.set(...ADJOINING_ROOM_START.pos);
      _goalLookTarget.set(...ADJOINING_ROOM_START.target);
    } else {
      this.doorOpenTarget = 0;
      _goalCamPos.set(...MAIN_SALON_START.pos);
      _goalLookTarget.set(...MAIN_SALON_START.target);
    }
    this.isAutoTouring = true;
  }

  public enterAdjoiningRoom(): void {
    this.doorOpenTarget = 1;
    this.callbacks.onDoorOpened();
    _goalCamPos.set(...ADJOINING_ROOM_START.pos);
    _goalLookTarget.set(...ADJOINING_ROOM_START.target);
    this.isAutoTouring = true;
    this.currentRoom = 'adjoining-room';
    this.callbacks.onRoomChanged('adjoining-room');
  }

  public returnToMainSalon(): void {
    this.doorOpenTarget = 1;
    this.callbacks.onDoorOpened();
    _goalCamPos.set(...MAIN_SALON_START.pos);
    _goalLookTarget.set(...MAIN_SALON_START.target);
    this.isAutoTouring = true;
    this.currentRoom = 'main-salon';
    this.callbacks.onRoomChanged('main-salon');
  }

  public toggleZoom(): boolean {
    this.isZoomedIn = !this.isZoomedIn;
    this.targetFov = this.isZoomedIn ? 32 : 56;
    return this.isZoomedIn;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.key] = true;
    this.keys[e.key.toLowerCase()] = true;
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.key] = false;
    this.keys[e.key.toLowerCase()] = false;
  };

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastPointerPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (this.isDragging) {
      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      this.lastPointerPos = { x: e.clientX, y: e.clientY };

      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 4) {
        this.isAutoTouring = false;
        const sens = this.isZoomedIn ? 0.0018 : 0.0032;
        this.yaw -= dx * sens;
        this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -0.75, 0.75);
      }
    }

    const now = performance.now();
    if (now - this.lastRaycastMs < 45) return;
    this.lastRaycastMs = now;

    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    if (hits.length > 0 && hits[0].distance < 15) {
      const exId = String(hits[0].object.userData.exhibitId || '');
      const exhibit = EXHIBITS.find((item) => item.id === exId);
      const label =
        exId === 'east-doorway'
          ? this.currentRoom === 'main-salon'
            ? 'Open Door — Enter Hall II'
            : 'Return to Main Salon'
          : exhibit
            ? exhibit.title
            : 'Inspect Exhibit';
      this.callbacks.onHoverExhibit(exId, label, e.clientX, e.clientY);
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.callbacks.onHoverExhibit(null, null, 0, 0);
      this.renderer.domElement.style.cursor = this.isDragging ? 'grabbing' : 'grab';
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    const moveDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);

    if (moveDist < 6) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      if (hits.length > 0 && hits[0].distance < 15) {
        const exId = String(hits[0].object.userData.exhibitId || '');
        if (exId === 'east-doorway') {
          if (this.currentRoom === 'main-salon') {
            this.enterAdjoiningRoom();
          } else {
            this.returnToMainSalon();
          }
        } else if (exId) {
          this.callbacks.onSelectExhibit(exId);
          this.focusExhibit(exId);
        }
      }
    }
  };

  private onResize = () => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  private onWebGLContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private onWebGLContextRestored = () => {
    this.callbacks.onContextLost(false);
  };

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('webglcontextlost', this.onWebGLContextLost);
    canvas.addEventListener('webglcontextrestored', this.onWebGLContextRestored);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const nowMs = performance.now();
    const elapsedSec = nowMs * 0.001;

    if (Math.abs(this.camera.fov - this.targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, this.targetFov, 8, dt);
      this.camera.updateProjectionMatrix();
    }

    if (Math.abs(this.doorOpenCurrent - this.doorOpenTarget) > 0.002) {
      this.doorOpenCurrent = THREE.MathUtils.damp(this.doorOpenCurrent, this.doorOpenTarget, 5.5, dt);
      const swingAngle = this.doorOpenCurrent * (Math.PI * 0.48);
      this.leftDoorPivot.rotation.y = swingAngle;
      this.rightDoorPivot.rotation.y = -swingAngle;
    }

    const forwardInput =
      (this.keys.w || this.keys.ArrowUp || this.touchMove.forward ? 1 : 0) -
      (this.keys.s || this.keys.ArrowDown || this.touchMove.backward ? 1 : 0);
    const strafeInput =
      (this.keys.d || this.keys.ArrowRight || this.touchMove.right ? 1 : 0) -
      (this.keys.a || this.keys.ArrowLeft || this.touchMove.left ? 1 : 0);

    if (forwardInput !== 0 || strafeInput !== 0) {
      this.isAutoTouring = false;
      const speed = 3.5 * dt;
      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      this.camera.position.addScaledVector(_forward, forwardInput * speed);
      this.camera.position.addScaledVector(_right, strafeInput * speed);
      this.camera.position.y = 1.76;
      this.clampRoomBoundaries(this.camera.position);
    }

    if (this.isAutoTouring) {
      const alpha = 1 - Math.exp(-3.8 * dt);
      this.camera.position.lerp(_goalCamPos, alpha);
      _currentLookTarget.lerp(_goalLookTarget, alpha);
      this.camera.lookAt(_currentLookTarget);
      this.syncAnglesFromLookTarget(this.camera.position, _currentLookTarget);

      if (
        this.camera.position.distanceTo(_goalCamPos) < 0.02 &&
        _currentLookTarget.distanceTo(_goalLookTarget) < 0.02
      ) {
        this.isAutoTouring = false;
      }
    } else {
      _dir.set(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch)
      );
      _currentLookTarget.copy(this.camera.position).add(_dir);
      this.camera.lookAt(_currentLookTarget);
    }

    // Animate Room I floating circular dust motes
    if (this.dustMotes) {
      const t = elapsedSec * 0.35;
      this.dustMotes.position.y = Math.sin(t) * 0.06;
      this.dustMotes.position.x = Math.cos(t * 0.8) * 0.04;
    }

    // Animate 3D galloping Merani horse & subtle Baratashvili hologram breathing every frame
    if (this.meraniPyramid) {
      this.meraniPyramid.update(elapsedSec);
    }
    if (this.mirrorFigureMesh) {
      this.mirrorFigureMesh.position.y = 1.02 + Math.sin(elapsedSec * 1.4) * 0.014;
      const mat = this.mirrorFigureMesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.78 + Math.sin(elapsedSec * 2.1) * 0.06;
    }

    // Update animated Hall II canvas textures at ~24fps when inside or near Hall II
    if (nowMs - this.lastDynamicTexMs > 42) {
      this.lastDynamicTexMs = nowMs;
      if (this.currentRoom === 'adjoining-room' || this.doorOpenCurrent > 0.25) {
        this.meraniBaseUpdater?.update(elapsedSec);
        this.monitorUpdaters.forEach((m) => m.update(elapsedSec));
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private startLoop(): void {
    this.clock.start();
    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(this.tick, 16);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const canvas = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('pointerup', this.onPointerUp);
    canvas.removeEventListener('webglcontextlost', this.onWebGLContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onWebGLContextRestored);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          Object.values(m).forEach((val) => {
            if (val && typeof (val as THREE.Texture).dispose === 'function') {
              (val as THREE.Texture).dispose();
            }
          });
          m.dispose();
        });
      }
    });

    this.envRT?.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
