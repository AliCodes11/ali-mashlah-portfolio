import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { finishes, views, type Configuration, type View, type ViewControl } from './noor-config';

type SceneController = { invalidate: () => void; dispose: () => void };
type ProfilePoint = [radius: number, height: number];

function turnedGeometry(profile: ProfilePoint[]) {
  return new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 96);
}

function shadeGeometry(profile: ProfilePoint[]) {
  const geometry = turnedGeometry(profile);
  const vertices = geometry.getAttribute('position');

  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const angle = Math.atan2(x, z);
    const taper = Math.sin(THREE.MathUtils.clamp((y - 0.73) / 1.57, 0, 1) * Math.PI) ** 0.38;
    const ripple = 1 + 0.043 * Math.cos(angle * 32) * taper;
    vertices.setXYZ(i, x * ripple, y, z * ripple);
  }

  geometry.computeVertexNormals();
  return geometry;
}

function addMesh(group: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function lightColor(kelvin: number) {
  const proportion = (kelvin - 2200) / 2800;
  return new THREE.Color('#ff9f4f').lerp(new THREE.Color('#ffedd2'), proportion);
}

export function createNoorScene(
  host: HTMLElement,
  readConfiguration: () => Configuration,
  orbit: ViewControl,
  onContextLost: () => void,
): SceneController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#2a2119');
  scene.fog = new THREE.Fog('#2a2119', 11, 24);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.45 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.66;
  room.dispose();
  pmrem.dispose();

  const metal = new THREE.MeshStandardMaterial();
  const foot = new THREE.MeshStandardMaterial({ color: '#171410', roughness: 0.86 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#cbb49a', roughness: 0.27, metalness: 0.02, clearcoat: 0.27,
    emissive: '#ffac62', emissiveIntensity: 0.38, side: THREE.DoubleSide,
  });
  const seams = new THREE.MeshStandardMaterial({ color: '#867458', roughness: 0.49, metalness: 0.58 });
  const stone = new THREE.MeshStandardMaterial({ color: '#423023', roughness: 0.89, envMapIntensity: 0.3 });
  const floor = new THREE.MeshStandardMaterial({ color: '#201912', roughness: 0.94, envMapIntensity: 0.24 });

  const lamp = new THREE.Group();
  scene.add(lamp);
  addMesh(lamp, turnedGeometry([
    [0, 0], [0.37, 0], [0.389, 0.024], [0.389, 0.044], [0.367, 0.052], [0, 0.052],
  ]), foot);
  addMesh(lamp, turnedGeometry([
    [0, 0.05], [0.382, 0.05], [0.4, 0.068], [0.4, 0.097], [0.378, 0.134],
    [0.345, 0.179], [0.31, 0.267], [0.283, 0.363], [0.27, 0.51], [0.278, 0.624],
    [0.306, 0.689], [0.334, 0.716], [0.334, 0.742], [0.317, 0.766], [0, 0.766],
  ]), metal);
  const band = new THREE.TorusGeometry(0.388, 0.0075, 8, 84);
  band.rotateX(Math.PI / 2);
  band.translate(0, 0.087, 0);
  addMesh(lamp, band, seams);

  const shadeProfile: ProfilePoint[] = [
    [0.31, 0.74], [0.359, 0.783], [0.424, 0.877], [0.48, 0.981],
    [0.527, 1.104], [0.558, 1.238], [0.575, 1.382], [0.578, 1.48],
    [0.565, 1.603], [0.538, 1.72], [0.495, 1.839], [0.436, 1.936],
    [0.368, 2.019], [0.301, 2.079], [0.224, 2.128], [0.166, 2.157],
    [0.108, 2.18], [0.075, 2.187], [0, 2.195],
  ];
  const diffuser = addMesh(lamp, shadeGeometry(shadeProfile), glass);
  // The diffuser emits light. Its solid mesh would otherwise occlude the bulb.
  diffuser.castShadow = false;
  addMesh(lamp, turnedGeometry([
    [0, 2.184], [0.093, 2.184], [0.092, 2.207], [0.077, 2.223], [0.048, 2.233], [0, 2.234],
  ]), metal);

  const plinth = addMesh(scene, turnedGeometry([
    [0, -0.46], [1.32, -0.46], [1.355, -0.435], [1.355, -0.039],
    [1.329, -0.012], [1.29, -0.004], [0, -0.004],
  ]), stone);
  plinth.position.z = -0.02;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floor);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.462;
  ground.receiveShadow = true;
  scene.add(ground);

  const key = new THREE.DirectionalLight('#fff0d6', 2.1);
  key.position.set(-3.6, 6, 3.8);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(mobile ? 512 : 1024);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -3.6, near: 0.5, far: 15 });
  key.shadow.normalBias = 0.025;
  scene.add(key);

  const rim = new THREE.DirectionalLight('#ffd6ab', 1.65);
  rim.position.set(1, 3, -4.5);
  const fill = new THREE.HemisphereLight('#e9e9ff', '#643b24', 0.7);
  const bulb = new THREE.PointLight('#ffad65', 17, 7.5, 2);
  bulb.position.set(0, 1.39, 0);
  scene.add(rim, fill, bulb);

  const orbitState: View = { ...views.studio };
  const target = new THREE.Vector3(0, 1.0, 0);
  let configuration: Configuration | undefined;
  let visible = true;
  let disposed = false;
  let frame = 0;

  function draw() {
    frame = 0;
    if (!visible || disposed) return;

    const next = readConfiguration();
    if (configuration !== next) {
      configuration = next;
      const finish = finishes[next.finish];
      metal.color.set(finish.color);
      metal.metalness = finish.metalness;
      metal.roughness = finish.roughness;

      const glow = lightColor(next.temperature);
      const energy = next.power ? next.brightness / 100 : 0;
      glass.color.set('#aa9c86').lerp(glow, energy * 0.31);
      glass.emissive.copy(glow);
      glass.emissiveIntensity = energy * 1.65;
      bulb.color.copy(glow);
      bulb.intensity = energy * 23;
    }

    const maxDelta = Math.max(
      Math.abs(orbitState.azimuth - orbit.target.azimuth),
      Math.abs(orbitState.elevation - orbit.target.elevation),
      Math.abs(orbitState.distance - orbit.target.distance),
    );
    const factor = reduceMotion.matches || maxDelta < 0.002 ? 1 : orbit.dragging ? 0.56 : 0.18;
    orbitState.azimuth = THREE.MathUtils.lerp(orbitState.azimuth, orbit.target.azimuth, factor);
    orbitState.elevation = THREE.MathUtils.lerp(orbitState.elevation, orbit.target.elevation, factor);
    orbitState.distance = THREE.MathUtils.lerp(orbitState.distance, orbit.target.distance, factor);
    const horizontalDistance = orbitState.distance * Math.cos(orbitState.elevation);
    // At narrow widths, preserve room for the scene controls and the plinth.
    const widthFactor = camera.aspect < 0.84 ? 0.84 / camera.aspect : 1;
    camera.position.set(
      Math.sin(orbitState.azimuth) * horizontalDistance * widthFactor,
      target.y + Math.sin(orbitState.elevation) * orbitState.distance * widthFactor,
      Math.cos(orbitState.azimuth) * horizontalDistance * widthFactor,
    );
    camera.lookAt(target);
    renderer.render(scene, camera);
    if (factor < 1) invalidate();
  }

  function invalidate() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(draw);
  }

  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    invalidate();
  });
  resizeObserver.observe(host);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
  });
  intersectionObserver.observe(host);

  return {
    invalidate,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      [metal, foot, glass, seams, stone, floor].forEach((material) => material.dispose());
      key.shadow.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
