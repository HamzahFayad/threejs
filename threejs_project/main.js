import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

//INITIALIZE SCENE, CAMERA & RENDERER
const scene = new THREE.Scene();
// scene.background = new THREE.Color("red");
const loader = new THREE.TextureLoader();
scene.background = loader.load("ocean1.jpg");

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const canvas = document.querySelector("canvas.cv");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

// const geometry = new THREE.BoxGeometry(1, 1, 1);
// const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
// const cube = new THREE.Mesh(geometry, material);
// scene.add(cube);

const ringA = new THREE.TorusGeometry(1.5, 0.25, 16, 100);
const materialA = new THREE.MeshStandardMaterial({ color: "yellow" });
const torusA = new THREE.Mesh(ringA, materialA);

const ringB = new THREE.TorusGeometry(2, 0.25, 16, 100);
const materialB = new THREE.MeshStandardMaterial({ color: "green" });
const torusB = new THREE.Mesh(ringB, materialB);

const ringC = new THREE.TorusGeometry(2.5, 0.25, 16, 100);
const materialC = new THREE.MeshStandardMaterial({ color: "blue" });
const torusC = new THREE.Mesh(ringC, materialC);

const ringD = new THREE.TorusGeometry(3, 0.25, 16, 100);
const materialD = new THREE.MeshStandardMaterial({
  color: "#0095eb",
  //   emissive: 0xff2200,
  //   emissiveIntensity: 1.5,
  //   roughness: 0.4,
  //   metalness: 0.8,
});
const torusD = new THREE.Mesh(ringD, materialD);

const ringGroup = new THREE.Group();
ringGroup.add(torusA);
ringGroup.add(torusB);
ringGroup.add(torusC);
ringGroup.add(torusD);

scene.add(ringGroup);

//Plane
const geometry = new THREE.PlaneGeometry(20, 10);
const material = new THREE.MeshStandardMaterial({
  color: "#F6DCBD",
  side: THREE.DoubleSide,
});
const plane = new THREE.Mesh(geometry, material);
plane.rotation.x = -Math.PI / 2;
plane.position.y = -3.5;

scene.add(plane);

//TREE
const treeGeo = new THREE.ConeGeometry(2, 3);
const treeMat = new THREE.MeshStandardMaterial({ color: "#2a7e19" });
const tree = new THREE.Mesh(treeGeo, treeMat);
tree.position.x = -5;
scene.add(tree);

const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 3.95);
const cylMat = new THREE.MeshBasicMaterial({ color: "#53350A" });
const cylinder = new THREE.Mesh(cylGeo, cylMat);
cylinder.position.x = -5;
cylinder.position.y = -1.5;
scene.add(cylinder);

//LIGHT

const light = new THREE.AmbientLight(0xffffff, 0.5); // soft white light
scene.add(light);

const directionalLight = new THREE.DirectionalLight(0xffffff);
directionalLight.position.set(-5, 6, 7);
scene.add(directionalLight);
const dH = new THREE.DirectionalLightHelper(directionalLight, 5);
scene.add(dH);

// const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
// dirLight.position.set(0, 0, 5);
// dirLight.target.position.set(-3, 0, 0);
// scene.add(dirLight);
// scene.add(dirLight.target);
// const helper = new THREE.DirectionalLightHelper(dirLight);
// scene.add(helper);

camera.position.z = 15;

const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);

// Orbitcontrols
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
//controls.autoRotate = true;

function animate(time) {
  controls.update();
  torusA.rotation.x = time / 1000;
  torusA.rotation.y = time / 1000;

  torusB.rotation.x = time / 1500;
  torusB.rotation.y = time / 1500;

  torusC.rotation.x = time / 2000;
  torusC.rotation.y = time / 2000;

  torusD.rotation.x = time / 2500;
  torusD.rotation.y = time / 2500;

  //   let speed = 0.1;
  //   torusD.position.x += speed;
  //   if(torusD.position.x > 20 || torusD.position.x < -20){
  //     torusD.position.x *= -1;
  //   }
  //materialD.emissiveIntensity = 1.2 + Math.sin(time / 400) * 0.8;
  //cube.rotation.x = time / 2000;
  //cube.rotation.y = time / 1000;
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// update size & aspect ratio on resize
window.addEventListener("resize", function (event) {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
