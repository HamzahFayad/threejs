import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const loader = new GLTFLoader();

export class PlayerController {
  constructor({
    object = null,
    camera,
    controls,
    scene,
    pos = new THREE.Vector3(0, 0, 0),
    speed = 150, //CHANGE
  }) {
    this.object = object;
    this.camera = camera;
    this.controls = controls;
    this.scene = scene;
    this.pos = pos.clone();
    this.speed = speed;

    this._desiredCamPos = new THREE.Vector3();
    this._desiredTarget = new THREE.Vector3();

    //GLTF Object
    if (this.object) {
      this.object.position.copy(this.pos);
      this.scene?.add(this.object);
    }

    this.keysPressed = new Set();
    this.allowedKeys = new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ShiftLeft",
      "ShiftRight",
    ]);
    this._onKeyDown = (e) => {
      if (this.allowedKeys.has(e.key)) {
        e.preventDefault();
        this.keysPressed.add(e.key);
      }
    };
    this._onKeyUp = (e) => {
      this.keysPressed.delete(e.key);
    };

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
  }

  move(dt = 0.016) {
    let dx = 0;
    let dz = 0;

    if (this.keysPressed.has("ArrowLeft")) dx -= 1;
    if (this.keysPressed.has("ArrowRight")) dx += 1;
    if (this.keysPressed.has("ArrowUp")) dz -= 1;
    if (this.keysPressed.has("ArrowDown")) dz += 1;

    if (dx !== 0 || dz !== 0) {
      const len = Math.hypot(dx, dz);
      dx /= len;
      dz /= len;

      const fac =
        this.keysPressed.has("ShiftLeft") || this.keysPressed.has("ShiftRight")
          ? 1.5
          : 1;
      this.pos.x += dx * this.speed * fac * dt;
      this.pos.z += dz * this.speed * fac * dt;
      this.mixer?.update(dt);
    }
    if (this.object) {
      this.object.position.copy(this.pos);
      this.object.rotation.y = Math.atan2(dx, dz);
    }
  }

  followObjectWithCam(dt = 0.016, offset = null) {
    if (!this.camera || !this.controls) return;

    const camOffset =
      offset ??
      this._defaultCamOffset ??
      (this._defaultCamOffset = new THREE.Vector3(0, 20, 50));
    const alpha = 1 - Math.exp(-8 * dt);

    this._desiredTarget.set(this.pos.x, this.pos.y + 1.2, this.pos.z);
    this._desiredCamPos.copy(this.pos).add(camOffset);

    this.controls.target.lerp(this._desiredTarget, alpha);
    this.camera.position.lerp(this._desiredCamPos, alpha);

    this.controls.update();
  }

  // collide(mesh, radA = 8, radB = 45) {
  //   if (!this.object) return;

  //   const minDist = radA + radB;
  //   const delta = this.object.position.clone().sub(mesh.position);
  //   delta.y = 0; // keep separation horizontal

  //   const distance = delta.length();
  //   if (distance < minDist) {
  //     const normal = distance > 0 ? delta.divideScalar(distance) : new THREE.Vector3(1, 0, 0);
  //     const savedY = this.object.position.y;

  //     this.object.position
  //       .copy(mesh.position)
  //       .addScaledVector(normal, minDist);
  //     this.object.position.y = savedY;
  //   }
  // }

  setGroundY(y, footOffset = 0) {
    this.pos.y = y + footOffset;
    if (this.object) {
      this.object.position.y = this.pos.y;
    }
  }

  display() {
    if (this.object) return;

    loader.load("junge_laufen.glb", (gltf) => {
      const model = gltf.scene;
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
        }
      });
      model.rotation.set(0, 40, 0);
      model.scale.set(8, 8, 8);
      model.position.copy(this.pos);

      this.object = model;
      this.scene?.add(model);

      if (gltf.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(model);
        this.animations = gltf.animations;

        const action = this.mixer.clipAction(
          THREE.AnimationClip.findByName(gltf.animations, "laufen")
        );
        action.reset().play();
        this.currentAction = action;
      }
    });

    // const geo = new THREE.BoxGeometry(2.5, 2.2, 2.5);
    // const mat = new THREE.MeshStandardMaterial({
    //   color: "red",
    //   metalness: 0.9,
    //   roughness: 0.3,
    // });
    // const mesh = new THREE.Mesh(geo, mat);

    // this.object = mesh;
    // this.object.castShadow = true;
    // //this.object.receiveShadow = true;
    // this.object.position.copy(this.pos);
    // this.scene.add(this.object);
  }
}
