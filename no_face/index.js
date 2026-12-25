import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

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
camera.position.set(0, 5, 50);

const canvas = document.querySelector("canvas.cv");
if (!canvas) {
  throw new Error("Kein <canvas class='cv'> im DOM gefunden.");
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

// 2. LIGHTS
const hemiLight = new THREE.HemisphereLight(0x879bb5, 0x171018, 2.5);
scene.add(hemiLight);

const sunlight = new THREE.DirectionalLight(0xfad6a5, 2.5);
sunlight.position.set(-4, 2, 2);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);

sunlight.shadow.camera.left = -12;
sunlight.shadow.camera.right = 12;
sunlight.shadow.camera.top = 12;
sunlight.shadow.camera.bottom = -12;

sunlight.shadow.bias = -0.0005;
sunlight.shadow.normalBias = 0.03;
scene.add(sunlight);

// 3. GROUND TEST
const planeGeo = new THREE.PlaneGeometry(100, 100, 1, 1);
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

// 3. MODEL
const modelUrl = `${import.meta.env.BASE_URL}assets/no_face.glb`;

loader.load(
  modelUrl,
  (gltf) => {
    const noface = gltf.scene;

    // Größer machen
    noface.scale.setScalar(2);

    // Nach vorn drehen (bei Bedarf auf Math.PI / 2 oder -Math.PI / 2 ändern)
    noface.rotation.y = Math.PI;

    // Schatten aktivieren
    noface.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
    });

    scene.add(noface);
  },
  undefined,
  (err) => {
    console.error("GLTF load failed:", modelUrl, err);
  }
);

// 4. ORBITCONTROLS
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0, 4, 0);
controls.minPolarAngle = 0.95;
controls.maxPolarAngle = Math.PI / 2;
controls.minAzimuthAngle = -Math.PI / 6;
// Prevent zooming too close (in world units)
controls.minDistance = 10;

// Optional: prevent zooming too far out
controls.maxDistance = 60;

// Optional: slow down wheel/pinch zoom
controls.zoomSpeed = 0.7;
controls.maxAzimuthAngle = Math.PI / 5;
controls.update();

// 5. LOOP
function animate() {
  controls.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// 6. RESIZE
window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
