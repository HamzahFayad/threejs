import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

//----------- 1: SCENE, CAMERA, RENDERER -------------

//INITIALIZE SCENE, CAMERA & RENDERER
const scene = new THREE.Scene();
const skyLoader = new THREE.TextureLoader();
scene.background = skyLoader.load("./assets/sky.jpg");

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
const STREETBASE_HEIGHT = 1.2;

const FLOOR_Y = 0;
const BASE_TOP_Y = FLOOR_Y + BASE_HEIGHT;

const tree_height = 3;
const treeGeo = new THREE.CylinderGeometry(0.5, 0.5, 3);
const treeMat = new THREE.MeshStandardMaterial({ color: "#2a7e19" });
const tree = new THREE.Mesh(treeGeo, treeMat);
tree.castShadow = true;
tree.position.set(6, tree_height / 2, 4);
scene.add(tree);

function createBase() {
  // create Street (20x10)
  const streetTextureLoader = new THREE.TextureLoader();
  const streetTexture = streetTextureLoader.load(
    "./assets/street_texture.jpeg"
  );
  streetTexture.colorSpace = THREE.SRGBColorSpace;
  const streetGeometry = new THREE.BoxGeometry(20, 14, STREET_HEIGHT);
  const streetMaterial = new THREE.MeshStandardMaterial({
    map: streetTexture,
    roughness: 0.85,
    metalness: 0.05,
    color: "#dddddd",
    side: THREE.DoubleSide,
  });
  const streetMesh = new THREE.Mesh(streetGeometry, streetMaterial);
  streetMesh.receiveShadow = true;
  streetMesh.rotation.x = -Math.PI / 2; //x Rotation: -90 degrees
  streetMesh.position.y = -0.1;
  scene.add(streetMesh);

  //create Base
  const baseGeo = new THREE.BoxGeometry(20, 10, BASE_HEIGHT);
  const baseMat = new THREE.MeshStandardMaterial({
    roughness: 0.7,
    metalness: 0,
    clearcoat: 0.35,
    color: 0xd1d1d1,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.receiveShadow = true;
  baseMesh.castShadow = true;
  baseMesh.rotation.x = -Math.PI / 2; //x Rotation: -90 degrees
  baseMesh.position.y = BASE_HEIGHT / 2;
  baseMesh.position.z = -2;
  scene.add(baseMesh);
}

function createBuildings() {
  const buildingGroup = new THREE.Group();
  // Cafe Building
  const cafeMat = new THREE.MeshStandardMaterial({
    color: 0xf2eadc,
    roughness: 0.85,
  });
  const cafeBuildingHeight = 6;
  const cafeBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(10, cafeBuildingHeight, 6),
    cafeMat
  );
  cafeBuilding.position.set(-5, cafeBuildingHeight / 2, -4);
  cafeBuilding.castShadow = true;
  cafeBuilding.receiveShadow = true;

  buildingGroup.add(cafeBuilding);

  // Apartment Building
  const apartmentMat = new THREE.MeshStandardMaterial({
    color: 0xc96b4b,
    roughness: 0.85,
  });
  const apartmentBuildingHeight = 10;
  const apartmentBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(10, apartmentBuildingHeight, 8),
    apartmentMat
  );
  apartmentBuilding.position.set(5, apartmentBuildingHeight / 2, -3);
  apartmentBuilding.castShadow = true;
  apartmentBuilding.receiveShadow = true;

  buildingGroup.add(apartmentBuilding);

  buildingGroup.position.y = BASE_TOP_Y;
  scene.add(buildingGroup);
}

// BUILD
createBase();
createBuildings();

//----------- 4: HELPER & CONTROLS -------------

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
