import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// 1. SCENE, CAMERA, RENDERER
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1e2028);
scene.fog = new THREE.FogExp2(0x1e2028, 0.02);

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
const hemiLight = new THREE.HemisphereLight(0x879bb5, 0x171018, 0.25);
scene.add(hemiLight);

//bluish moonlight from the left top behind
const moonLight = new THREE.DirectionalLight(0x8ba9d6, 2.5);
moonLight.position.set(-4, 8, 2);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);

moonLight.shadow.camera.left = -12;
moonLight.shadow.camera.right = 12;
moonLight.shadow.camera.top = 12;
moonLight.shadow.camera.bottom = -12;

moonLight.shadow.bias = -0.0005;
moonLight.shadow.normalBias = 0.03;
scene.add(moonLight);

// const directionalLight2 = new THREE.DirectionalLight(0xc9083c, 1.5);
// directionalLight2.position.set(4, 4, 0);
// directionalLight2.shadow.mapSize.set(1024, 1024);
// scene.add(directionalLight2);

// dangerous bloodred pointlight on top
const redLight = new THREE.PointLight(0xc9083c, 32, 10, 2);
redLight.castShadow = true;
redLight.position.set(0, 4, 2);
redLight.shadow.mapSize.set(768, 768);
scene.add(redLight);

const rimLight = new THREE.DirectionalLight(0x456bba, 2.2);
rimLight.position.set(5, 5, -7);
scene.add(rimLight);

const sunlight = new THREE.DirectionalLight(0xf4e99b, 0.25);
sunlight.position.set(-6, -2, 5);
scene.add(sunlight);

const warmLight = new THREE.PointLight(0xff6a30, 8, 5);
warmLight.position.set(-3, 1.5, 3);
scene.add(warmLight);

const warmLight2 = new THREE.PointLight(0xff6a30, 8, 5);
warmLight2.position.set(-3, -1.5, 3);
scene.add(warmLight2);

// // Axis Helper
// const axesHelper = new THREE.AxesHelper(6);
// //scene.add(axesHelper);

// 3. CONTROLS
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);
controls.minPolarAngle = 0.75;
controls.maxPolarAngle = Math.PI / 2;
controls.maxDistance = 20;
controls.minDistance = 14;

// 4. LOAD GLB
const loader = new GLTFLoader();
//const stations = [];

let animatedPivot = null;
let basePivotPos = null;
let basePivotRot = null;

let animatedArms = [];

let baseDisc = null;
//let baseRot = null;

let coreTower = null;
//let coreRot = null;

//Load 3d Model
loader.load(`${import.meta.env.BASE_URL}assets/carousel.glb`, (gltf) => {
  const carousel = gltf.scene;
  // add shadows
  carousel.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // change sizing to fit
  const carouselEl = new THREE.Box3().setFromObject(carousel);
  const size = new THREE.Vector3();
  carouselEl.getSize(size);

  const targetHeight = 7.5;
  if (size.y > 0) {
    carousel.scale.setScalar(targetHeight / size.y);
  }

  // center
  carouselEl.setFromObject(carousel);
  const center = new THREE.Vector3();
  carouselEl.getCenter(center);
  carousel.position.sub(center);
  carousel.position.x = 0.5;
  scene.add(carousel);

  // Stationen einsammeln
  // for (let i = 1; i <= 8; i++) {
  //   const station =
  //     carousel.getObjectByName(`station_${i}`) ||
  //     carousel.getObjectByName(`station_0${i}`);
  //   if (station) stations.push(station);
  // }

  // Get all arm pivots
  for (let i = 1; i <= 8; i++) {
    const arm = carousel.getObjectByName(`arm_pivot_${i}`);
    if (arm) {
      animatedArms.push({
        object: arm,
        startY: arm.position.y,
        phase: ((i / 8) * Math.PI) / 4,
      });
    }
  }

  //rotate Base Disc
  baseDisc = carousel.getObjectByName("base_disc");
  // if (baseDisc) {
  //   baseRot = baseDisc.rotation.clone();
  // }
  //rotate core center
  coreTower = carousel.getObjectByName("center_core");
  // if (coreTower) {
  //   coreRot = coreTower.rotation.clone();
  // }

  // if (animatedPivot) {
  //   basePivotPos = animatedPivot.position.clone();
  //   basePivotRot = animatedPivot.rotation.clone();
  // } else {
  //   console.warn("Kein arm_pivot_1 im GLB gefunden.");
  // }
});

//Btn Active State
const changeBtnState = (btn, active) => {
  if (!btn) return;
  if (active) {
    btn.classList.add("is-active");
  } else {
    btn.classList.remove("is-active");
  }
};

//Audio
const listener = new THREE.AudioListener();
camera.add(listener);

const sound = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();
const soundBtn = document.querySelector("#btn-sound");

let isSound = false;

audioLoader.load("assets/The_Stalled_Calliope.mp3", (buffer) => {
  sound.setBuffer(buffer);
  sound.setLoop(true);
  sound.setVolume(0.7);
});

soundBtn?.addEventListener("click", async () => {
  if (!sound.buffer) return;

  if (listener.context.state === "suspended") {
    await listener.context.resume();
  }

  isSound = !isSound;

  if (isSound) {
    sound.play();
  } else {
    sound.pause(); //sound.stop()
  }
  changeBtnState(soundBtn, isSound);
});

//changeBtnState(soundBtn, isSound);

//Controls Handler

//Boost
let isBoost = false;
let booster = 1;
const boostMultiplier = 8;
const calcBoost = (dt, speed = 10) => {
  const target = isBoost ? boostMultiplier : 1;
  const alpha = 1 - Math.exp(-speed * dt);
  return (booster += (target - booster) * alpha);
};
let boostBtn = document.querySelector("#btn-boost");
boostBtn.addEventListener("click", () => {
  isBoost = !isBoost;
  changeBtnState(boostBtn, isBoost);
});

// Reverse:
let isReversed = false;
let sign = 1;
let prevT = 0;
const updateSign = (dt, speed = 5) => {
  const target = isReversed ? -1 : 1;
  const alpha = 1 - Math.exp(-speed * dt);
  sign += (target - sign) * alpha;
};

const reverseRotation = (t) => t * sign;

let reverseBtn = document.querySelector("#btn-reverse");
reverseBtn.addEventListener("click", () => {
  isReversed = !isReversed;
  changeBtnState(reverseBtn, isReversed);
});

// Loop Animation
const clock = new THREE.Timer();
clock.connect(document);
renderer.setAnimationLoop((timestamp) => {
  clock.update(timestamp);

  const t = clock.getElapsed();
  const dt = clock.getDelta();
  prevT = t;
  updateSign(dt);

  // 1. Core Center
  if (coreTower) {
    coreTower.rotation.y = reverseRotation(t) * calcBoost(dt); // coreRot.y + t * 1
  }
  // 2. Disc
  if (baseDisc) {
    baseDisc.rotation.y = -reverseRotation(t) * calcBoost(dt); //baseRot.y - t * 1
  }
  // 3. move arms up and down
  for (const arm of animatedArms) {
    arm.object.position.y = arm.startY + Math.sin(t * 4.0 * arm.phase) * 0.05;
  }

  // if (animatedPivot && basePivotPos && basePivotRot) {
  //   animatedPivot.position.x = basePivotPos.x;
  //   animatedPivot.position.z = basePivotPos.z;
  //   animatedPivot.rotation.y = basePivotRot.y;
  //   animatedPivot.position.y = basePivotPos.y + Math.sin(t * 4.0) * 0.05;
  // }

  controls.update();
  renderer.render(scene, camera);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
