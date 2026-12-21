import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// 1. SCENE, CAMERA, RENDERER
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1e2028);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 2, 16);

const canvas = document.querySelector("canvas.cv");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

// 2. LIGHTS
const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x7a6a58, 1);
scene.add(hemiLight);

const directionalLight = new THREE.DirectionalLight("#D90429", 30);
directionalLight.position.set(-4, 8, 2);
directionalLight.castShadow = true;
directionalLight.shadow.camera.left = -12;
directionalLight.shadow.camera.right = 12;
directionalLight.shadow.camera.top = 12;
directionalLight.shadow.camera.bottom = -12;
directionalLight.shadow.mapSize.set(1024, 1024);
scene.add(directionalLight);

const directionalLight2 = new THREE.DirectionalLight("#00D084", 2);
directionalLight2.position.set(4, 4, 0);
directionalLight2.shadow.mapSize.set(1024, 1024);
scene.add(directionalLight2);

const pointlight = new THREE.PointLight("yellow", 100, 0, 3);
pointlight.position.set(2, 6, 2);
pointlight.castShadow = true;
//scene.add(pointlight);

// Axis Helper
const axesHelper = new THREE.AxesHelper(6);
scene.add(axesHelper);

// 3. CONTROLS
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);

// 4. LOAD GLB
const loader = new GLTFLoader();
const stations = [];

let animatedPivot = null;
let basePivotPos = null;
let basePivotRot = null;

let baseDisc = null;
let baseRot = null;

let coreTower = null;
let coreRot = null;

loader.load(`${import.meta.env.BASE_URL}assets/carousel.glb`, (gltf) => {
  const carousel = gltf.scene;

  carousel.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // 1. Größe anpassen (z. B. Gesamthöhe ca. 8 Einheiten)
  const box = new THREE.Box3().setFromObject(carousel);
  const size = new THREE.Vector3();
  box.getSize(size);

  const targetHeight = 8;
  if (size.y > 0) {
    carousel.scale.setScalar(targetHeight / size.y);
  }

  // 2. Exakten Mittelpunkt nach dem Skalieren auf (0, 0, 0) schieben
  box.setFromObject(carousel);
  const center = new THREE.Vector3();
  box.getCenter(center);
  carousel.position.sub(center);

  scene.add(carousel);

  // Stationen einsammeln
  for (let i = 1; i <= 8; i++) {
    const station =
      carousel.getObjectByName(`station_${i}`) ||
      carousel.getObjectByName(`station_0${i}`);
    if (station) stations.push(station);
  }

  // Beispiel-Arm (Station 6) finden und Ausgangswerte merken
  animatedPivot =
    carousel.getObjectByName("arm_pivot_6") ||
    carousel.getObjectByName("arm_pivot_06") ||
    carousel.getObjectByName("arm_6") ||
    carousel.getObjectByName("arm_06");

  baseDisc = carousel.getObjectByName("base_disc");
  if (baseDisc) {
    baseRot = baseDisc.rotation.clone();
  }

  coreTower = carousel.getObjectByName("center_core");
  if (coreTower) {
    coreRot = coreTower.rotation.clone();
  }

  if (animatedPivot) {
    basePivotPos = animatedPivot.position.clone();
    basePivotRot = animatedPivot.rotation.clone();
  } else {
    console.warn("Kein arm_pivot_1 / arm_pivot_01 im GLB gefunden.");
  }

  controls.target.set(0, 0, 0);
  controls.minPolarAngle = 0.75;
  controls.maxPolarAngle = Math.PI / 2;
  controls.maxDistance = 20;
  controls.minDistance = 14;
  camera.lookAt(0, 0, 0);
  controls.update();
});

// 5. LOOP MIT ARM-ANIMATION
const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const t = clock.getElapsedTime();

  // 1. Turm (und damit alle Stationen im Kreis) drehen:
  if (coreTower && coreRot) {
    coreTower.rotation.y = coreRot.y + t * 1; // oder - t * 2 für Uhrzeigersinn
  }

  // 2. Disc drehen:
  if (baseDisc && baseRot) {
    baseDisc.rotation.y = baseRot.y - t * 1;
  }

  // 3. Arm nur hoch & runter bewegen – KEIN + t * 2 auf animatedPivot.rotation.y!
  if (animatedPivot && basePivotPos && basePivotRot) {
    animatedPivot.position.x = basePivotPos.x;
    animatedPivot.position.z = basePivotPos.z;
    animatedPivot.position.y = basePivotPos.y + Math.sin(t * 1.0) * 0.05;
    animatedPivot.rotation.y = basePivotRot.y; // bleibt auf Ausgangswinkel
  }

  controls.update();
  renderer.render(scene, camera);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
