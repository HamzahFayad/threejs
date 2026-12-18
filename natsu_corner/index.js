import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const gltf_loader = new GLTFLoader();

//----------- 1: SCENE, CAMERA, RENDERER -------------

//INITIALIZE SCENE, CAMERA & RENDERER
const scene = new THREE.Scene();
const loader = new THREE.TextureLoader();
scene.background = loader.load(`${import.meta.env.BASE_URL}assets/sky2.jpg`);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(-12, 6, 24);
//camera.lookAt(0, 3.5, 0);

const canvas = document.querySelector("canvas.cv");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
//renderer.toneMappingExposure = 1.1;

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
//scene.add(dH);

//----------- 3: OBJECTS -------------

const STREET_HEIGHT = 0.25;
const BASE_HEIGHT = 0.5;
const FLOOR_Y = 0;
const BASE_TOP_Y = FLOOR_Y + BASE_HEIGHT;

//------------Platzhalter-----------
const mast_height = 10;
const mastGeo = new THREE.CylinderGeometry(0.15, 0.15, mast_height);
const mastMat = new THREE.MeshStandardMaterial({
  color: 0x9ea2a6,
  roughness: 0.9,
  metalness: 0,
});
const mastMesh = new THREE.Mesh(mastGeo, mastMat);
mastMesh.castShadow = true;
mastMesh.position.set(6, mast_height / 2, 3.3);
scene.add(mastMesh);
//------------Platzhalter-----------

function createBase() {
  // create Street (20x10)
  const streetTexture = loader.load(
    `${import.meta.env.BASE_URL}assets/street_texture.jpeg`
  );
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
    d: 18,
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

//Buildings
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
  // Cafe Door
  const cafedoorMat = new THREE.MeshStandardMaterial({
    color: 0x8b3a14,
    roughness: 1,
    transparent: true,
    opacity: 0.85,
  });
  // Apt Door
  const aptdoorMat = new THREE.MeshStandardMaterial({
    color: 0xdddddd,
    roughness: 1,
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

  const doorCafeH = 3.25;
  const doorCafeBox = createBox({
    w: 2,
    h: doorCafeH,
    d: 0.1,
    x: -8,
    y: 0,
    z: -1,
    mat: cafedoorMat,
  });
  buildingGroup.add(doorCafeBox);

    const doorAptH = 3.5;
  const doorAptBox = createBox({
    w: 2.75,
    h: doorAptH,
    d: 0.2,
    x: 5,
    y: 0,
    z: 1,
    mat: aptdoorMat,
  });
  buildingGroup.add(doorAptBox);

  buildingGroup.position.y = BASE_TOP_Y;
  scene.add(buildingGroup);
}

//Cafe Details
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
  //Register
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
  //Poster
  const posterMat = new THREE.MeshStandardMaterial({
    color: 0xaffffff,
    roughness: 1,
    metalness: 0.2,
  });
  const posterBox = createBox({
    w: 1.5,
    h: 2,
    d: 0.02,
    x: -4,
    y: 2,
    z: -6.8,
    mat: posterMat,
  });
  scene.add(posterBox);
}

//Tables
const tableH = 1.5;
const tableMat = new THREE.MeshStandardMaterial({
  color: 0xb4b6b6,
  roughness: 0.8,
});
function createTable(x, y, z) {
  const tableBox = createBox({
    w: 0.8,
    h: 0.5,
    d: 0.5,
    x: 0,
    y: tableH,
    z: 0,
    mat: tableMat,
  });
  tableBox.position.set(x, y, z);
  return tableBox;
}

const x_table = [-3, -5, -7, -9];
const y_table = tableH / 2;
const z_table = [-2.5, -3.5, -4.5, -5.5];

for (const x of x_table) {
  for (const z of z_table) {
    scene.add(createTable(x, y_table, z));
  }
}

//Cafe Sign
function createSignTexture(label) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  // Hintergrund
  ctx.fillStyle = "#e8d5b5";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Rahmen
  ctx.strokeStyle = "#3b2618";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  // Schrift
  ctx.fillStyle = "#2b1d14";
  ctx.font = "bold 58px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const signMat = new THREE.MeshStandardMaterial({
  map: createSignTexture("ナツ [ NATSU ]"),
  roughness: 0.7,
});
const signMesh = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 0.15), signMat);
signMesh.position.set(-5, 6.5, 0);
scene.add(signMesh);

//Windows
const windowMat = new THREE.MeshStandardMaterial({
  color: 0xadd8e6,
  metalness: 0.1,
  roughness: 0.1,
  transparent: true,
  opacity: 0.45,
});

function createWindow(x, y, z, rot = false) {
  const windowBox = createBox({
    w: 1.5,
    h: 1.5,
    d: 0.5,
    x: 0,
    y: 0,
    z: 0,
    mat: windowMat,
  });
  windowBox.position.set(x, y, z);
  if (rot) {
    windowBox.rotation.set(0, Math.PI / 2, 0);
  }
  return windowBox;
}

const x_windowFront = [2, 5, 8];
const y_windowFront = [6, 8.5, 11];
const zPos = 0.9;

for (const x of x_windowFront) {
  for (const y of y_windowFront) {
    scene.add(createWindow(x, y, zPos));
  }
}

const xPos2 = 9.9;
const y_windowFront2 = [6, 8.5, 11];
const zPos2 = [-0.5, -3, -5.5];
for (const y of y_windowFront2) {
  for (const z of zPos2) {
    scene.add(createWindow(xPos2, y, z, true));
  }
}

//GLB models
function addModel({
  path,
  pos = [0, 0, 0],
  scale = [1, 1, 1],
  rot = [0, 0, 0],
}) {
  return new Promise((resolve, reject) => {
    gltf_loader.load(
      path,
      (gltf) => {
        const model = gltf.scene;
        model.position.set(...pos);

        const scaleVec = Array.isArray(scale) ? scale : [scale, scale, scale];
        model.scale.set(...scaleVec);

        model.rotation.set(...rot);

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        scene.add(model);
        resolve(model);
      },
      (progress) => {
        if (progress.total > 0) {
          console.log(
            `Loading model: ${(progress.loaded / progress.total) * 100}%`
          );
        }
      },
      (error) => {
        console.error("Error loading glb file:", error);
        reject(error);
      }
    );
  });
}

// BUILD
createBase();
createBuildings();
createCafeDetails();

//Lady at cafe
await addModel({
  path: `${import.meta.env.BASE_URL}assets/lady_coffee.glb`,
  pos: [-3, 0.45, -2],
  scale: [1.5, 1.5, 1.5],
  rot: [0, (Math.PI / 2) * -1, 0],
});
//Gu sitting at cafe
await addModel({
  path: `${import.meta.env.BASE_URL}assets/man_sitting.glb`,
  pos: [-9, 0.45, -3.5],
  scale: [1.5, 1.5, 1.5],
  rot: [0, Math.PI, 0],
});
//Guy on street
await addModel({
  path: `${import.meta.env.BASE_URL}assets/guy_coffee.glb`,
  pos: [4, 0.45, 2],
  scale: [1.75, 1.75, 1.75],
  rot: [0, -Math.PI + 0.3, 0],
});
//Lady with dog
await addModel({
  path: `${import.meta.env.BASE_URL}assets/woman_dog.glb`,
  pos: [-6, 0.45, 1],
  scale: [1.5, 1.5, 1.5],
  rot: [0, Math.PI * 2, 0],
});
//car
await addModel({
  path: `${import.meta.env.BASE_URL}assets/car_red.glb`,
  pos: [-2, 0, 6],
  scale: [1.25, 1.25, 1.25],
  rot: [0, Math.PI * 2, 0],
});
//tree
await addModel({
  path: `${import.meta.env.BASE_URL}assets/tree.glb`,
  pos: [-9, 0, 2],
  scale: [1, 1, 1],
  rot: [0, 0, 0],
});
//tree 2
await addModel({
  path: `${import.meta.env.BASE_URL}assets/tree.glb`,
  pos: [9, 0, 2.5],
  scale: [0.9, 0.9, 0.9],
  rot: [0, Math.PI / 2, 0],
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
//scene.add(axesHelper);

// Orbitcontrols
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0, 4, 0);
//animate sun
const light_radius = Math.hypot(-12, -6);
const speed = 0.0005;
function animate(time) {
  const angle = time * speed;
  directionalLight.position.set(
    Math.cos(angle) * light_radius,
    8,
    Math.sin(angle) * light_radius
  );

  //dog.position.set(-6 + angle, 0.45, 2);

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

const xpos = [2, 5, 8];
const ypos = 2;
const zpos = [2, 5, 8];

// for (const x of xpos) {
//   for (const z of zpos) {
//     scene.add(xxx(x, ypos, z));
//   }
// }
