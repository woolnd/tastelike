// 맛풀이 로고를 3D로 만들고 움직이는 파일이다.
// 말풍선과 숟가락, 젓가락 모양 만들기 → 조명과 그림자 넣기 → 시간에 맞춰 움직이기 흐름이다.
import * as THREE from "three";

export type LogoMotion = "sway" | "spin"; // 천천히 흔들리기, 빙글빙글 돌기

const SPIN_MILLISECONDS = 1500;
const ORANGE = 0xff7a42;
const CREAM = 0xfff8ee;

// 로고 그림(32칸)의 좌표를 3D 좌표로 바꾼다
const toX = (x: number) => (x - 16) / 6;
const toY = (y: number) => (16 - y) / 6;

function createSolid(shape: THREE.Shape, depth: number, roundness: number, color: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: roundness,
    bevelSize: roundness,
    bevelSegments: 10,
    curveSegments: 40,
  });
  geometry.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
}

function createBubble() {
  const shape = new THREE.Shape();
  const curve = (x1: number, y1: number, x2: number, y2: number, x: number, y: number) =>
    shape.bezierCurveTo(toX(x1), toY(y1), toX(x2), toY(y2), toX(x), toY(y));
  shape.moveTo(toX(16), toY(4));
  curve(9.1, 4, 3.5, 8.9, 3.5, 15);
  curve(3.5, 18, 4.9, 20.8, 7.1, 22.8);
  shape.lineTo(toX(5.8), toY(27.3));
  curve(5.6, 27.9, 6.2, 28.5, 6.8, 28.2);
  shape.lineTo(toX(11.6), toY(26.3));
  curve(13, 26.8, 14.5, 27, 16, 27);
  curve(22.9, 27, 28.5, 22.1, 28.5, 15.5);
  curve(28.5, 8.9, 22.9, 4, 16, 4);
  return createSolid(shape, 0.55, 0.2, ORANGE);
}

function createSpoonHead() {
  const shape = new THREE.Shape();
  shape.absellipse(toX(11.6), toY(11.8), 2.3 / 6, 3 / 6, 0, Math.PI * 2);
  return createSolid(shape, 1, 0.06, CREAM);
}

function createStick(x: number, top: number, height: number) {
  const radius = 1.3 / 12;
  const left = toX(x);
  const right = left + radius * 2;
  const topY = toY(top) - radius;
  const bottomY = toY(top + height) + radius;
  const shape = new THREE.Shape();
  shape.moveTo(left, bottomY);
  shape.lineTo(left, topY);
  shape.absarc(left + radius, topY, radius, Math.PI, 0, true);
  shape.lineTo(right, bottomY);
  shape.absarc(left + radius, bottomY, radius, 0, -Math.PI, true);
  return createSolid(shape, 1, 0.05, CREAM);
}

function createShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(70, 25, 5, 0.35)");
  gradient.addColorStop(1, "rgba(70, 25, 5, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.5),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -1.1;
  shadow.position.y = -2.75;
  return shadow;
}

function addLight(scene: THREE.Scene, color: number, strength: number, position: [number, number, number]) {
  const light = new THREE.DirectionalLight(color, strength);
  light.position.set(...position);
  scene.add(light);
}

// 로고를 box 안에 그리고, 화면을 떠날 때 부를 정리 함수를 돌려준다
export function showLogo(box: HTMLElement, motion: LogoMotion) {
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.className = "absolute inset-0 size-full";
  box.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 99);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9a184, 1.95));
  addLight(scene, 0xffffff, 1.6, [-4, 6, 8]);
  addLight(scene, 0xffe2c8, 0.9, [-3, 5, -8]);
  addLight(scene, 0xffffff, 0.45, [6, -1, 5]);

  const logo = new THREE.Group();
  logo.add(createBubble(), createSpoonHead());
  logo.add(createStick(10.95, 14, 8), createStick(17.4, 8.6, 13.6), createStick(20.4, 8.6, 13.6));
  const shadow = createShadow();
  scene.add(logo, shadow);

  let startTime: number | null = null;
  let dragged = 0; // 손으로 돌린 만큼
  let speed = 0;
  let pointerX: number | null = null;

  function draw(time: number) {
    startTime ??= time;
    let turn = -0.42;
    let height = 0;
    let squash = 1; // 바닥에 닿을 때 살짝 눌린다
    if (!isStill && motion === "spin") {
      const progress = ((time - startTime) % SPIN_MILLISECONDS) / SPIN_MILLISECONDS;
      const eased =
        progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      turn = eased * Math.PI * 2;
      height = Math.sin(progress * Math.PI) * 0.75;
      squash = 1 - 0.13 * Math.cos(progress * Math.PI) ** 16;
    } else if (!isStill) {
      turn = Math.sin(time / 1100) * 0.55;
      height = Math.sin(time / 800) * 0.1 + 0.1;
    }
    logo.rotation.set(0.1, turn + dragged, 0);
    logo.position.y = height - (1 - squash) * 2;
    logo.scale.set(1 + (1 - squash) * 0.6, squash, 1 + (1 - squash) * 0.6);
    shadow.scale.setScalar(1 - height * 0.35);
    shadow.material.opacity = 1 - height * 0.6;
    renderer.render(scene, camera);
  }

  function fitSize() {
    const { clientWidth, clientHeight } = box;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.position.set(0, 0.5, 11.5 * Math.max(1, 1.05 / camera.aspect));
    camera.lookAt(0, -0.2, 0);
    camera.updateProjectionMatrix();
    draw(performance.now());
  }
  const resizeObserver = new ResizeObserver(fitSize);
  resizeObserver.observe(box);

  function startDrag(event: PointerEvent) {
    pointerX = event.clientX;
    box.setPointerCapture(event.pointerId);
  }
  function drag(event: PointerEvent) {
    if (pointerX === null) return;
    speed = (event.clientX - pointerX) * 0.012;
    dragged += speed;
    pointerX = event.clientX;
    if (isStill) draw(0);
  }
  function endDrag() {
    pointerX = null;
  }
  const listeners = new AbortController();
  const { signal } = listeners;
  box.addEventListener("pointerdown", startDrag, { signal });
  box.addEventListener("pointermove", drag, { signal });
  box.addEventListener("pointerup", endDrag, { signal });
  box.addEventListener("pointercancel", endDrag, { signal });

  if (!isStill) {
    renderer.setAnimationLoop((time) => {
      if (pointerX === null) {
        speed *= 0.94;
        dragged = (dragged + speed) * 0.985;
      }
      draw(time);
    });
  }

  return () => {
    listeners.abort();
    resizeObserver.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
