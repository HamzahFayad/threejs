import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

//----------- 1: SCENE, CAMERA, RENDERER -------------

//INITIALIZE SCENE, CAMERA & RENDERER
const scene = new THREE.Scene();
const loader = new THREE.TextureLoader();
scene.background = loader.load("./assets/sky.jpg");

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 6, 22);
//camera.lookAt(0, 3.5, 0);

const canvas = document.querySelector("canvas.cv");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

//----------- 2: LIGHT -------------

// 1. Neutral Daylight
const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x7a6a58, 0.9);
scene.add(hemiLight);

// 2. Directional Sunlight (Golden Hour)
const directionalLight = new THREE.DirectionalLight(0xffb36b, 3);
directionalLight.position.set(-12, 8, -4);
directionalLight.target.position.set(10, -3.5, 0);
directionalLight.castShadow = true;

// Expand shadow coverage horizontally
directionalLight.shadow.camera.left = -15;
directionalLight.shadow.camera.right = 15;
directionalLight.shadow.camera.top = 15;
directionalLight.shadow.camera.bottom = -15;
directionalLight.shadow.camera.updateProjectionMatrix();

scene.add(directionalLight, directionalLight.target);
const dH = new THREE.DirectionalLightHelper(directionalLight, 2);
scene.add(dH);

//----------- 3: OBJECTS -------------

const STREET_HEIGHT = 0.25;
const BASE_HEIGHT = 0.5;
const FLOOR_Y = 0;
const BASE_TOP_Y = FLOOR_Y + BASE_HEIGHT;

//------------Platzhalter-----------
const tree_height = 3;
const treeGeo = new THREE.CylinderGeometry(0.5, 0.5, 3);
const treeMat = new THREE.MeshStandardMaterial({ color: "#2a7e19" });
const tree = new THREE.Mesh(treeGeo, treeMat);
tree.castShadow = true;
tree.position.set(6, tree_height / 2, 4);
scene.add(tree);
//------------Platzhalter-----------

function createBase() {
  // create Street (20x10)
  const streetTexture = loader.load("./assets/street_texture.jpeg");
  streetTexture.colorSpace = THREE.SRGBColorSpace;
  const streetMat = new THREE.MeshStandardMaterial({
    map: streetTexture,
    roughness: 0.85,
    metalness: 0.05,
    color: "#dddddd",
  });
  const streetMesh = createBox({
    w: 20,
    h: STREET_HEIGHT,
    d: 14,
    x: 0,
    y: -STREET_HEIGHT / 2,
    z: 0,
    mat: streetMat,
  });
  scene.add(streetMesh);

  //create Base
  const baseMat = new THREE.MeshStandardMaterial({
    roughness: 0.7,
    metalness: 0,
    color: 0xd1d1d1,
  });
  const baseMesh = createBox({
    w: 20,
    h: BASE_HEIGHT,
    d: 10,
    x: 0,
    y: BASE_HEIGHT / 2,
    z: -2,
    mat: baseMat,
  });
  scene.add(baseMesh);
}

function createBuildings() {
  const buildingGroup = new THREE.Group();

  // Cafe Building
  const cafeMat = new THREE.MeshStandardMaterial({
    color: 0xf2eadc,
    roughness: 0.85,
  });
  // Apartment Building
  const apartmentMat = new THREE.MeshStandardMaterial({
    color: 0xc96b4b,
    roughness: 0.85,
  });

  const cafeH = 6;
  const cafeBuilding = createBox({
    w: 10,
    h: cafeH,
    d: 6,
    x: -5,
    y: cafeH / 2,
    z: -4,
    mat: cafeMat,
  });
  buildingGroup.add(cafeBuilding);

  const aptH = 10;
  const apartmentBuilding = createBox({
    w: 10,
    h: aptH,
    d: 8,
    x: 5,
    y: aptH / 2,
    z: -3,
    mat: apartmentMat,
  });
  buildingGroup.add(apartmentBuilding);
  
  buildingGroup.position.y = BASE_TOP_Y;
  scene.add(buildingGroup);
}

// BUILD
createBase();
createBuildings();

//----------- 4: HELPER & CONTROLS -------------

//Helper Function: Create Box
function createBox({
  w,
  h,
  d,
  x = 0,
  y = 0,
  z = 0,
  mat,
  castShadow = true,
  receiveShadow = true,
}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

//Axis Helper
const axesHelper = new THREE.AxesHelper(6);
scene.add(axesHelper);

// Orbitcontrols
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0, 4, 0);

function animate(time) {
  controls.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// update size & aspect ratio on resize
window.addEventListener("resize", function () {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (window.innerWidth < 900) {
    camera.position.z = 32;
  } else {
    camera.position.z = 22;
  }
});
