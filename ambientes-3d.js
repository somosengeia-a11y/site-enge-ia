import { buildSector } from './ambientes-3d-cenas.js';
import { sectors } from './ambientes-3d-setores.js';
import { showOperationsGuide } from './ambientes-3d-guia.js';
import { DRACOLoader } from './assets/vendor/three-0.170.0/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from './assets/vendor/three-0.170.0/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from './assets/vendor/three-0.170.0/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from './assets/vendor/three-0.170.0/build/three.module.min.js';
import { OrbitControls } from './assets/vendor/three-0.170.0/examples/jsm/controls/OrbitControls.js';

const canvas = document.querySelector('#world');
const loading = document.querySelector('#loading');
const view = document.querySelector('#sceneView');
const previewMode = document.documentElement.classList.contains('scene-preview');
const embeddedMode = document.documentElement.classList.contains('scene-embedded');
const compact = previewMode || matchMedia('(max-width: 700px)').matches;
function createRenderer() {
  try {
    return new THREE.WebGLRenderer({canvas, antialias: true, alpha: false});
  } catch (error) {
    loading.querySelector('b').textContent = 'O navegador não conseguiu iniciar o 3D.';
    const retry = document.createElement('button');
    retry.textContent = 'Tentar novamente';
    retry.onclick = () => location.reload();
    loading.replaceChildren(loading.querySelector('b'),retry);
    throw error;
  }
}
const renderer = createRenderer();
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1 : 1.4));
renderer.shadowMap.enabled = !compact;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const studio = new RoomEnvironment();
const reflectionGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = reflectionGenerator.fromScene(studio, .025).texture;
scene.environmentIntensity = .58;
studio.dispose();
reflectionGenerator.dispose();
scene.background = new THREE.Color('#101a27');
scene.fog = new THREE.Fog('#101a27', 170, 265);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 300);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.minPolarAngle = 0.34;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 16;
controls.maxDistance = 54;
controls.enablePan = true;

scene.add(new THREE.HemisphereLight('#cad9ed', '#475365', 2.0));
const keyLight = new THREE.DirectionalLight('#fff1d7', 3.1);
keyLight.position.set(-32, 74, 38);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -53;
keyLight.shadow.camera.right = 53;
keyLight.shadow.camera.top = 53;
keyLight.shadow.camera.bottom = -53;
keyLight.shadow.camera.far = 170;
keyLight.shadow.bias = -0.0004;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#83aaff', 1.1);
fillLight.position.set(17, 13, -15);
scene.add(fillLight);

const materials = {};
function mat(color, options = {}) {
  const key = `${color}:${JSON.stringify(options)}`;
  if (!materials[key]) materials[key] = new THREE.MeshStandardMaterial({ color, roughness: 0.76, metalness: 0.03, ...options });
  return materials[key];
}
function box(parent, size, color, position, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat(color, options));
  mesh.position.set(...position);
  mesh.castShadow = options.castShadow !== false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, topRadius, bottomRadius, height, color, position, rotation = [0, 0, 0], options = {}) {
  const { segments = 16, ...materialOptions } = options;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(topRadius, bottomRadius, height, segments), mat(color, materialOptions));
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function sphere(parent, radius, color, position, scale = [1, 1, 1], options = {}) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), mat(color, options));
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function floor(parent, width, depth, color, gridColor) {
  const base = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat(color, { roughness: 0.94 }));
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.08;
  base.receiveShadow = true;
  parent.add(base);
  const grid = new THREE.GridHelper(Math.max(width, depth), Math.round(Math.max(width, depth) * 1.3), gridColor, gridColor);
  grid.position.y = -0.065;
  grid.material.transparent = true;
  grid.material.opacity = 0.17;
  parent.add(grid);
}
function markAsset(root, data) {
  root.userData.asset = data;
  root.traverse(object => { object.userData.asset = data; });
  pickables.push(root);
  return root;
}

const pickables = [];
const crew = [];
let worldRoot = null;
let sceneKey = 'shop';
let paused = false;
let currentFacility = null;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();
const staffMarker = new THREE.Mesh(
  new THREE.RingGeometry(.38, .49, 32),
  new THREE.MeshBasicMaterial({ color: '#74f2c7', side: THREE.DoubleSide })
);
staffMarker.rotation.x = -Math.PI / 2;
staffMarker.position.y = .035;
let selectedStaff = null;


function makeToolCabinet(parent, x, z, color = '#54697d') {
  const cabinet = new THREE.Group();
  cabinet.position.set(x, 0, z);
  parent.add(cabinet);
  box(cabinet, [0.9, 1.2, 0.5], color, [0, 0.62, 0]);
  for (const y of [0.42, 0.72, 1.02]) box(cabinet, [0.64, 0.025, 0.02], '#adbac6', [0, y, 0.26]);
  box(cabinet, [0.12, 0.06, 0.035], '#dcb865', [0.22, 0.95, 0.28]);
  for (const dx of [-0.27, 0.27]) cylinder(cabinet, 0.06, 0.06, 0.08, '#252b33', [dx, 0.12, 0], [Math.PI / 2, 0, 0]);
  return cabinet;
}

function makeBench(parent, x, z) {
  const bench = new THREE.Group();
  bench.position.set(x, 0, z);
  parent.add(bench);
  box(bench, [2.2, 0.14, 0.76], '#8e6950', [0, 0.93, 0]);
  for (const dx of [-0.9, 0.9]) for (const dz of [-0.27, 0.27]) box(bench, [0.09, 0.9, 0.09], '#586676', [dx, 0.45, dz]);
  box(bench, [0.9, 0.44, 0.48], '#3c4b58', [0.48, 1.21, 0]);
  for (const dx of [0.22, 0.43, 0.64]) box(bench, [0.025, 0.12, 0.5], '#8695a2', [dx, 1.24, 0.25]);
  cylinder(bench, 0.1, 0.1, 0.38, '#d3a54f', [-0.55, 1.17, 0.02], [0, 0, Math.PI / 2]);
  return bench;
}

function makeCar(parent, x, z, color, data) {
  const car = new THREE.Group();
  car.position.set(x, 0, z);
  parent.add(car);
  // Lift frame and rubber pads.
  for (const dx of [-1.42, 1.42]) {
    box(car, [0.15, 1.12, 0.16], '#546477', [dx, 0.56, 0.02]);
    box(car, [0.17, 0.07, 3.3], '#718194', [dx, 0.62, 0]);
    box(car, [0.35, 0.11, 0.42], '#c94f43', [dx * 0.79, 0.67, -1.1]);
    box(car, [0.35, 0.11, 0.42], '#c94f43', [dx * 0.79, 0.67, 1.1]);
  }
  const body = new THREE.Group();
  car.add(body);
  box(body, [1.8, 0.56, 4.2], color, [0, 0.94, 0], { metalness: 0.18, roughness: 0.36 });
  box(body, [1.5, 0.44, 1.65], color, [0, 1.36, -0.28], { metalness: 0.15, roughness: 0.35 });
  box(body, [1.38, 0.34, 1.42], '#a6c2d0', [0, 1.43, -0.3], { metalness: 0.18, roughness: 0.2, transparent: true, opacity: 0.78 });
  box(body, [1.34, 0.29, 0.56], '#94aebc', [0, 1.42, 0.63], { metalness: 0.16, roughness: 0.24 });
  box(body, [1.82, 0.13, 0.2], '#f1e6be', [0, 1.0, -2.04], { emissive: '#d6bd81', emissiveIntensity: 0.12 });
  box(body, [1.78, 0.14, 0.18], '#b84b45', [0, 1.0, 2.08]);
  for (const dx of [-0.94, 0.94]) for (const dz of [-1.36, 1.36]) {
    const wheel = cylinder(body, 0.37, 0.37, 0.2, '#1c232b', [dx, 0.55, dz], [0, 0, Math.PI / 2], { segments: 20, roughness: 0.94 });
    cylinder(body, 0.19, 0.19, 0.21, '#a9b5bd', [dx * 1.01, 0.55, dz], [0, 0, Math.PI / 2], { segments: 16, metalness: 0.55, roughness: 0.36 });
    wheel.castShadow = true;
  }
  box(car, [3.7, 0.025, 0.045], '#d4aa5c', [0, 0.04, 0]);
  markAsset(car, data);
  return car;
}

function makePlane(parent, x, z, color, trim, variant, data) {
  const plane = new THREE.Group();
  plane.position.set(x, 0.2, z);
  parent.add(plane);
  const fuselageLength = variant === 'trainer' ? 8.5 : 10.6;
  const fuselage = cylinder(plane, 0.42, 0.62, fuselageLength, color, [0, 1.48, 0], [Math.PI / 2, 0, 0], { segments: 18, metalness: 0.13, roughness: 0.42 });
  fuselage.scale.x = variant === 'jet' ? 0.82 : 1;
  // The nose points toward the open hangar door (-Z).
  const noseLength = variant === 'jet' ? 1.55 : 1.05;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.43, noseLength, 16), mat(trim, { metalness: 0.18, roughness: 0.32 }));
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 1.48, -fuselageLength / 2 - noseLength / 2 + 0.18);
  nose.castShadow = true;
  plane.add(nose);
  box(plane, [variant === 'trainer' ? 7.2 : 9.5, 0.15, variant === 'jet' ? 1.25 : 1.45], color, [0, 1.4, 0.25], { metalness: 0.14, roughness: 0.42 });
  box(plane, [4.4, 0.11, 0.82], trim, [0, 1.43, 0.22], { metalness: 0.12 });
  box(plane, [4.0, 0.12, 0.76], color, [0, 1.52, fuselageLength / 2 - 0.55]);
  box(plane, [0.16, 1.0, 0.88], trim, [0, 1.87, fuselageLength / 2 - 0.7]);
  // Cockpit and a short row of side windows make the fuselage easy to read from above.
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), mat('#84a9bc', { metalness: 0.18, roughness: 0.2, transparent: true, opacity: 0.86 }));
  glass.scale.set(0.85, 0.53, 0.9);
  glass.position.set(0, 1.76, -fuselageLength / 2 + 0.8);
  plane.add(glass);
  for (const side of [-1, 1]) for (let i = 0; i < (variant === 'trainer' ? 2 : 4); i++) {
    sphere(plane, 0.11, '#a9c4d1', [side * 0.43, 1.59, -1.9 + i * 0.72], [1, 0.55, 0.75], { emissive: '#5f8090', emissiveIntensity: 0.08 });
  }
  for (const side of [-1, 1]) {
    const podZ = variant === 'trainer' ? -0.05 : 0.22;
    cylinder(plane, 0.33, 0.4, 1.82, '#394957', [side * (variant === 'trainer' ? 1.1 : 1.9), 1.14, podZ], [Math.PI / 2, 0, 0], { segments: 16, roughness: 0.54 });
    cylinder(plane, 0.15, 0.15, 0.08, '#1e2d38', [side * (variant === 'trainer' ? 1.1 : 1.9), 1.14, podZ - 0.92], [Math.PI / 2, 0, 0], { segments: 16 });
    cylinder(plane, 0.14, 0.14, 0.07, '#9eabb2', [side * 0.72, 0.24, -0.22], [Math.PI / 2, 0, 0], { segments: 12 });
  }
  cylinder(plane, 0.15, 0.16, 0.08, '#313c45', [0, 0.2, fuselageLength / 2 - 0.46], [Math.PI / 2, 0, 0], { segments: 12 });
  box(plane, [0.1, 0.75, 0.1], '#5d6970', [-0.45, 0.46, 0.34]);
  box(plane, [0.1, 0.75, 0.1], '#5d6970', [0.45, 0.46, 0.34]);
  markAsset(plane, data);
  return plane;
}

function makeMechanic(parent, x, z, color, offset = 0, outfit = 'workwear') {
  const person = new THREE.Group();
  person.position.set(x, 0, z);
  person.rotation.y = Math.PI * 0.84;
  parent.add(person);



  const hardHat = outfit === 'workwear';
  const skin = ['#a87454', '#d7ab88', '#81543e', '#c59372'][crew.length % 4];
  const pants = outfit === 'office' ? '#263344' : outfit === 'clinical' ? color : '#43596a';
  sphere(person, .29, color, [0, 1.0, 0], [.84, 1.18, .58]);
  box(person, [.24, .27, .025], outfit === 'office' ? '#e3e7e9' : color, [0, 1.12, -.16]);
  box(person, [.10, .085, .035], '#e6edf2', [.10, 1.13, -.179]);
  box(person, [0.2, 0.16, 0.3], '#dde3e5', [0, 0.72, 0]);
  sphere(person, .155, skin, [0, 1.53, -.01], [.87, 1.1, .9]);
  sphere(person, hardHat ? .18 : .149, hardHat ? '#e2b34b' : '#443026', [0, 1.65, -.01], [1.1, .53, 1]);
  if (hardHat) cylinder(person, .192, .192, .038, '#e2b34b', [0, 1.624, -.02]);
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.25, 1.24, -0.02);
    person.add(arm);
    cylinder(arm, .079, .057, .44, color, [0,-.20,0], [0,0,.06 * side], {segments: 8});
    sphere(arm, .064, skin, [0, -0.49, -0.02], [0.9, 0.86, 0.9]);
    if (hardHat && side > 0) cylinder(arm, 0.035, 0.035, 0.42, '#b8c2c5', [0.08, -0.44, -0.16], [0.3, 0.1, -0.6], { segments: 8, metalness: 0.6, roughness: 0.35 });
    arms.push(arm);
  }
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.115, 0.7, 0);
    person.add(leg);
    cylinder(leg, .084, .061, .49, pants, [0,-.21,0], [0,0,0], {segments: 8});
    box(leg, [0.2, 0.13, 0.3], '#303b45', [0.025, -0.43, -0.045]);
    legs.push(leg);
  }
  if (hardHat) { for (const side of [-1, 1]) box(person, [.036,.44,.022], '#edd073', [side*.115,1.02,-.15]); }
  const actor = { group: person, legs, arms, phase: offset, home: new THREE.Vector3(x, 0, z), walking: false };
  crew.push(actor);
  return actor;
}

function addSafetyMarkings(parent, x, z, width, depth) {
  box(parent, [width, 0.025, 0.07], '#dfbb67', [x, 0.01, z - depth / 2]);
  box(parent, [width, 0.025, 0.07], '#dfbb67', [x, 0.01, z + depth / 2]);
  box(parent, [0.07, 0.025, depth], '#dfbb67', [x - width / 2, 0.01, z]);
  box(parent, [0.07, 0.025, depth], '#dfbb67', [x + width / 2, 0.01, z]);
}


const draco = new DRACOLoader();
draco.setDecoderPath('assets/ambientes-3d/draco/');
draco.setWorkerLimit(2);
const loader = new GLTFLoader().setDRACOLoader(draco);
const models = new Map();
const progress = document.querySelector('#modelProgress');
let pending = 0;
let failed = 0;
let redraw = true;
function updateProgress() {
  progress.hidden = !pending && !failed;
  progress.textContent = pending ? 'Carregando modelos · ' + pending + (pending === 1 ? ' restante' : ' restantes') :
    failed ? 'Modelo simplificado em ' + failed + ' posições. Selecione o ambiente para tentar de novo.' : '';
}
const planeFleet = [
  ['pa28', 'Piper PA-28 · monomotor', 8],
  ['ask21', 'ASK 21 · planador', 11],
  ['heli', 'Airbus H135 · helicóptero', 9.5],
  ['citation', 'Cessna Citation · jato executivo', 11],
  ['atr42', 'ATR 42 · turboélice regional', 13],
  ['e190', 'Embraer E190 · jato regional', 13],
  ['bae146', 'BAe 146 · quadrimotor regional', 12],
  ['a319', 'Airbus A319 · jato de corredor único', 14],
  ['beluga', 'Airbus Beluga · cargueiro especial', 15],
  ['b744', 'Boeing 747-400 · jato de dois conveses', 15.5]
];
const carFleet = [
  ['gm-onix', 'Chevrolet Onix · hatch', 4.16],
  ['audi-a6', 'Audi A6 · sedã', 4.94],
  ['gm-s10', 'Chevrolet S10 · picape', 5.36],
  ['mercedes-sprinter', 'Mercedes-Benz Sprinter · van', 5.9],
  ['bmw-i3', 'BMW i3 · elétrico urbano', 4.01],
  ['vw-fusca', 'Volkswagen Fusca · clássico', 4.08],
  ['ford-mustang', 'Ford Mustang · esportivo', 4.83],
  ['mitsubishi-pajero', 'Mitsubishi Pajero · 4×4', 4.7],
  ['porsche-taycan', 'Porsche Taycan · elétrico esportivo', 4.97],
  ['bmw-m3', 'BMW M3 E30 · cupê dos anos 80', 4.35]
];
function installModel(vehicle, file, length, hangar, elevation) {
  const owner = worldRoot;
  pending++;
  updateProgress();
  if (!models.has(file)) {
    models.set(file, loader.loadAsync('assets/ambientes-3d/' + file + '.glb')
      .then(result => result.scene).catch(error => {
        models.delete(file);
        console.warn('Falha ao carregar o modelo ' + file, error);
        return null;
      }));
  }
  models.get(file).then(source => {
    if (owner !== worldRoot || vehicle.parent !== worldRoot) return;
    pending--;
    if (!source) failed++;
    updateProgress();
    redraw = true;
    if (!pending && tour.running) scheduleTour();
    if (!source) return;
    const model = new THREE.Group();
    const instance = source.clone(true);

    model.add(instance);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    if (!hangar && size.x > size.z) model.rotation.y = Math.PI / 2;
    model.scale.setScalar(length / Math.max(size.x, size.z));
    bounds.setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    model.position.set(-center.x, elevation - bounds.min.y, -center.z);
    for (const child of [...vehicle.children]) {
      child.traverse(part => part.geometry?.dispose());
      vehicle.remove(child);
    }
    model.traverse(part => {
      part.userData.asset = vehicle.userData.asset;
      if (part.isMesh) {
        part.userData.sharedGeometry = true;
        part.castShadow = true;
        part.receiveShadow = true;
      }
    });
    vehicle.add(model);
  });
}

function beam(root, a, b, color, thickness = .22) {
  const from = new THREE.Vector3(...a);
  const delta = new THREE.Vector3(...b).sub(from);
  const member = box(root, [thickness, delta.length(), thickness], color, from.addScaledVector(delta, .5).toArray());
  member.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
}

function buildStructure(root, width, depth, hangar) {
  const half = width / 2;
  const back = -depth / 2;
  const h = hangar ? 10 : 5.6;
  const rise = hangar ? 5 : 1.7;
  const steel = '#324e64';
  floor(root, width, depth, '#68747e', '#a4afb3');
  box(root, [width, .5, depth], '#3b4854', [0, -.4, 0]);
  box(root, [width, h, .32], '#677f8e', [0, h / 2, back]);
  box(root, [.32, h, depth * .65], '#5f7889', [-half, h / 2, back + depth * .325]);
  box(root, [.32, 1.15, depth], '#4b6678', [half, .575, 0]);
  const roof = new THREE.Group();
  roof.name = 'roof';
  roof.visible = false;
  root.add(roof);
  for (let i = 0; i <= 6; i++) {
    const z = back + i * depth / 6;
    for (const x of [-half, half]) {
      box(root, [.45, h, .52], steel, [x, h / 2, z]);
      box(root, [.74, .14, .76], '#a8b6bb', [x, 0, z]);
      beam(i === 0 || i === 6 ? root : roof, [x, h, z], [0, h + rise, z], steel, .31);
    }
    const frame = i === 0 || i === 6 ? root : roof;
    beam(frame, [-half, h, z], [half, h, z], steel);
    for (let j = -3; j <= 3; j++) {
      const x = j * half / 4;
      beam(frame, [x, h + rise * (1 - Math.abs(x / half)), z], [x + half / 4, h, z], steel, .14);
    }
  }
  for (const side of [-1, 1]) {
    box(roof, [Math.hypot(half, rise), .24, depth], '#6b8999', [side * half / 2, h + rise / 2, 0]).rotation.z = -side * Math.atan2(rise, half);
    box(root, [.24, .24, depth], steel, [side * half, h, 0]);
    if (hangar) {
      const x = side * (half - 3);
      box(root, [6, h - .5, .6], '#4d677b', [x, (h - .5) / 2, -back]);
      for (let j = -2; j <= 2; j++) box(root, [.1, h - .5, .1], '#7591a3', [x + j, (h - .5) / 2, -back + .32]);
    }
  }
  for (let x = -half + 2.5; x < half - 1; x += hangar ? 6 : 4.2) {
    box(root, [hangar ? 4.2 : 3, .7, .08], '#add4e5', [x, h - 1.05, back + .2], { emissive: '#82b0cc', emissiveIntensity: .48 });
    box(root, [.12, h, .1], steel, [x + 1.75, h / 2, back + .21]);
    if (!hangar) {
      box(root, [3.5, 2.9, .16], '#354d5e', [x, 1.45, back + .25]);
      for (let y = .34; y < 2.9; y += .34) box(root, [3.42, .035, .06], '#748d9e', [x, y, back + .35]);
    }
  }
  for (let x = -half + 1; x < half - 1; x += 2.5) {
    box(root, [1.3, .015, .13], '#f0cf79', [x, -.045, 0]);
    box(root, [1.3, .015, .13], '#f0cf79', [x, -.045, hangar ? 1.25 : .8]);
  }
}

function addEquipment(root, x, z, hangar, i) {
  const color = hangar ? '#d3a651' : '#ab5141';
  const cartX = x + (hangar ? 6.6 : 3.2);
  const cartZ = z + (hangar ? 1.5 : 1.2);
  for (const dx of [-.30,.30]) for (const dz of [-.41,.41]) {
    cylinder(root,.103,.103,.072,'#29343c',[cartX+dx,.11,cartZ+dz],[0,0,Math.PI/2],{segments:8});
  }
  box(root,[.73,.17,1.1],color,[cartX,.29,cartZ]);
  box(root,[.65,.31,.72],hangar ? '#4c687d' : '#687f89',[cartX,.51,cartZ-.1]);
  for (const dx of [-.3,.3]) box(root,[.04,.68,.04],'#7c8f9c',[cartX+dx,.57,cartZ+.48]);
  box(root,[.65,.06,.055],'#8193a1',[cartX,.91,cartZ+.48]);
  if (hangar) {
    for (const dx of [-.54,.54]) {
      cylinder(root,.032,.18,.3,'#d69440',[cartX+dx,.14,cartZ+1.03],[0,0,0],{segments:9});
      box(root,[.36,.035,.35],'#323e43',[cartX+dx,.01,cartZ+1.03]);
    }
  } else {
    box(root,[.49,.13,.36],'#273440',[x+1.35,1.1,z]);
    box(root,[.42,.29,.055],'#457991',[x+1.35,1.28,z-.15]).rotation.x=-.23;
  }
  makeToolCabinet(root, x, z, i % 2 ? '#b05040' : '#3d607f');
  makeBench(root, x + (hangar ? 2.3 : 1.75), z);
  cylinder(root, .26, .26, .96, hangar ? '#c99542' : '#b54b3c', [x - .62, .31, z], [0, 0, Math.PI / 2], { segments: 12 });
  box(root, [.34, .2, .35], '#334c60', [x - .62, .61, z]);
  if (!hangar) {
    for (let level = 0; level < 3; level++) cylinder(root, .35, .35, .18, '#24303a', [x + 3, level * .18 + .04, z], [0, 0, 0], { segments: 14 });
    return;
  }
  const serviceX = x + 6.3;
  box(root,[.69,.55,.48],'#536d81',[serviceX,.51,z-1.17]);
  cylinder(root,.22,.22,.15,'#2a4252',[serviceX, .58,z-.88],[Math.PI/2,0,0],{segments:16});
  cylinder(root,.14,.14,.17,'#c39045',[serviceX,.58,z-.88],[Math.PI/2,0,0],{segments:16});
  for (const dx of [-.24,.24]) cylinder(root,.105,.105,.08,'#2a3235',[serviceX+dx,.11,z-1.04],[0,0,Math.PI/2],{segments:12});
  const px = x + 4.7;
  for (let step = 0; step < 6; step++) {
    box(root, [1.1, .13, .4], '#c69843', [px, .15 + step * .27, z + step * .3]);
  }
  box(root, [1.3, .15, .85], '#a67b3e', [px, 1.65, z + 1.83]);
  for (const end of [-.6, .6]) {
    beam(root, [px + end, .8, z], [px + end, 2.42, z + 1.83], '#547285', .07);
    beam(root, [px + end, .05, z + 1.83], [px + end, 2.42, z + 1.83], '#547285', .07);
  }
}

function addHangarOffices(root) {
  const rooms = [
    ['Coordenação', 'Distribuição de equipes e acompanhamento das ordens de serviço.', 'Coordenador de manutenção', 'Priorização das ordens de serviço'],
    ['Planejamento', 'Programação das intervenções e conferência da documentação técnica.', 'Planejador de manutenção', 'Programação das próximas inspeções'],
    ['Qualidade', 'Revisão de registros e verificação dos itens pendentes.', 'Inspetor de qualidade', 'Auditoria dos registros de manutenção']
  ];
  return rooms.map(([name, description, role, task], i) => {
    const x = (i - 1) * 14;
    const z = -24.1;
    const room = new THREE.Group();
    room.position.set(x, 0, z);
    root.add(room);
    box(room, [12.6, .08, 4.35], '#345165', [0, -.035, 0]);
    box(room, [12.6, 2.8, .14], '#5d7f91', [0, 1.4, -2.15]);
    for (const side of [-1, 1]) {
      box(room, [.12, 2.8, 4.3], '#567688', [side * 6.24, 1.4, 0]);
      box(room, [4.95, .18, .15], '#7494a2', [side * 3.7, .12, 2.1]);
      box(room, [4.95, .18, .15], '#7494a2', [side * 3.7, 2.45, 2.1]);
      box(room, [4.95, 2.2, .06], '#9ed0e5', [side * 3.7, 1.3, 2.1], { transparent: true, opacity: .19, depthWrite: false }).userData.passThrough = true;
    }
    for (const dx of [-4, -.85, 2.3]) {
      box(room, [1.9, .14, .8], '#bd9e73', [dx, .9, -1.05]);
      for (const leg of [-.8, .8]) box(room, [.08, .84, .55], '#3b4e60', [dx + leg, .44, -1.05]);
            box(room, [.69,.41,.08], '#16283d', [dx,1.22,-1.25]);
      box(room, [.60,.32,.012], '#46889b', [dx,1.22,-1.204], {emissive:'#376f8b',emissiveIntensity:.44});
      box(room, [.048,.19,.075], '#263947', [dx,1.028,-1.25]);
      box(room, [.43,.029,.16], '#263947', [dx,.991,-.78]);
      box(room, [.083,.036,.099], '#263947', [dx+.32,.996,-.78]);
      box(room, [.19,.41,.46], '#2f4252', [dx+.54,.25,-1.08]);
      for (let line=0; line<3; line++) box(room,[.37,.014,.012],'#a3d4df',[dx-.034,1.30-line*.067,-1.19]);
      box(room, [.47, .12, .48], '#294153', [dx, .5, -.12]);
      box(room, [.47, .52, .1], '#294153', [dx, .72, .07]);
      box(room, [.58, .05, .32], '#dae5e9', [dx + .52, .99, -.94]);
    }
    box(room, [1.25, 1.85, .5], '#455f73', [4.9, .92, -1.58]);
    box(room, [1.7, 1.05, .06], '#e6edf0', [4.75, 1.72, -2.02]);
    const sign = document.createElement('canvas');
    sign.width = 512;
    sign.height = 100;
    const ink = sign.getContext('2d');
    ink.fillStyle = '#123449';
    ink.fillRect(0, 0, 512, 100);
    ink.font = '600 46px sans-serif';
    ink.fillStyle = '#e5f6ff';
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.fillText(name, 256, 51);
    const texture = new THREE.CanvasTexture(sign);
    texture.colorSpace = THREE.SRGBColorSpace;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.7, .72), new THREE.MeshBasicMaterial({ map: texture }));
    panel.position.set(0, 2.72, -1.94);
    panel.userData.ownedMaterial = true;
    room.add(panel);
    const entry = { index: 'E' + (i + 1), name, description, x, z, office: true, mechanics: [] };
    markAsset(room, entry);
    const actor = makeMechanic(root, x + 2.3, z + .63, '#566da2', i * 2, 'office');
    actor.route = [.35, 0];
    actor.facing = 0;
    entry.mechanics.push(registerStaff(actor, entry, role, task));
    return entry;
  });
}

function registerStaff(actor, station, role, task) {
  const person = { actor, station, role, task };
  markAsset(actor.group, person);
  return person;
}

function buildFacility(root, hangar) {
  const fleet = hangar ? planeFleet : carFleet;
  const width = hangar ? 17 : 7.4;
  const depth = hangar ? 20 : 9.6;
    buildStructure(root, width * 5 + 4, depth * 2 + (hangar ? 13 : 7), hangar);
  const edgeZ = -(depth + (hangar ? 6.5 : 3.5)) + .8;
  for (let x = -2 * width; x <= 2 * width; x += width) {
    for (const side of [-1,1]) {
      const rackX = x + side * (hangar ? 2 : 1.02);
      box(root,[.11,1.95,.43],'#436075',[rackX,.98,edgeZ]);
      box(root,[.12,1.95,.08],'#bb923f',[rackX,.98,edgeZ+.24]);
    }
    for (const y of [.18,.78,1.39]) {
      box(root,[hangar ? 4 : 2.04,.09,.54],'#677e8a',[x,y,edgeZ]);
      for (const dx of [-.64,0,.64]) box(root,[.46,.29,.46],y>.6 ? '#9e8464' : '#496e83',[x+dx,y+.2,edgeZ]);
    }
  }
  const entries = fleet.map(([file, type, length], i) => {
    const x = (i % 5 - 2) * width;
    const z = (Math.floor(i / 5) - .5) * (depth + (hangar ? 4 : 2));
    const index = String(i + 1).padStart(2, '0');
    const tasks = hangar
      ? ['Inspeção estrutural', 'Revisão de sistemas', 'Verificação de propulsão', 'Inspeção de cabine', 'Revisão do trem de pouso']
      : ['Diagnóstico eletrônico', 'Revisão de suspensão', 'Inspeção de freios', 'Troca de pneus', 'Revisão preventiva'];
    const task = tasks[i % tasks.length];
    const specialties = hangar
      ? ['Mecânico de estruturas', 'Técnico de sistemas de bordo', 'Mecânico de propulsão', 'Técnico de interiores', 'Mecânico de trem de pouso']
      : ['Técnico de diagnóstico', 'Mecânico de suspensão', 'Mecânico de freios', 'Técnico de pneus', 'Mecânico de revisão'];
    const roles = [
      [specialties[i % specialties.length], task],
      ['Técnico de apoio', 'Preparação de ferramentas e componentes'],
      ['Inspetor de manutenção', 'Conferência do checklist'],
      [hangar ? 'Técnico de apoio em solo' : 'Preparador de ferramentas', hangar ? 'Levar equipamento até a área sinalizada' : 'Separar peças e ferramentas para a baia'],
      [hangar ? 'Auxiliar de manutenção aeronáutica' : 'Auxiliar de oficina', 'Conferir a próxima ordem na estação']
    ];
    const data = {
      index, name: type.split(' · ')[0] + ' · ' + task, x, z,
      description: 'Estação ' + index + ' · ' + type.split(' · ')[1] + '.',
      mechanics: []
    };
    addSafetyMarkings(root, x, z, width - .75, depth - 1.1);
    const raised = !hangar && i % 2 === 0;
    const vehicle = hangar
      ? makePlane(root, x, z, '#cbd9df', '#547b9c', 'trainer', data)
      : makeCar(root, x, z, ['#4777a4','#a64f42','#90a69e'][i % 3], data);
    installModel(vehicle, file, length, hangar, raised ? .65 : 0);
    addEquipment(root, x - width * .34, z - depth * .4, hangar, i);
    const offsets = hangar ? [[-2.1,-2.5],[2.8,2.6],[-4.8,3.1],[-6.2,5.3],[5.6,-3.3]] : [[-1.55,.75],[1.65,.7],[2.3,2.8],[-2.9,2.45],[2.75,-2.2]];
    offsets.forEach(([dx,dz], j) => {
      const actor = makeMechanic(root, x + dx, z + dz, ['#4a7393','#bc764a','#7a8d60','#9a744d','#667fa1'][j], i * 1.13 + j * 2.4);
      actor.facing = Math.atan2(dx, dz);
      actor.group.rotation.y = actor.facing;
      actor.route = j === 0 || j === 2 ? [0,.48]
        : j === 1 ? [hangar ? 2.6 : 1.0, 0]
        : [0, hangar ? 4.4 : 2.3];
      data.mechanics.push(registerStaff(actor, data, ...roles[j]));
    });
    if (raised) {
      for (const side of [-1, 1]) {
        box(root, [.24, 2.8, .29], '#296a90', [x + side * 1.97, 1.4, z - .65]);
        box(root, [.65, .09, .56], '#3e586a', [x + side * 1.97, .05, z - .65]);
        box(root, [.9, .12, .17], '#d2a340', [x + side * 1.55, .63, z - .45]);
        box(root, [.9, .12, .17], '#d2a340', [x + side * 1.55, .63, z + .8]);
      }
    }
    return data;
  });
  return {
    entries: hangar ? [...entries, ...addHangarOffices(root)] : entries, itemCount: entries.length, mechanicCount: entries.length * 5,
    info: {
      name: hangar ? 'Hangar de manutenção' : 'Oficina mecânica',
      description: hangar ? 'Duas linhas de manutenção e três escritórios para coordenação, planejamento e qualidade.' : 'Baias de diagnóstico e revisão com elevadores, bancadas, compressores e áreas de circulação.',
      index: '—', mechanics: []
    },
    camera: hangar ? [29, 108, 81] : [14, 52, 42], target: [0, 0, 0],
    label: hangar ? 'HANGAR PRINCIPAL' : 'CENTRO DE MANUTENÇÃO',
    subtitle: entries.length + (hangar ? ' aeronaves' : ' veículos') + ' · ' + entries.length * 5 + ' mecânicos' + (hangar ? ' · 3 escritórios' : '')
  };
}

function setDetails(selection) {
  selectedStaff = selection.actor ? selection : null;
  staffMarker.removeFromParent();
  if (selectedStaff) selectedStaff.actor.group.add(staffMarker);
  const data = selectedStaff ? selectedStaff.station : selection;
  document.querySelector('#stationSelect').value = data.index === '—' ? '' : data.index;
  document.querySelector('#detailIndex').textContent = data.index || '01';
  document.querySelector('#assetName').textContent = selectedStaff ? selectedStaff.role : data.name;
  document.querySelector('#assetDescription').textContent = selectedStaff ? selectedStaff.task + ' · ' + data.name.split(' · ')[0] : data.description;
  const pending = document.querySelector('#stationPending');
  pending.hidden = !data.pending;
  pending.textContent = data.pending ? 'Pendência simulada: ' + data.pending : '';
  for (const button of document.querySelectorAll('#sectorFlow button')) {
    button.setAttribute('aria-pressed', String(button.dataset.index === data.index));
  }
  const list = document.querySelector('#mechanicsList');
  list.replaceChildren(...data.mechanics.map(person => {
    const row = document.createElement('button');
    row.type = 'button';
    row.setAttribute('aria-pressed', String(person === selectedStaff));
    row.dataset.crewRole = person.role;
    row.addEventListener('click', () => {
      pauseTour();
      frameStation(data, person);
      for (const control of list.querySelectorAll('button')) {
        if (control.dataset.crewRole === person.role) control.focus();
      }
    });
    row.className = 'mechanic-row';
    const avatar = document.createElement('span');
    avatar.className = 'mechanic-avatar';
    avatar.textContent = 'M';
    const words = document.createElement('span');
    const title = document.createElement('b');
    title.textContent = person.role;
    const subtitle = document.createElement('small');
    subtitle.textContent = person.task;
    words.append(title, subtitle);
    const dot = document.createElement('i');
    if (!person.actor.walking) { avatar.classList.add('mint'); dot.classList.add('working'); }
    row.append(avatar, words, dot);
    return row;
  }));
}

function clearWorld() {
  staffMarker.removeFromParent();
  selectedStaff = null;
  if (worldRoot) {
    scene.remove(worldRoot);
    worldRoot.traverse(object => {
      if (!object.userData.sharedGeometry) object.geometry?.dispose();
      if (object.userData.ownedMaterial) {
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
  }
  worldRoot = new THREE.Group();
  scene.add(worldRoot);
  crew.length = 0;
  pickables.length = 0;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const tour = { running: !reducedMotion.matches, index: 0, nextStation: 1, nextAt: 0, transition: null };
const overviewDuration = 4500;
const stationDuration = 10000;

function updateTour() {
  const toggle = document.querySelector('#tourToggle');
  toggle.textContent = tour.running ? 'Pausar passeio' : 'Iniciar passeio';
  const total = (currentFacility?.entries.length ?? 0) + 1;
  document.querySelector('#tourPosition').textContent = 'Vista ' + (tour.index + 1) + ' de ' + total;
}

function scheduleTour() {
  tour.nextAt = performance.now() + (tour.index === 0 ? overviewDuration : previewMode ? 7000 : stationDuration);
  updateTour();
}

function pauseTour() {
  tour.running = false;
  tour.transition = null;
  updateTour();
}

function nextTourView() {
  const entries = currentFacility.entries;
  if (previewMode) {
    const entry = tour.index === 0 ? entries[tour.nextStation - 1] : undefined;
    frameStation(entry, null, true);
  } else {
    const nextIndex = (tour.index + 1) % (entries.length + 1);
    frameStation(entries[nextIndex - 1], null, true);
  }
  scheduleTour();
}
function setEnvironment(key, { startTour = !reducedMotion.matches } = {}) {
  pending = failed = 0;
  updateProgress();
  redraw = true;
  sceneKey = key;
  tour.running = startTour;
  tour.index = 0;
  tour.nextStation = 1;
  tour.transition = null;
  showOperationsGuide(key);
  clearWorld();
  const sector = sectors[key];
  const data = sector
    ? buildSector(worldRoot, key, { THREE, box, cylinder, beam, buildStructure, makeMechanic, markAsset, registerStaff })
    : buildFacility(worldRoot, key === 'hangar');
  const flow = document.querySelector('#sectorFlow');
  flow.hidden = !sector;
  flow.replaceChildren(...(sector ? data.entries.map(entry => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.index = entry.index;
    const title = document.createElement('strong');
    title.textContent = entry.step;
    const pending = document.createElement('span');
    pending.textContent = entry.pending;
    button.append(title, pending);
    button.addEventListener('click', () => { pauseTour(); frameStation(entry); });
    return button;
  }) : []));
  document.querySelector('#roofToggle').hidden = !worldRoot.getObjectByName('roof');
  currentFacility = data;
  scheduleTour();
  const choose = document.querySelector('#stationSelect');
  choose.replaceChildren(new Option('Visão geral', ''), ...data.entries.map(entry => new Option(entry.index + ' · ' + entry.name.split(' · ')[0], entry.index)));
  document.querySelector('#roofToggle').setAttribute('aria-pressed', 'false');
  document.querySelector('#roofToggle').textContent = 'Mostrar cobertura';
  const [cx, cy, cz] = data.camera;
  camera.position.set(cx, cy, cz);
  controls.target.set(...data.target);
  controls.minDistance = 5;
  controls.maxDistance = 200;
  controls.update();
  document.querySelector('#sceneName').textContent = sector ? data.name.toUpperCase() : key === 'shop' ? 'OFICINA MECÂNICA' : 'HANGAR DE MANUTENÇÃO';
  document.querySelector('#sceneSubtitle').textContent = data.subtitle;
  document.querySelector('#environmentLabel').textContent = data.label;
  document.querySelector('#sceneStats').innerHTML = `<b>${String(data.itemCount).padStart(2, '0')}</b> ${sector ? 'ÁREAS' : key === 'shop' ? 'VEÍCULOS' : 'AERONAVES'} <i></i> <b>${String(data.mechanicCount).padStart(2, '0')}</b> ${sector ? 'PROFISSIONAIS' : 'MECÂNICOS'}`;
  for (const button of document.querySelectorAll('[data-environment]')) {
    const active = button.dataset.environment === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  setDetails(data.info);
  if (previewMode) document.querySelector('#previewSceneLabel').textContent = 'Visão geral';
  const accessibleDescription = sector ? data.name + ' em 3D com ' + data.itemCount + ' áreas, equipamentos e profissionais.' : key === 'shop'
    ? 'Cena 3D da oficina mecânica com dez carros, equipamentos e mecânicos em cada baia.'
    : 'Cena 3D do hangar com dez aeronaves e equipes de mecânicos em cada aeronave.';
  view.setAttribute('aria-label', accessibleDescription);
  canvas.setAttribute('aria-label', accessibleDescription);
  view.classList.toggle('paused', paused);
}

function resize() {
  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  redraw = true;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);
resize();

function selectAt(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(pickables, true).find(item => item.object.userData.asset && !item.object.userData.passThrough);
  if (hit) setDetails(hit.object.userData.asset);
}
let downPoint = null;
canvas.addEventListener('wheel', pauseTour, { passive: true });
canvas.addEventListener('pointerdown', event => { pauseTour(); downPoint = [event.clientX, event.clientY]; });
canvas.addEventListener('pointerup', event => {
  if (!downPoint) return;
  const moved = Math.hypot(event.clientX - downPoint[0], event.clientY - downPoint[1]);
  downPoint = null;
  if (moved < 5) selectAt(event);
});

for (const button of document.querySelectorAll('[data-environment]')) {
  button.addEventListener('click', () => setEnvironment(button.dataset.environment, { startTour: true }));
}
function frameStation(entry, person, cinematic = false) {
  const data = currentFacility;
  let eye = data.camera;
  let target = data.target;
  if (entry) {
    const roof = worldRoot.getObjectByName('roof');
    if (roof?.visible) {
      roof.visible = false;
      const toggle = document.querySelector('#roofToggle');
      toggle.setAttribute('aria-pressed', 'false');
      toggle.textContent = 'Mostrar cobertura';
    }
    const distance = sectors[sceneKey] && !person ? 16 : entry.office ? (person ? 7.8 : 14) : person ? 5.2 : sceneKey === 'hangar' ? 14 : 6.8;
    const x = person ? person.actor.group.position.x : entry.x;
    const z = person ? person.actor.group.position.z : entry.z;
    target = [x, 1, z];
    eye = [x + distance * .55, distance * .8, z + distance];
  }
  tour.index = entry ? data.entries.indexOf(entry) + 1 : 0;
  if (entry) tour.nextStation = (tour.index % data.entries.length) + 1;
  if (previewMode) document.querySelector('#previewSceneLabel').textContent = entry ? entry.name : 'Visão geral';
  if (cinematic && !reducedMotion.matches) {
    tour.transition = {
      started: performance.now(),
      fromEye: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toEye: new THREE.Vector3(...eye),
      toTarget: new THREE.Vector3(...target)
    };
  } else {
    tour.transition = null;
    camera.position.set(...eye);
    controls.target.set(...target);
    controls.update();
  }
  setDetails(person || entry || data.info);
  updateTour();
}

document.querySelector('#tourToggle').addEventListener('click', () => {
  if (tour.running) {
    pauseTour();
  } else {
    tour.running = true;
    nextTourView();
  }
});
document.querySelector('#nextView').addEventListener('click', nextTourView);
document.querySelector('#stationSelect').addEventListener('change', event => {
  pauseTour();
  frameStation(currentFacility.entries.find(entry => entry.index === event.currentTarget.value));
});
document.querySelector('#roofToggle').addEventListener('click', event => {
  pauseTour();
  const roof = worldRoot.getObjectByName('roof');
  roof.visible = !roof.visible;
  event.currentTarget.setAttribute('aria-pressed', String(roof.visible));
  event.currentTarget.textContent = roof.visible ? 'Remover cobertura' : 'Mostrar cobertura';
});
document.querySelector('#resetView').addEventListener('click', () => { pauseTour(); frameStation(); });
document.querySelector('#motionToggle').addEventListener('click', event => {
  paused = !paused;
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(!paused));
  button.innerHTML = paused ? '▶ <span>Retomar equipe</span>' : 'Ⅱ <span>Pausar equipe</span>';
  document.querySelector('#sceneActivity').textContent = paused ? 'EQUIPE PAUSADA' : 'OPERAÇÃO EM ANDAMENTO';
  view.classList.toggle('paused', paused);
});

const requestedSector = new URLSearchParams(location.search).get('setor');
if (previewMode) document.querySelector('.intro-line .controls').append(document.querySelector('#tourToggle'));
setEnvironment(Object.hasOwn(sectors, requestedSector) || requestedSector === 'hangar' ? requestedSector : 'shop', {
  startTour: previewMode || embeddedMode || !reducedMotion.matches
});
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  loading.querySelector('b').textContent = 'Reconectando a cena 3D…';
  loading.classList.remove('hidden');
});
canvas.addEventListener('webglcontextrestored', () => { resize(); redraw = true; });

const startTime = clock.getElapsedTime();
let simulationTime = 0;
let previousFrame = 0;
let inView = true;
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) {
      redraw = true;
      if (tour.running) scheduleTour();
    }
  }, { rootMargin: '220px 0px' }).observe(canvas);
}
let lastPaint = -Infinity;
window.addEventListener('pageshow', resize);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    resize();
    if (tour.running) scheduleTour();
  }
});
function animate() {
  requestAnimationFrame(animate);
  if (document.hidden || renderer.getContext().isContextLost()) return;
  const now = performance.now();
  if (!redraw && (!inView || now - lastPaint < (compact ? 32 : 16))) return;
  lastPaint = now;
  if (inView && !pending && tour.running && now >= tour.nextAt) nextTourView();
  if (tour.transition) {
    const move = tour.transition;
    const progress = Math.min((now - move.started) / 1050, 1);
    const blend = progress * progress * (3 - 2 * progress);
    camera.position.lerpVectors(move.fromEye, move.toEye, blend);
    controls.target.lerpVectors(move.fromTarget, move.toTarget, blend);
    if (progress === 1) tour.transition = null;
  }
  const frame = clock.getElapsedTime() - startTime;
  if (!paused) simulationTime += Math.min(frame - previousFrame, .08);
  previousFrame = frame;
  const elapsed = simulationTime;
  if (!paused) {
    crew.forEach(actor => {
      const [dx, dz] = actor.route;
      const travel = Math.max(.65, Math.hypot(dx, dz) / 1.28);
      const cycle = (elapsed + actor.phase) % (travel * 2 + 4.2);
      const returning = cycle >= travel + 2.1;
      const legTime = returning ? cycle - travel - 2.1 : cycle;
      const walking = legTime < travel;
      const progress = Math.min(legTime / travel, 1);
      const amount = returning ? 1 - progress : progress;
      actor.walking = walking;
      actor.group.rotation.y = walking ? Math.atan2(-dx, -dz) + (returning ? Math.PI : 0) : actor.facing;
      actor.group.position.x = actor.home.x + dx * amount;
      actor.group.position.z = actor.home.z + dz * amount;
      actor.legs.forEach((leg, legIndex) => {
        leg.rotation.x = walking ? Math.sin(elapsed * 7.5 + actor.phase + legIndex * Math.PI) * 0.48 : Math.sin(elapsed * 2.1 + actor.phase) * 0.035;
      });
      actor.arms.forEach((arm, armIndex) => {
        arm.rotation.x = walking ? Math.sin(elapsed * 7.5 + actor.phase + armIndex * Math.PI) * 0.22 : Math.sin(elapsed * 3.4 + actor.phase + armIndex) * 0.11;
        arm.rotation.z = (armIndex === 1 ? -1 : 1) * (walking ? 0.03 : 0.12 + Math.sin(elapsed * 4 + actor.phase) * 0.06);
      });
    });
  }
  controls.update();
  renderer.render(scene, camera);
  if (redraw) {
    loading.classList.add('hidden');
    redraw = false;
  }
}
animate();
