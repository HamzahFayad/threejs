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
directionalLight.position.set(-10, 6, -3);
directionalLight.target.position.set(10, -3.5, 0);
directionalLight.castShadow = true;
scene.add(directionalLight, directionalLight.target);
const dH = new THREE.DirectionalLightHelper(directionalLight, 2);
scene.add(dH);


//----------- 3: OBJECTS -------------
const tree_height = 3;
const treeGeo = new THREE.CylinderGeometry(1, 1, 3);
const treeMat = new THREE.MeshStandardMaterial({ color: "#2a7e19" });
const tree = new THREE.Mesh(treeGeo, treeMat);
tree.castShadow = true;
tree.position.set(6, tree_height / 2, 0);
scene.add(tree);

// STREET BASE: flat Box (20x10)
const streetTextureLoader = new THREE.TextureLoader();
const streetTexture = streetTextureLoader.load('./assets/street_texture.jpeg');
streetTexture.colorSpace = THREE.SRGBColorSpace;
const streetGeometry = new THREE.BoxGeometry(20, 10, 0.2);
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

//BASE
const baseHeight = 1;
const baseGeo = new THREE.BoxGeometry(18, 8, baseHeight);
const baseMat = new THREE.MeshStandardMaterial({
  roughness: 0.1,
  metalness: 0.1,
  color: "#dddddd"
})
const baseMesh = new THREE.Mesh(baseGeo, baseMat);
baseMesh.receiveShadow = true;
baseMesh.castShadow = true;
baseMesh.rotation.x = -Math.PI / 2; //x Rotation: -90 degrees 
baseMesh.position.y = baseHeight / 2;
baseMesh.position.z = -1;
scene.add(baseMesh);



//----------- 4: HELPER & CONTROLS -------------

//Axis Helper
const axesHelper = new THREE.AxesHelper(6);
scene.add(axesHelper);

// Orbitcontrols
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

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
  });
  