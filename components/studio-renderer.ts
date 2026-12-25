import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { studioProjects } from '@/lib/studio-projects';

export type StudioInput = {
  progress: number;
  selection: readonly number[];
  pointerX: number;
  pointerY: number;
};

type Device = { model: THREE.Group; display: THREE.MeshBasicMaterial; image: string };
const { lerp, smoothstep } = THREE.MathUtils;

function screenGeometry(width: number, height: number, radius: number) {
  const x = width / 2;
  const y = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  const geometry = new THREE.ShapeGeometry(shape, 9);
  const vertices = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let index = 0; index < vertices.count; index++) {
    uv.setXY(index, vertices.getX(index) / width + .5, vertices.getY(index) / height + .5);
  }
  return geometry;
}

function assemblePhone(metal: THREE.Material, glass: THREE.Material, trim: THREE.Material, compact: boolean): Device {
  const model = new THREE.Group();
  const chassis = new THREE.Mesh(new RoundedBoxGeometry(2.12, 4.65, .25, 4, .115), metal);
  model.add(chassis);
  const front = new THREE.Mesh(new RoundedBoxGeometry(2.045, 4.575, .075, 4, .036), glass);
  front.position.z = .125;
  model.add(front);
  const display = new THREE.MeshBasicMaterial({ color: '#202126', toneMapped: false });
  const imagePlane = new THREE.Mesh(screenGeometry(1.944, 4.423, .158), display);
  imagePlane.position.z = .165;
  model.add(imagePlane);
  for (const [x, y, length] of [[1.062,.83,.44],[-1.061,.92,.28],[-1.061,.5,.28]]) {
    const button = new THREE.Mesh(new RoundedBoxGeometry(.044, length, .093, 3, .021), trim);
    button.position.set(x, y, -.015);
    model.add(button);
  }
  if (compact) return { model, display, image: '' };
  for (let i = 0; i < 6; i++) {
    const port = new THREE.Mesh(new THREE.CircleGeometry(.022, 10), glass);
    port.rotation.x = Math.PI / 2;
    port.position.set(.26 + (i % 3) * .082, -2.327, i < 3 ? -.018 : .042);
    model.add(port);
  }
  return { model, display, image: '' };
}

function assembleDisplay(metal: THREE.Material, glass: THREE.Material, trim: THREE.Material): Device {
  const model = new THREE.Group();
  const frame = new THREE.Mesh(new RoundedBoxGeometry(5.26, 3.13, .185, 3, .086), metal);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(5.14, 3.005, .068, 3, .033), glass);
  bezel.position.z = .085;
  const display = new THREE.MeshBasicMaterial({ color: '#202126', toneMapped: false });
  const imagePlane = new THREE.Mesh(screenGeometry(4.99, 2.85, .039), display);
  imagePlane.position.z = .124;
  const neck = new THREE.Mesh(new RoundedBoxGeometry(.47, .72, .24, 3, .08), trim);
  neck.position.set(0, -1.78, -.21);
  neck.rotation.x = -.16;
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.53, .096, .82, 3, .047), metal);
  base.position.set(0, -2.13, -.15);
  model.add(frame, bezel, imagePlane, neck, base);
  return { model, display, image: '' };
}

function interfaceLayer(width: number, height: number, radius: number): Device {
  const model = new THREE.Group();
  const display = new THREE.MeshBasicMaterial({ toneMapped: false });
  model.add(new THREE.Mesh(screenGeometry(width, height, radius), display));
  return { model, display, image: '' };
}

function makeShadow(): THREE.Mesh {
  const pixels = new Uint8Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const distance = Math.min(1, Math.hypot((x - 31.5) / 31.5, (y - 31.5) / 31.5));
      pixels[(64 * y + x) * 4 + 3] = 220 * (1 - distance) ** 2.2;
    }
  }
  const texture = new THREE.DataTexture(pixels, 64, 64);
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 5),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: .8, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -2.53, -.13);
  return shadow;
}

export function createStudio(host: HTMLElement, onReady: () => void, onFailure: () => void) {
  const small = matchMedia('(pointer:coarse), (max-width:760px)').matches;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !small, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.addEventListener('webglcontextlost', onFailure);
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, .1, 45);
  // On phones, use direct specular highlights without building a reflection atlas.
  let environment: THREE.WebGLRenderTarget | undefined;
  if (!small) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    environment = pmrem.fromScene(room, .04);
    scene.environment = environment.texture;
    scene.environmentIntensity = .95;
    room.dispose();
    pmrem.dispose();
  }

  const metal = small ? new THREE.MeshPhongMaterial({ color: '#596681', specular: '#dce6ff', shininess: 55 }) : new THREE.MeshPhysicalMaterial({
    color: '#8b94ad', metalness: .88, roughness: .25, clearcoat: .48, clearcoatRoughness: .29,
  });
  const glass = small ? new THREE.MeshPhongMaterial({ color: '#080912', specular: '#303542', shininess: 95 })
    : new THREE.MeshPhysicalMaterial({ color: '#090a10', metalness: .33, roughness: .24, clearcoat: .8 });
  const trim = small ? metal : new THREE.MeshStandardMaterial({ color: '#495368', metalness: .72, roughness: .32 });
  const rim = new THREE.DirectionalLight('#7696ff', 5.2);
  rim.position.set(3.2, 2.7, -2);
  const key = new THREE.DirectionalLight('#eef2ff', 3.8);
  key.position.set(-4, 6, 3.5);
  const fill = new THREE.HemisphereLight('#a2baff', '#262d47', 1.5);
  const shadow = makeShadow();
  scene.add(rim, key, fill, shadow);
  const phone = () => assemblePhone(metal, glass, trim, small);
  const devices = [
    phone(), phone(), phone(),
    assembleDisplay(metal, glass, trim), assembleDisplay(metal, glass, trim),
    interfaceLayer(1.7, 1.395, .14), interfaceLayer(2.15, .275, .13),
    assembleDisplay(metal, glass, trim),
  ];
  devices.forEach(device => scene.add(device.model));

  let input: StudioInput = { progress: 0, selection: [0,0,0], pointerX: 0, pointerY: 0 };
  let progress = 0;
  let previousTime = 0;
  let mobileFocus = 0;
  let adminFocus = 0;
  let px = 0;
  let py = 0;
  let available = true;
  let activated = false;
  let nextFrame = 0;
  let disposed = false;
  let firstTexture = false;
  const textures = new Map<string, THREE.Texture>();
  const failed = new Set<string>();
  const loader = new THREE.TextureLoader();

  function requestFrame() {
    if (available && !disposed && nextFrame === 0) nextFrame = requestAnimationFrame(render);
  }

  function show(device: Device, image: string) {
    if (device.image === image) return;
    device.image = image;
    const existing = textures.get(image);
    if (existing?.image) {
      device.display.map = existing;
      device.display.color.set('#fff');
      device.display.needsUpdate = true;
    }
    if (existing || failed.has(image)) return;
    const texture = loader.load(image, loaded => {
      if (disposed) { loaded.dispose(); return; }
      for (const item of devices) {
        if (item.image !== image) continue;
        item.display.map = loaded;
        item.display.color.set('#fff');
        item.display.needsUpdate = true;
      }
      if (devices[0].display.map) firstTexture = true;
      requestFrame();
    }, undefined, () => {
      failed.add(image);
      if (image === studioProjects[0].views[0].src && !activated && !disposed) onFailure();
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(small ? 2 : 4, renderer.capabilities.getMaxAnisotropy());
    textures.set(image, texture);
  }

  function apply(device: Device, x: number, y: number, z: number, pitch: number, yaw: number, roll: number, size: number) {
    device.model.visible = size > .01 && device.display.map !== null;
    device.model.position.set(x,y,z);
    device.model.rotation.set(pitch + py * .11, yaw + px * .16, roll + px * .033);
    device.model.scale.setScalar(Math.max(.01, size));
  }

  function render(time: number) {
    nextFrame = 0;
    if (!available || disposed) return;
    // Restart the clock after idle frames so a new input never snaps into place.
    const dt = previousTime ? Math.min((time - previousTime) / 1000, .05) : 1 / 60;
    const follow = 1 - Math.exp(-19 * dt);
    const respond = 1 - Math.exp(-21 * dt);
    const mobileTarget = input.selection[2] === 1 ? 1 : 0;
    const adminTarget = input.selection[2] === 2 ? 1 : 0;
    progress = lerp(progress, input.progress, follow);
    px = lerp(px, input.pointerX, respond);
    py = lerp(py, input.pointerY, respond);
    mobileFocus = lerp(mobileFocus, mobileTarget, follow);
    adminFocus = lerp(adminFocus, adminTarget, follow);
    const moving = Math.max(
      Math.abs(progress - input.progress), Math.abs(px - input.pointerX), Math.abs(py - input.pointerY),
      Math.abs(mobileFocus - mobileTarget), Math.abs(adminFocus - adminTarget),
    ) > .001;
    if (!moving) {
      progress = input.progress;
      px = input.pointerX;
      py = input.pointerY;
      mobileFocus = mobileTarget;
      adminFocus = adminTarget;
    }
    previousTime = moving ? time : 0;

    const reveal = smoothstep(progress, 0, 1);
    const commerce = smoothstep(progress, 1, 2);
    const pocket = smoothstep(progress, 2, 3);
    const marketplace = commerce - pocket;
    const narrow = Math.min(1, camera.aspect / 1.04);
    const [mainPhone, sidePhone, thirdPhone, display, admin, listing, search, storefront] = devices;
    const floatSize = (1 - reveal) * narrow;
    apply(listing, -1.59 * narrow + px * .14, -.63 + py * .12, 1.04, .08, .28, .115, floatSize);
    apply(search, 1.46 * narrow + px * .09, 1.01 + py * .09, 1.24, .07, -.27, -.12, floatSize);
    if (reveal < 1) {
      show(listing, '/images/studio/listing.webp');
      show(search, '/images/studio/search.webp');
    }
    const mobileSize = lerp(.69, .96, mobileFocus);
    // The flagship phone moves towards the lens, separates its supporting screens,
    // then takes its place beside the commerce storefront and operations display.
    apply(mainPhone,
      lerp(lerp(.03, 0, reveal), (lerp(1.93, -.58, mobileFocus)) * narrow, commerce),
      lerp(.03, -.29, commerce),
      lerp(lerp(.02, .38, reveal), lerp(.9, 1.45, mobileFocus), commerce),
      lerp(lerp(.13, .025, reveal), .045, commerce),
      lerp(lerp(-.48, -.065, reveal), lerp(-.32, -.04, mobileFocus), commerce),
      lerp(lerp(-.24, -.035, reveal), lerp(-.1, -.025, mobileFocus), commerce),
      lerp(lerp(1, .98, reveal), mobileSize, commerce) * (1 - marketplace),
    );
    apply(sidePhone,
      lerp(.4, -2.14, reveal) * narrow - commerce * .65, .05, -.74, .03, -.24, .085,
      reveal * .69 * (1 - commerce),
    );
    // Tuck the outgoing screen behind the other devices before changing its image.
    const retreat = smoothstep(progress, 1, 1.5);
    const emerge = smoothstep(progress, 1.5, 2) * (1 - pocket);
    apply(thirdPhone,
      (lerp(.62, 2.13, reveal) - retreat * 1.4 + emerge * 1.18) * narrow, .02, -.81 + emerge * 1.8, .02, .28, -.092,
      reveal * .66 * (1 - retreat) + emerge * .59,
    );
    const displayFocus = 1 - .22 * adminFocus - .27 * mobileFocus;
    const adminSize = lerp(.6, .9, adminFocus);
    // Move the displays past each other in depth instead of cutting between textures.
    apply(display, -.17 - 3.1 * pocket, .25 + .42 * pocket, .33 - 3 * pocket,
      .06, -.15 + .7 * pocket, -.032, .95 * marketplace * narrow);
    apply(storefront, -.67 * narrow + 3.1 * (1 - pocket), .18 - .48 * (1 - pocket),
      -.7 * (mobileFocus + adminFocus) - 2 * (1 - pocket), .06,
      .23 - .72 * (1 - pocket), .04, displayFocus * .89 * pocket * narrow);
    apply(admin,
      lerp(lerp(1.18, .14, adminFocus),.92, marketplace) * narrow, lerp(1.02, .28, adminFocus), lerp(-1.34, 1.25, adminFocus),
      .025, -.23, -.04, (commerce - marketplace) * adminSize * narrow,
    );
    show(mainPhone, (progress < 2 ? studioProjects[0].views[input.selection[0]] : studioProjects[2].views[1]).src);
    if (progress > .01 && progress < 3) {
      if (progress < 2) show(sidePhone, studioProjects[0].views[input.selection[0] === 1 ? 0 : 1].src);
      show(thirdPhone, progress > 1.5 ? "/images/lafah/mobile.webp" : studioProjects[0].views[input.selection[0] === 2 ? 3 : 2].src);
    }
    if (progress > .9 && progress < 3) show(display, studioProjects[1].views[input.selection[1]].src);
    if (progress > 1.92) {
      show(storefront, studioProjects[2].views[0].src);
      show(admin, studioProjects[2].views[2].src);
    }
    shadow.scale.setScalar(lerp(.8, 1.16, commerce));
    camera.position.set(px * .16, lerp(.69, .3, reveal) + commerce * .23, lerp(10.85, 10.1, reveal) + commerce * .4);
    camera.lookAt(0, -.2 + marketplace * .17, 0);
    renderer.render(scene, camera);
    if (firstTexture && !activated) {
      activated = true;
      onReady();
    }
    if (moving) requestFrame();
  }

  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1 ? 33 + (1 - camera.aspect) * 18 : 33;
    camera.updateProjectionMatrix();
    // Supersample small previews, with a firm upper bound on backing pixels.
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6,
      Math.sqrt((small ? 240000 : 1500000) / (width * height)));
    renderer.setDrawingBufferSize(width, height, ratio);
    requestFrame();
  }

  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(host);
  resize();
  return {
    update(next: StudioInput) {
      if (!activated) progress = next.progress;
      input = next;
      requestFrame();
    },
    setVisible(value: boolean) {
      available = value;
      if (!value) {
        cancelAnimationFrame(nextFrame);
        nextFrame = 0;
        previousTime = 0;
      }
      if (available) requestFrame();
    },
    dispose() {
      disposed = true;
      sizeObserver.disconnect();
      cancelAnimationFrame(nextFrame);
      renderer.domElement.removeEventListener('webglcontextlost', onFailure);
      const materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        materials.add(object.material);
      });
      materials.forEach(material => material.dispose());
      (shadow.material as THREE.MeshBasicMaterial).map?.dispose();
      textures.forEach(texture => texture.dispose());
      environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

