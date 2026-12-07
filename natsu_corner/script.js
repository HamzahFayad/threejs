import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const gltf_loader = new GLTFLoader();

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
camera.position.set(-12, 6, 24);
//camera.lookAt(0, 3.5, 0);

const canvas = document.querySelector("canvas.cv");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

//----------- 2: LIGHT -------------

// 1. Neutral Daylight
const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x7a6a58, 0.3);
scene.add(hemiLight);

// 2. Directional Sunlight (Golden Hour)
const directionalLight = new THREE.DirectionalLight(0xffb36b, 3);
directionalLight.position.set(-12, 8, -6);
directionalLight.target.position.set(10, -3.5, 0);
directionalLight.castShadow = true;

const directionalLight2 = new THREE.DirectionalLight(0xff6b8b, 0.75);
directionalLight2.position.set(12, 6, 4);
directionalLight2.target.position.set(0, 2, -2);
//directionalLight2.castShadow = true;
scene.add(directionalLight2, directionalLight2.target);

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
const mast_height = 10;
const mastGeo = new THREE.CylinderGeometry(0.2, 0.2, mast_height);
const mastMat = new THREE.MeshStandardMaterial({
  color: 0x9ea2a6,
  roughness: 0.9,
  metalness: 0,
});
const mastMesh = new THREE.Mesh(mastGeo, mastMat);
mastMesh.castShadow = true;
mastMesh.position.set(8, mast_height / 2, 4);
scene.add(mastMesh);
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
    y: -STREET_HEIGHT,
    z: 0,
    mat: streetMat,
  });
  scene.add(streetMesh);

  //create Base
  const baseMat = new THREE.MeshStandardMaterial({
    roughness: 0.7,
    metalness: 0,
    color: 0xeeeeee,
  });
  const baseMesh = createBox({
    w: 20,
    h: BASE_HEIGHT,
    d: 10,
    x: 0,
    y: FLOOR_Y,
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
    transparent: true,
    opacity: 0.75,
  });
  // Apartment Building
  const apartmentMat = new THREE.MeshStandardMaterial({
    color: 0xc96b4b,
    roughness: 0.85,
  });
  // Roof
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xc6b5a1,
    roughness: 0.9,
  });

  const cafeH = 6;
  const cafeBuilding = createBox({
    w: 10,
    h: cafeH,
    d: 6,
    x: -5,
    y: 0,
    z: -4,
    mat: cafeMat,
  });
  buildingGroup.add(cafeBuilding);

  const roofH = 0.4;
  const roofBuilding = createBox({
    w: 10,
    h: roofH,
    d: 7,
    x: -5,
    y: cafeH,
    z: -3.5,
    mat: roofMat,
  });
  buildingGroup.add(roofBuilding);

  const aptH = 12;
  const apartmentBuilding = createBox({
    w: 10,
    h: aptH,
    d: 8,
    x: 5,
    y: 0,
    z: -3,
    mat: apartmentMat,
  });
  buildingGroup.add(apartmentBuilding);

  buildingGroup.position.y = BASE_TOP_Y;
  scene.add(buildingGroup);
}

function createCafeDetails() {
  //Counter
  const counterMat = new THREE.MeshStandardMaterial({
    color: 0x966f33,
    roughness: 1,
  });
  const counterH = 2;
  const counterBox = createBox({
    w: 2,
    h: counterH,
    d: 4,
    x: -1,
    y: 0,
    z: -4,
    mat: counterMat,
  });
  scene.add(counterBox);

  const registerMat = new THREE.MeshStandardMaterial({
    color: 0xa9a9a9,
    roughness: 0.5,
    metalness: 0.4,
  });
  const registerH = 1;
  const registerBox = createBox({
    w: 1,
    h: registerH,
    d: 1,
    x: -1,
    y: counterH,
    z: -4,
    mat: registerMat,
  });
  scene.add(registerBox);
}

function createWindows(x, y, z) {
  const windowGroup = new THREE.Group();

  const windowMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.08,
    transmission: 0.9,
    ior: 1.5,
    thickness: 0.05,
    transparent: true,
    opacity: 1,
  });

  //const cafeH = 6;
  const windowBox = createBox({
    w: 3,
    h: 4,
    d: 0.1,
    x: 0,
    y: 0,
    z: 0,
    mat: windowMat,
  });
  windowGroup.add(windowBox);
  windowGroup.position.set(x, y, z);
  scene.add(windowGroup);
}

createWindows(2,2,2);

function addModel({
  path,
  pos = [0, 0, 0],
  scale = [1, 1, 1],
  rot = [0, 0, 0],
}) {
  gltf_loader.load(
    path,
    (gltf) => {
      const model = gltf.scene;
      // position
      model.position.set(...pos);
      // scale
      const scaleVec = Array.isArray(scale) ? scale : [scale, scale, scale];
      model.scale.set(...scaleVec);
      // rotate
      model.rotation.set(...rot);
      // shadows
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      scene.add(model);
    },
    (progress) => {
      console.log(
        `Loading model: ${(progress.loaded / progress.total) * 100}%`
      );
    },
    (error) => {
      console.error("Error loading glb file:", error);
    }
  );
}

// BUILD
createBase();
createBuildings();
createCafeDetails();
createWindows();

//Lady at cafe
addModel({
  path: "./assets/lady_coffee.glb",
  pos: [-3, 0.45, -2],
  scale: [1.5, 1.5, 1.5],
  rot: [0, (Math.PI / 2) * -1, 0],
});
//Guy on street
addModel({
  path: "./assets/guy_coffee.glb",
  pos: [4, 0.45, 2],
  scale: [1.75, 1.75, 1.75],
  rot: [0, -Math.PI + 0.3, 0],
});
//Lady with dog
addModel({
  path: "./assets/woman_dog.glb",
  pos: [-6, 0.45, 1],
  scale: [1.5, 1.5, 1.5],
  rot: [0, Math.PI * 2, 0],
});

//----------- 4: HELPER & CONTROLS -------------

//Helper Function: Create Box
function createBox({
  w,
  h,
  d,
  x = 0,
  //y = 0,
  y = 0,
  z = 0,
  mat,
  castShadow = true,
  receiveShadow = true,
}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y + h / 2, z);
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
    camera.position.z = 24;
  }
});
