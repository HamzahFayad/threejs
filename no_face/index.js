import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

const loader = new GLTFLoader();
const timer = new THREE.Timer();
timer.connect(document);
let mixer;

const listener = new THREE.AudioListener();
const sound = new THREE.Audio(listener);
//const proximitySound = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();

// 1. SCENE, CAMERA, RENDERER, AUDIO
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1e2028);
scene.fog = new THREE.FogExp2(0x1e2028, 0.025);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 5, 61);
camera.add(listener);

const canvas = document.querySelector("canvas.cv");
if (!canvas) {
  throw new Error("No <canvas class='cv'> found.");
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

//AUDIO
let isAudio = false;
let audioLoaded = false;
let soundBtn = document.getElementById("sound-btn");

const updateAudioLabel = () => {
  soundBtn.textContent = isAudio ? "AUDIO · ON" : "AUDIO · OFF";
};
updateAudioLabel();

const startAudio = () => {
  if (isAudio) {
    sound.stop();
    isAudio = false;
    updateAudioLabel();
    return;
  }
  if (audioLoaded) {
    sound.play();
    isAudio = true;
    updateAudioLabel();
    return;
  }

  audioLoader.load(
    `${import.meta.env.BASE_URL}assets/bridge_ambient.wav`,
    (buffer) => {
      sound.setBuffer(buffer);
      sound.setLoop(true);
      sound.setVolume(0.5);
      sound.play();

      audioLoaded = true;
      isAudio = true;
      updateAudioLabel();
    }
  );
};

soundBtn.addEventListener("click", () => {
  startAudio();
});

// 2. LIGHTS
const hemiLight = new THREE.HemisphereLight(0x879bb5, 0x171018, 2.5);
scene.add(hemiLight);

const sunlight = new THREE.DirectionalLight(0xfad6a5, 2);
const d = 80;
sunlight.position.set(-60, 60, 40);
sunlight.target.position.set(0, 0, 5);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);

sunlight.shadow.camera.left = -d;
sunlight.shadow.camera.right = d;
sunlight.shadow.camera.top = d;
sunlight.shadow.camera.bottom = -d;
sunlight.shadow.camera.near = 10;
sunlight.shadow.camera.far = 250;
sunlight.shadow.bias = -0.0005;
sunlight.shadow.normalBias = 0.03;
scene.add(sunlight, sunlight.target);

//Lanterns
const lanternPos = [
  [8, 4, -15.5],
  [8, 4, -11],
  [8, 4, -6.5],
  [8, 4, -2],
  [8, 4, 2],
  [8, 4, 7],
  [8, 4, 11],
  [8, 4, 16],
  [8, 4, 20],
  [8, 4, 25],
  [8, 4, 29.5],
  [8, 4, 34],
  [8, 4, 38.5],
  [8, 4, 43],
  [8, 4, 47.5],

  [-8, 4, -15.5],
  [-8, 4, -11],
  [-8, 4, -6.5],
  [-8, 4, -2],
  [-8, 4, 2],
  [-8, 4, 7],
  [-8, 4, 11],
  [-8, 4, 16],
  [-8, 4, 20],
  [-8, 4, 25],
  [-8, 4, 29.5],
  [-8, 4, 34],
  [-8, 4, 38.5],
  [-8, 4, 43],
  [-8, 4, 47.5],
];

const lanternLight = new THREE.PointLight(0xffb343, 12, 8, 2.5);
lanternLight.castShadow = false;
lanternLight.shadow.mapSize.set(768, 768);

const lanternLights = lanternPos.map(([x, y, z]) => {
  const light = lanternLight.clone();
  light.position.set(x, y, z);
  scene.add(light);
  return light;
});

const entranceLight = new THREE.PointLight(0xffb343, 4, 8, 1);
entranceLight.castShadow = true;
entranceLight.shadow.mapSize.set(768, 768);
entranceLight.position.set(-8, 8, 50);
scene.add(entranceLight);

const entranceLight2 = new THREE.PointLight(0xffb343, 4, 8, 1);
entranceLight2.castShadow = true;
entranceLight2.shadow.mapSize.set(768, 768);
entranceLight2.position.set(7.5, 8, 50);
scene.add(entranceLight2);

// 3. GROUND (TEST)
const planeGeo = new THREE.PlaneGeometry(200, 140, 1, 1);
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

//Light for floating lantern
const mLight = new THREE.PointLight(0xffb343, 6, 25, 2);
mLight.position.set(-2.5, -2.5, 2);

let floatingLant;
loader.load(
  `${import.meta.env.BASE_URL}assets/floating_lantern.glb`,
  (gltf) => {
    floatingLant = gltf.scene;
    floatingLant.scale.setScalar(8);
    floatingLant.position.set(1, 10, 15);

    floatingLant.traverse((child) => {
      if (!child.isMesh) return;

      const mat = child.material;
      if (mat && "emissive" in mat) {
        mat.emissive.setHex(0xff9d2e);
        mat.emissiveIntensity = 4.6;
        mat.side = THREE.DoubleSide;
        mat.needsUpdate = true;
      }
    });

    floatingLant.add(mLight);
    scene.add(floatingLant);
  }
);

//Axis Helper
const axesHelper = new THREE.AxesHelper(16);
//scene.add(axesHelper);

//Bathhouse Background Image
const height = 100;
const bathhouse_plane = new THREE.Mesh(
  new THREE.PlaneGeometry(178, height),
  new THREE.MeshBasicMaterial({ toneMapped: false })
);
bathhouse_plane.position.set(0, 50, -42);
scene.add(bathhouse_plane);

const bathhouse_txt = new THREE.TextureLoader().load(
  `${import.meta.env.BASE_URL}assets/bathhouse.png`,
  (tex) => {
    const img = tex.image;
    const aspect = img.naturalWidth / img.naturalHeight;
    const width = height * aspect;

    bathhouse_plane.geometry.dispose();
    bathhouse_plane.geometry = new THREE.PlaneGeometry(width, height);
  }
);
bathhouse_txt.colorSpace = THREE.SRGBColorSpace;
bathhouse_plane.material.map = bathhouse_txt;
bathhouse_plane.material.needsUpdate = true;

// 3. MODELS
const noface_model = `${import.meta.env.BASE_URL}assets/no_face.glb`;
const bridge_model = `${import.meta.env.BASE_URL}assets/bridge.glb`;
const bridge_col_model = `${import.meta.env.BASE_URL}assets/bridge_open.glb`;

let noface = null;
//No Face Model
loader.load(
  noface_model,
  (gltf) => {
    noface = gltf.scene;

    // adjust character
    noface.scale.setScalar(2.5);
    noface.rotation.y = Math.PI;
    noface.position.set(4, 0.75, 0);

    noface.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
    });

    if (gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(noface);
      mixer.clipAction(gltf.animations[1]).play();
      mixer.clipAction(gltf.animations[2]).play();
    }

    scene.add(noface);
  },
  undefined,
  (err) => {
    console.error("GLTF load failed:", noface_model, err);
  }
);

//Bridge Col Model
loader.load(
  bridge_col_model,
  (gltf) => {
    const bridge_col = gltf.scene;

    const bridge_col_pos = [
      [0, 0, 59],
      [24, 0, 59],
    ];

    bridge_col_pos.forEach(([x, y, z], index) => {
      const bridgeColInstance =
        index === 0 ? bridge_col : SkeletonUtils.clone(bridge_col);
      bridgeColInstance.position.set(x, y, z);
      bridgeColInstance.scale.setScalar(7);
      bridgeColInstance.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
      });
      scene.add(bridgeColInstance);
    });
  },
  undefined,
  (err) => {
    console.error("GLTF load failed:", bridge_col_model, err);
  }
);

//Bridge Model
loader.load(
  bridge_model,
  (gltf) => {
    const bridge = gltf.scene;
    //clone bridge instance and set positions
    const bridge_pos = [
      [0, 0, -36],
      [0, 0, -27],
      [0, 0, -18],
      [0, 0, -9],
      [0, 0, 0],
      [0, 0, 9],
      [0, 0, 18],
      [0, 0, 27],
      [0, 0, 36],
      [0, 0, 45],
    ];
    // adjust bridges
    bridge_pos.forEach(([x, y, z], index) => {
      const bridgeInstance = index === 0 ? bridge : SkeletonUtils.clone(bridge);
      bridgeInstance.position.set(x, y, z);
      bridgeInstance.scale.setScalar(7);
      bridgeInstance.rotation.y = Math.PI;

      bridgeInstance.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
      });

      scene.add(bridgeInstance);
    });
  },
  undefined,
  (err) => {
    console.error("GLTF load failed:", bridge_model, err);
  }
);

// 4. ORBIT CONTROLS
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.target.set(0, 4, 0);

controls.minPolarAngle = 1.25;
controls.maxPolarAngle = Math.PI / 2;
controls.minAzimuthAngle = -Math.PI / 20;
controls.maxAzimuthAngle = Math.PI / 20;
// Prevent zooming too close
controls.minDistance = 0;
// Prevent zooming too far out
controls.maxDistance = 75;
// Slow down wheel/pinch zoom
controls.zoomSpeed = 0.5;
controls.update();

// Darken
const nearPosSun = new THREE.Vector3(-60, 20, -20);
const farPosSun = new THREE.Vector3(-60, 60, 40);
function changeAtmosphere() {
  if (!noface) return;
  //darken world when too near (lerp lights)
  let distancetoNoface = camera.position.distanceTo(noface.position);
  const closeDis = 25;
  const alphaLerp = 0.2;

  const targetPosSun = distancetoNoface <= closeDis ? nearPosSun : farPosSun;
  const sunIntensity = distancetoNoface <= closeDis ? 0.2 : 2;
  const hemiIntensity = distancetoNoface <= closeDis ? 1.25 : 2.5;
  const lanternIntensity = distancetoNoface <= closeDis ? 0.5 : 12;

  sunlight.position.lerp(targetPosSun, alphaLerp);
  sunlight.intensity = THREE.MathUtils.lerp(
    sunlight.intensity,
    sunIntensity,
    alphaLerp
  );

  hemiLight.intensity = THREE.MathUtils.lerp(
    hemiLight.intensity,
    hemiIntensity,
    alphaLerp
  );

  lanternLights.forEach((light) => {
    light.intensity = THREE.MathUtils.lerp(
      light.intensity,
      lanternIntensity,
      alphaLerp
    );
  });
}

// 5. Interactions

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}
let activeMoveDuration = randomRange(0.5, 2);
let speedRange = randomRange(8, 15);

const nofaceSpeed = speedRange; // units per second
const stopWaitMs = 750;
let moveCounter = 0;

let nofaceDir = 1;
let prevCameraZ = camera.position.z;
let camIsMoving = false;
let camStopTimer = null;
let stoppedAt = null;

controls.addEventListener("change", () => {
  if (!noface) return;

  camIsMoving = true;
  stoppedAt = null;
  moveCounter = 0;

  const currentCameraZ = camera.position.z;
  const dz = currentCameraZ - prevCameraZ;

  if (dz < -0.02) {
    nofaceDir = -1;
  } else if (dz > 0.02) {
    nofaceDir = 1;
  }

  prevCameraZ = currentCameraZ;

  clearTimeout(camStopTimer);
  camStopTimer = setTimeout(() => {
    camIsMoving = false;
    stoppedAt = performance.now();
  }, 100);
});

// 6. ANIMATION
function animate(timestamp) {
  controls.update();

  timer.update(timestamp);
  const t = timer.getElapsed();

  const delta = timer.getDelta();
  if (mixer) {
    mixer.update(delta);
  }

  const shouldMove =
    noface &&
    !camIsMoving &&
    stoppedAt !== null &&
    performance.now() - stoppedAt >= stopWaitMs;

  //Animation: Move NoFace
  if (shouldMove) {
    moveCounter += delta;
    if (moveCounter <= activeMoveDuration) {
      const stepZ = noface.position.z + nofaceDir * nofaceSpeed * delta;
      const stepX = noface.position.x + nofaceDir * nofaceSpeed * delta;
      noface.position.z = THREE.MathUtils.clamp(stepZ, -35, 45);
      noface.position.x = THREE.MathUtils.clamp(stepX, 3.8, 4);
    } else {
      stoppedAt = null;
      moveCounter = 0;
    }
  }

  if (floatingLant) {
    floatingLant.position.x = 4 + Math.sin(t * 0.3) * 2;
    floatingLant.position.y = 10 + Math.sin(t * 2) * 0.15;
    floatingLant.rotation.y += 0.005;
    floatingLant.position.z = Math.sin(t * 0.2) * 15;
  }

  //creepMove = false;
  // if (dz < 20) {
  //   nofaceSpeed = 40;
  // } else {
  //   nofaceSpeed = 4;
  // }
  // else if (noface && !camIsMoving && !creepMove) {
  //   const nextZ = noface.position.z + nofaceDir * 10 * nofaceSpeed * delta;
  //   noface.position.z = THREE.MathUtils.clamp(nextZ, -45, 45);
  //   creepMove = true;
  // }

  // if (noface) {
  //   noface.position.z += direction * speed * delta;

  //   if (noface.position.z >= 40) {
  //     noface.position.z = 40;
  //     direction = -1;
  //   } else if (noface.position.z <= 0) {
  //     noface.position.z = 0;
  //     direction = 1;
  //   }
  // }
  changeAtmosphere();

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// 6. RESIZE
window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
