import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PlayerController } from "./controller/PlayerController.js";

const canvas = document.querySelector("canvas.world");
const SIZE = 1000;

// 1. SCENE, CAMERA, RENDERER
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x5cc3cf);
scene.fog = new THREE.FogExp2(0x5cc3cf, 0.0004);

const camera = new THREE.PerspectiveCamera(
  60,
  innerWidth / innerHeight,
  1,
  20000
);
camera.position.set(0, 35, 70);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = true;
controls.minPolarAngle = Math.PI / 6;
controls.maxPolarAngle = Math.PI / 2.2;

// 2. LIGHT
scene.add(new THREE.HemisphereLight(0x9fe0e6, 0xc9b58a, 1.1));

const sun = new THREE.DirectionalLight(0xffd9a8, 2.6);
sun.position.set(-300, 500, 200);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 50;
sun.shadow.camera.far = 2000;
const d = 800;
sun.shadow.camera.left = -d;
sun.shadow.camera.right = d;
sun.shadow.camera.top = d;
sun.shadow.camera.bottom = -d;
scene.add(sun);
scene.add(sun.target);

// 3. GROUND TEST
const planeGeo = new THREE.PlaneGeometry(SIZE, SIZE, 1, 1);
planeGeo.rotateX(-Math.PI / 2);
const plane = new THREE.Mesh(
  planeGeo,
  new THREE.MeshStandardMaterial({
    color: 0x3f5c34,
    roughness: 0.75,
    side: THREE.DoubleSide,
  })
);
plane.receiveShadow = true;
scene.add(plane);


const boxGeo = new THREE.BoxGeometry(60, 60, 60);
const box = new THREE.Mesh(
  boxGeo,
  new THREE.MeshStandardMaterial({
    color: 0x7cb368,
    roughness: 0.75,
    side: THREE.DoubleSide,
  })
);
box.position.set(200, 30, -50);
box.rotation.y = Math.PI / 4;
box.receiveShadow = true;
box.castShadow = true;
scene.add(box);

const boxGeo2 = new THREE.BoxGeometry(80, 80, 80);
const box2 = new THREE.Mesh(
  boxGeo2,
  new THREE.MeshStandardMaterial({
    color: "magenta",
    roughness: 0.75,
    side: THREE.DoubleSide,
  })
);
box2.position.set(-200, 40, -50);
box2.receiveShadow = true;
box2.castShadow = true;
scene.add(box2);


// 4. PLAYER TEST
const playerPos = new THREE.Vector3(0, 0, 0);
const player = new PlayerController({
  camera,
  controls,
  scene,
  pos: playerPos,
});
player.display();


addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});


let lastTime = performance.now();
let followCam = true;

function animate(now = performance.now()) {
  requestAnimationFrame(animate);

  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  player.move(dt);
  //player.collide(box);

  if (followCam) {
    player.followObjectWithCam(dt);
  }
  // else {
  //   controls.update();
  // }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
