import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { normalizeExperimentConfig } from './config.js';
// limits, selection colors, frame sizing, and string-break behavior.
const FIXED_TIME_STEP = 1 / 120;
const MAX_STEPS_PER_FRAME = 8;
const DRAG_ANGLE_LIMIT = 0.95;
const MAX_SWING_ANGLE = 1.18;
const ANGULAR_DAMPING = 0.018;
const COLLISION_RESTITUTION = 0.985;
const CONTACT_SLOP = 0.012;
const MIN_IMPACT_SPEED = 0.035;
const SELECTED_EMISSIVE = 0x22367a;
const DRAGGING_EMISSIVE = 0x182b76;
const RESTING_BALL_GAP = 0.015;
const FRAME_MARGIN = 0.8;
const STRING_BREAK_MASS_KG = 7.3;
const FLOOR_Y = 0;
// cylinder/string orientation.
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
//const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
// نقوم بتعديل ناظم مستوي السحب ليصبح أفقياً (باتجاه المحور Y الشاقولي)
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragPoint = new THREE.Vector3();
const upAxis = new THREE.Vector3(0, 1, 0);
// each experiment setup.
export function updateMaterial(materialType) {
  const materialName = materialType.toLowerCase();

  if (materialName === 'wood') {
    return new THREE.MeshStandardMaterial({
      color: 0x8a552f,
      roughness: 0.78,
      metalness: 0,
      emissive: 0x160a03,
      emissiveIntensity: 0.08,
    });
  }

  if (materialName === 'metal') {
    return new THREE.MeshPhysicalMaterial({
      color: 0xcdd5e6,
      roughness: 0.2,
      metalness: 1,
      clearcoat: 0.32,
      clearcoatRoughness: 0.1,
    });
  }

  return new THREE.MeshStandardMaterial({
    color: 0x5674c9,
    roughness: 0.27,
    metalness: 0.08,
  });
}

export function createBall(materialType, radius, mass) {
  const geometry = new THREE.SphereGeometry(radius, 42, 26);
  const material = updateMaterial(materialType);
  const ball = new THREE.Mesh(geometry, material);

  ball.castShadow = true;
  ball.receiveShadow = true;
  ball.userData = {
    materialType,
    radius,
    mass,
    isCradleBall: true,
  };

  return ball;
}

export function createString(startPoint, endPoint, ballRadius) {
  const stringRadius = THREE.MathUtils.clamp(ballRadius * 0.018, 0.006, 0.015);
  const geometry = new THREE.CylinderGeometry(stringRadius, stringRadius, 1, 12);
  const material = new THREE.MeshStandardMaterial({
    color: 0xadb8cf,
    roughness: 0.3,
    metalness: 0.55,
  });
  const stringMesh = new THREE.Mesh(geometry, material);

  updateStringBetweenPoints(stringMesh, startPoint, endPoint);

  return stringMesh;
}

export function createFrame(dimensions) {
  const frame = new THREE.Group();
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0x343d52,
    roughness: 0.32,
    metalness: 0.56,
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x8294b7,
    roughness: 0.37,
    metalness: 0.7,
  });

  const { width, depth, topY, baseY } = dimensions;
  const centerY = (topY + baseY) / 2;
  const supportHeight = topY - baseY;

  function addRodX(y, z, radius, material = metalMaterial) {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 24),
      material,
    );
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, y, z);
    rod.castShadow = true;
    frame.add(rod);
  }

  function addRodZ(x, y, radius, material = metalMaterial) {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, depth, 24),
      material,
    );
    rod.rotation.x = Math.PI / 2;
    rod.position.set(x, y, 0);
    rod.castShadow = true;
    frame.add(rod);
  }

  for (const x of [-width / 2, width / 2]) {
    for (const z of [-depth / 2, depth / 2]) {
      const support = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, supportHeight, 24),
        metalMaterial,

      );
      support.position.set(x, centerY, z);
      support.castShadow = true;
      frame.add(support);
    }

    addRodZ(x, baseY, 0.045);
    addRodZ(x, topY, 0.05);
  }

  addRodX(topY, -depth / 2, 0.055);
  addRodX(topY, depth / 2, 0.055);
  addRodX(topY, 0, 0.04, accentMaterial);
  addRodX(baseY, -depth / 2, 0.045);
  addRodX(baseY, depth / 2, 0.045);

  return frame;
}
// visually synced while dragging or selecting balls.
export function onBallDragStart(ball) {
  ball.isDragging = true;
  ball.lastDragAngle = ball.angle;
  ball.lastDragTime = performance.now();
  ball.angularVelocity = 0;

  applyBallVisualState(ball);
}

export function onBallDragMove(ball, mousePosition) {
  applyDraggedAngle(ball, getDragAngleForBall(ball, mousePosition.worldPoint));
}

export function onBallDragEnd(ball) {
  ball.isDragging = false;
  ball.angularVelocity *= 0.28;

  applyBallVisualState(ball);
}

function getDragAngleForBall(ball, worldPoint) {
  const anchorToPointerX = worldPoint.x - ball.centerAnchor.x;
  const anchorToPointerY = ball.centerAnchor.y - worldPoint.y;

  return THREE.MathUtils.clamp(
    Math.atan2(anchorToPointerX, anchorToPointerY),
    -DRAG_ANGLE_LIMIT,
    DRAG_ANGLE_LIMIT,
  );
}

// ابحث عن الجزء المسؤول عن تطبيق الزاوية أثناء السحب وعدله ليشمل Z:
function applyDraggedAngle(ball, nextAngleX, worldPoint) {
  ball.angle = nextAngleX;

  // حساب الزاوية المائلة Z بناءً على بعد الفأرة عن مركز تعليق الكرة الأصلي
  if (worldPoint) {
    const deltaZ = worldPoint.z - ball.centerAnchor.z;
    ball.angleZ = THREE.MathUtils.clamp(
      Math.asin(deltaZ / ball.stringLength),
      -DRAG_ANGLE_LIMIT,
      DRAG_ANGLE_LIMIT
    );
  }

  ball.angularVelocity = 0;
  ball.angularVelocityZ = 0;
}

function applyBallVisualState(ball) {
  const material = ball.mesh.material;

  if (!material?.emissive) {
    return;
  }

  if (ball.isDragging) {
    material.emissive.set(DRAGGING_EMISSIVE);
    material.emissiveIntensity = 0.35;
    return;
  }

  if (ball.isSelected) {
    material.emissive.set(SELECTED_EMISSIVE);
    material.emissiveIntensity = 0.28;
    return;
  }

  if (ball.baseEmissive) {
    material.emissive.copy(ball.baseEmissive);
  } else {
    material.emissive.set(0x000000);
  }

  material.emissiveIntensity = ball.baseEmissiveIntensity ?? 0;
}
// physics integration, pointer input, and public scene API.
export function createLabScene({ canvas, onStatusChange }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isTouch,
    powerPreference: 'low-power',
  });
  const controls = new OrbitControls(camera, renderer.domElement);

  let cradleGroup = null;
  let cradleDimensions = null;
  let animationFrameId = null;
  let primaryDragBall = null;
  let lastFrameTime = 0;
  let accumulatedTime = 0;
  let visible = true;
  let paused = false;
  let gravityAcceleration = 9.82;
  const ballRecords = [];
  const draggableMeshes = [];
  const selectedBalls = new Set();
  let activeDragBalls = [];

  scene.background = new THREE.Color(0x111520);
  scene.fog = new THREE.Fog(0x111520, 20, 52);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.15 : 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;

  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studioMap = pmrem.fromScene(environment, 0.055);
  scene.environment = studioMap.texture;
  scene.environmentIntensity = 0.74;
  environment.dispose();
  pmrem.dispose();

  camera.position.set(0, 3.2, 8.2);
  controls.enableDamping = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 1.35, 0);
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.maxDistance = 36;
  controls.minDistance = 3.3;
  controls.update();

  createLights(scene, isTouch);
  createLaboratoryBase(scene);

  function createCradle(config) {
    const normalizedConfig = normalizeExperimentConfig(config);

    clearCradle();
    gravityAcceleration = normalizedConfig.gravityAcceleration;

    const dimensions = getCradleDimensions(normalizedConfig);
    cradleDimensions = dimensions;
    cradleGroup = new THREE.Group();
    cradleGroup.add(createFrame(dimensions));

    for (let index = 0; index < normalizedConfig.ballCount; index += 1) {
      const baseX = dimensions.ballCenters[index];
      const ballRecord = createBallAssembly(normalizedConfig, dimensions, baseX, index);

      cradleGroup.add(ballRecord.leftString, ballRecord.rightString, ballRecord.mesh);
      ballRecords.push(ballRecord);
      draggableMeshes.push(ballRecord.mesh);
    }

    scene.add(cradleGroup);
    focusCameraOnCradle(dimensions);
    syncVisuals();
    exposeDebugState();
    onStatusChange?.('ready');
  }

  function createBallAssembly(config, dimensions, baseX, index) {
    const ballConfig = config.balls[index];
    const mass = ballConfig.mass;
    const radius = ballConfig.radius;
    const stringLength = ballConfig.stringLength;

    // حساب نصف العمق (المسافة من المركز إلى الجسر الأمامي أو الخلفي)
    const halfDepth = dimensions.depth / 2;

    // نقطة التعليق المركزية الافتراضية (تُستخدم كمرجع للحسابات الفيزيائية)
    const centerAnchor = new THREE.Vector3(baseX, dimensions.topY, 0);

    // >>> التعديل الجوهري: توزيع نقاط التعليق على محور العمق Z <<<
    // الخيط الأول (leftAnchor) يربط بالجسر الخلفي (Z سالب)
    const leftAnchor = new THREE.Vector3(baseX, dimensions.topY, -halfDepth);
    // الخيط الثاني (rightAnchor) يربط بالجسر الأمامي (Z موجب)
    const rightAnchor = new THREE.Vector3(baseX, dimensions.topY, halfDepth);

    // حساب الموقع الابتدائي للكرة بناءً على الدالة ثلاثية الأبعاد
    const ballStart = getCurrentPosition({
      centerAnchor,
      stringLength,
      angle: 0,
      angleZ: 0
    });

    const mesh = createBall(config.materialType, radius, mass);
    const leftString = createString(leftAnchor, ballStart, radius);
    const rightString = createString(rightAnchor, ballStart, radius);

    const ballRecord = {
      index,
      mass,
      radius,
      mesh,
      leftString,
      rightString,
      leftAnchor,
      rightAnchor,
      centerAnchor,
      stringLength,
      angle: 0,
      angularVelocity: 0,
      angleZ: 0,           // التأرجح المائل على المحور Z
      angularVelocityZ: 0,  // السرعة الزاوية على المحور Z
      isStringBroken: false,
      fallPosition: ballStart.clone(),
      fallVelocity: new THREE.Vector3(0, 0, 0),
      isDragging: false,
      isSelected: false,
      baseEmissive: mesh.material?.emissive?.clone() ?? null,
      baseEmissiveIntensity: mesh.material?.emissiveIntensity ?? 0,
    };

    mesh.userData.ballRecord = ballRecord;

    return ballRecord;
  }
  // current experiment dimensions.
  function resetExperiment() {
    clearCradle();
    primaryDragBall = null;
    activeDragBalls = [];
    controls.enabled = true;
    paused = false;
    stop();
    onStatusChange?.('ready');
  }

  function clearCradle() {
    if (activeDragBalls.length > 0) {
      endDragGroup();
    }

    clearSelection();
    ballRecords.length = 0;
    draggableMeshes.length = 0;
    exposeDebugState();

    if (!cradleGroup) {
      cradleDimensions = null;
      return;
    }

    scene.remove(cradleGroup);
    disposeObject(cradleGroup);
    cradleGroup = null;
    cradleDimensions = null;
  }

  function focusCameraOnCradle(dimensions) {
    const targetY = dimensions.topY * 0.46;
    const widthFit = dimensions.width / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * 0.9);
    const distance = Math.max(6.6, widthFit, dimensions.topY * 2.05);

    camera.position.set(distance * 0.11, targetY + distance * 0.21, distance);
    controls.target.set(0, targetY, 0);
    controls.update();
  }
  // render the Three.js scene every frame.
  function animate() {
    if (animationFrameId !== null || !visible || document.hidden || !cradleGroup) return;

    function renderLoop(time) {
      animationFrameId = window.requestAnimationFrame(renderLoop);

      if (lastFrameTime > 0 && !paused) {
        const deltaSeconds = Math.min((time - lastFrameTime) / 1000, 0.08);
        accumulatedTime += deltaSeconds;

        let stepCount = 0;

        while (accumulatedTime >= FIXED_TIME_STEP && stepCount < MAX_STEPS_PER_FRAME) {
          stepCradlePhysics(FIXED_TIME_STEP);
          accumulatedTime -= FIXED_TIME_STEP;
          stepCount += 1;
        }

        if (stepCount === MAX_STEPS_PER_FRAME) {
          accumulatedTime = 0;
        }
      }

      lastFrameTime = time;
      syncVisuals();
      controls.update();
      renderer.render(scene, camera);
    }

    animationFrameId = window.requestAnimationFrame(renderLoop);
  }

  function stop() {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    lastFrameTime = 0;
    accumulatedTime = 0;
  }

  function setVisible(next) {
    visible = next;
    if (visible && !document.hidden) animate();
    else stop();
  }

  function setPaused(next) {
    paused = next;
    if (paused) endDragGroup();
  }

  function releaseBall(side) {
    const ball = (side === 'left' ? ballRecords : [...ballRecords].reverse()).find(record => !record.isStringBroken);
    if (!ball) return;
    ball.angle = side === 'left' ? -0.64 : 0.64;
    ball.angleZ = 0;
    ball.angularVelocity = 0;
    ball.angularVelocityZ = 0;
    syncVisuals();
    onStatusChange?.('released');
  }
  // and update broken balls as falling bodies until they reach the floor.
  function stepCradlePhysics(deltaSeconds) {
    integratePendulums(deltaSeconds);
    resolveCradleCollisions();
  }

  function breakBallString(ball) {
    if (ball.isStringBroken) return;

    const currentPosition = getCurrentPosition(ball);

    const velocityX = Math.cos(ball.angle) * ball.stringLength * ball.angularVelocity;
    const velocityY = Math.sin(ball.angle) * ball.stringLength * ball.angularVelocity;
    const velocityZ = Math.cos(ball.angleZ) * ball.stringLength * ball.angularVelocityZ;

    ball.isStringBroken = true;
    ball.isDragging = false;
    ball.isSelected = false;

    ball.fallPosition.copy(currentPosition);
    ball.fallVelocity.set(velocityX, velocityY, velocityZ);

    ball.angularVelocity = 0;
    ball.angularVelocityZ = 0;

    ball.leftString.visible = false;
    ball.rightString.visible = false;
  }

  function updateFallingBall(ball, deltaSeconds) {
    ball.fallVelocity.y -= Math.abs(gravityAcceleration) * deltaSeconds;
    ball.fallPosition.addScaledVector(ball.fallVelocity, deltaSeconds);

    const minY = FLOOR_Y + ball.radius;

    if (ball.fallPosition.y <= minY) {
      ball.fallPosition.y = minY;
      ball.fallVelocity.set(0, 0, 0);
    }
  }

  // ==========================================
  // تعديل التابع الفيزيائي لتأمين التوقف الفعلي
  // ==========================================
  function integratePendulums(deltaSeconds) {
    // نحدد حالة الجاذبية: هل هي طبيعية أم معكوسة؟
    const isGravityInverted = gravityAcceleration < 0;

    // عتبة التوقف (يتم تفعيلها فقط في حالة الجاذبية الطبيعية)
    const VELOCITY_THRESHOLD = 0.005;
    const ANGLE_THRESHOLD = 0.004;

    for (const ball of ballRecords) {
      if (!ball.isStringBroken && ball.mass > STRING_BREAK_MASS_KG) {
        breakBallString(ball);
      }

      if (ball.isStringBroken) {
        updateFallingBall(ball, deltaSeconds);
        continue;
      }

      if (ball.isDragging) {
        continue;
      }
      // إذا كانت الجاذبية سالبة، ستنعكس القوة وتدفع الكرة للأعلى
      const angularAccelerationX =
        -(gravityAcceleration / ball.stringLength) * Math.sin(ball.angle) -
        ANGULAR_DAMPING * ball.angularVelocity;

      ball.angularVelocity += angularAccelerationX * deltaSeconds;
      ball.angle += ball.angularVelocity * deltaSeconds;

      // منع دوران الكرة 360 درجة (اختياري) للحفاظ على شكل البندول
      ball.angle = THREE.MathUtils.clamp(ball.angle, -MAX_SWING_ANGLE, MAX_SWING_ANGLE);
      const angularAccelerationZ =
        -(gravityAcceleration / ball.stringLength) * Math.sin(ball.angleZ) -
        ANGULAR_DAMPING * ball.angularVelocityZ;

      ball.angularVelocityZ += angularAccelerationZ * deltaSeconds;
      ball.angleZ += ball.angularVelocityZ * deltaSeconds;
      ball.angleZ = THREE.MathUtils.clamp(ball.angleZ, -MAX_SWING_ANGLE, MAX_SWING_ANGLE);
      // لا نقوم بتصفير السرعة إذا كانت الجاذبية سالبة، لأن الكرة ستظل في حالة حركة
      if (
        !isGravityInverted &&
        Math.abs(ball.angle) < ANGLE_THRESHOLD &&
        Math.abs(ball.angularVelocity) < VELOCITY_THRESHOLD &&
        Math.abs(ball.angleZ) < ANGLE_THRESHOLD &&
        Math.abs(ball.angularVelocityZ) < VELOCITY_THRESHOLD
      ) {
        ball.angle = 0;
        ball.angularVelocity = 0;
        ball.angleZ = 0;
        ball.angularVelocityZ = 0;
      }
    }
  }
  // skipping dragged or broken-string balls.
  function resolveCradleCollisions() {
    const passes = Math.max(2, ballRecords.length * 2);

    for (let pass = 0; pass < passes; pass += 1) {
      for (let index = 0; index < ballRecords.length - 1; index += 1) {
        resolveBallPair(ballRecords[index], ballRecords[index + 1]);
      }

      for (let index = ballRecords.length - 2; index >= 0; index -= 1) {
        resolveBallPair(ballRecords[index], ballRecords[index + 1]);
      }
    }
  }

  function resolveBallPair(leftBall, rightBall) {
    if (
      leftBall.isDragging ||
      rightBall.isDragging ||
      leftBall.isStringBroken ||
      rightBall.isStringBroken
    ) {
      return;
    }

    const leftPosition = getCurrentPosition(leftBall);
    const rightPosition = getCurrentPosition(rightBall);
    const dx = rightPosition.x - leftPosition.x;
    const dy = rightPosition.y - leftPosition.y;
    const distance = Math.hypot(dx, dy);
    const contactDistance = leftBall.radius + rightBall.radius;

    if (distance <= 0 || distance > contactDistance + CONTACT_SLOP) {
      return;
    }

    const normal = {
      x: dx / distance,
      y: dy / distance,
    };
    const leftVelocity = getVelocityVector(leftBall);
    const rightVelocity = getVelocityVector(rightBall);
    const relativeNormalVelocity =
      (leftVelocity.x - rightVelocity.x) * normal.x +
      (leftVelocity.y - rightVelocity.y) * normal.y;

    separateOverlappingPair(
      leftBall,
      rightBall,
      distance,
      contactDistance,
      leftPosition,
      rightPosition,
    );

    if (relativeNormalVelocity <= MIN_IMPACT_SPEED) {
      return;
    }

    const leftNormalVelocity = leftVelocity.x * normal.x + leftVelocity.y * normal.y;
    const rightNormalVelocity = rightVelocity.x * normal.x + rightVelocity.y * normal.y;
    const massTotal = leftBall.mass + rightBall.mass;
    const nextLeftNormalVelocity =
      ((leftBall.mass - COLLISION_RESTITUTION * rightBall.mass) * leftNormalVelocity +
        (1 + COLLISION_RESTITUTION) * rightBall.mass * rightNormalVelocity) /
      massTotal;
    const nextRightNormalVelocity =
      ((rightBall.mass - COLLISION_RESTITUTION * leftBall.mass) * rightNormalVelocity +
        (1 + COLLISION_RESTITUTION) * leftBall.mass * leftNormalVelocity) /
      massTotal;

    setNormalVelocity(leftBall, normal, nextLeftNormalVelocity);
    setNormalVelocity(rightBall, normal, nextRightNormalVelocity);
  }

  function separateOverlappingPair(
    leftBall,
    rightBall,
    distance,
    contactDistance,
    leftPosition,
    rightPosition,
  ) {
    const overlap = contactDistance - distance;

    if (overlap <= 0.0005) {
      return;
    }

    const totalMass = leftBall.mass + rightBall.mass;
    const leftShare = rightBall.mass / totalMass;
    const rightShare = leftBall.mass / totalMass;
    const correction = Math.min(overlap + 0.0008, 0.035);

    setBallX(leftBall, leftPosition.x - correction * leftShare);
    setBallX(rightBall, rightPosition.x + correction * rightShare);
  }
  // normal balls, and animate the spin of fallen balls.
  function syncVisuals() {
    for (const ballRecord of ballRecords) {
      const position = ballRecord.isStringBroken
        ? ballRecord.fallPosition
        : getCurrentPosition(ballRecord);

      ballRecord.mesh.position.copy(position);

      if (!ballRecord.isStringBroken) {
        ballRecord.mesh.rotation.z = -ballRecord.angle * 0.72;
        ballRecord.mesh.rotation.y += ballRecord.angularVelocity * 0.015;

        updateStringBetweenPoints(
          ballRecord.leftString,
          ballRecord.leftAnchor,
          getBallStringPoint(position, ballRecord.leftAnchor, ballRecord.radius),
        );

        updateStringBetweenPoints(
          ballRecord.rightString,
          ballRecord.rightAnchor,
          getBallStringPoint(position, ballRecord.rightAnchor, ballRecord.radius),
        );
      } else {
        ballRecord.mesh.rotation.x += 0.03;
        ballRecord.mesh.rotation.z += 0.02;
      }
    }
  }
  // hand control back to the pendulum simulation on release.
  function startDragGroup(primaryBall) {
    primaryDragBall = primaryBall;
    activeDragBalls = [];

    for (const ball of ballRecords) {
      ball.groupDragStartAngle = ball.angle;
    }

    updateActiveDragBalls(0);
    controls.enabled = false;
    onStatusChange?.('dragging');
  }

  function moveDragGroup(worldPoint) {
    if (!primaryDragBall) return;

    const primaryNextAngle = getDragAngleForBall(primaryDragBall, worldPoint);
    const primaryDelta = primaryNextAngle - primaryDragBall.groupDragStartAngle;

    updateActiveDragBalls(primaryDelta);

    for (const ball of activeDragBalls) {
      const baseAngle = selectedBalls.has(ball)
        ? ball.groupDragStartAngle
        : primaryDragBall.groupDragStartAngle;
      const nextAngle = THREE.MathUtils.clamp(
        baseAngle + primaryDelta,
        -DRAG_ANGLE_LIMIT,
        DRAG_ANGLE_LIMIT
      );

      // >>> التعديل هنا: مرر worldPoint كمعامل ثالث <<<
      applyDraggedAngle(ball, nextAngle, worldPoint);
    }
  }

  function updateActiveDragBalls(primaryDelta) {
    const desiredBalls = getContactAwareDragSet(primaryDelta);

    for (const ball of activeDragBalls) {
      if (!desiredBalls.has(ball)) {
        ball.isDragging = false;
        ball.angularVelocity = 0;
        applyBallVisualState(ball);
      }
    }

    for (const ball of desiredBalls) {
      if (!activeDragBalls.includes(ball)) {
        onBallDragStart(ball);
      }
    }

    activeDragBalls = Array.from(desiredBalls).sort((a, b) => a.index - b.index);
  }

  function getContactAwareDragSet(primaryDelta) {
    const selectedGroup = selectedBalls.size > 0
      ? Array.from(selectedBalls)
      : [primaryDragBall];
    const selectedIndices = selectedGroup.map((ball) => ball.index);
    const minSelectedIndex = Math.min(...selectedIndices);
    const maxSelectedIndex = Math.max(...selectedIndices);
    const desiredBalls = new Set(selectedGroup);

    if (primaryDelta < -0.012) {
      for (let index = 0; index <= maxSelectedIndex; index += 1) {
        desiredBalls.add(ballRecords[index]);
      }
    }

    if (primaryDelta > 0.012) {
      for (let index = minSelectedIndex; index < ballRecords.length; index += 1) {
        desiredBalls.add(ballRecords[index]);
      }
    }

    return desiredBalls;
  }

  function endDragGroup() {
    for (const ball of activeDragBalls) {
      onBallDragEnd(ball);
      ball.groupDragStartAngle = undefined;
    }

    primaryDragBall = null;
    activeDragBalls = [];
    controls.enabled = true;
    onStatusChange?.('released');
  }

  function selectOnlyBall(ball) {
    clearSelection();
    addBallToSelection(ball);
  }

  function toggleBallSelection(ball) {
    if (selectedBalls.has(ball)) {
      removeBallFromSelection(ball);
      return;
    }

    addBallToSelection(ball);
  }

  function addBallToSelection(ball) {
    selectedBalls.add(ball);
    ball.isSelected = true;
    applyBallVisualState(ball);
  }

  function removeBallFromSelection(ball) {
    selectedBalls.delete(ball);
    ball.isSelected = false;
    applyBallVisualState(ball);
  }

  function clearSelection() {
    for (const ball of selectedBalls) {
      ball.isSelected = false;
      applyBallVisualState(ball);
    }

    selectedBalls.clear();
  }
  // movement, and renderer resizing.
  function handlePointerDown(event) {
    updatePointerFromEvent(event);
    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObjects(draggableMeshes, false);

    if (intersections.length === 0) {
      if (!event.shiftKey && !event.ctrlKey && !event.metaKey) {
        clearSelection();
      }
      return;
    }

    const clickedBall = intersections[0].object.userData.ballRecord;

    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      toggleBallSelection(clickedBall);
      syncVisuals();
      return;
    }

    if (!selectedBalls.has(clickedBall)) {
      selectOnlyBall(clickedBall);
    }

    // ====================================================================
    // التعديل الجوهري: إعادة توجيه مستوي السحب ليتماشى مع السحب المائل (3D)
    // نحدد المستوي ليكون أفقي الناظم (0, 1, 0) ويمر من موقع الكرة الحالي
    // ====================================================================
    dragPlane.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 1, 0),       // ناظم شاقولي للأعلى يجعل المستوي موازياً للأرض
      clickedBall.mesh.position          // يمر تماماً من مركز الكرة المقبوضة
    );

    renderer.domElement.setPointerCapture(event.pointerId);
    startDragGroup(clickedBall);
  }

  function handlePointerMove(event) {
    if (!primaryDragBall) {
      return;
    }

    updatePointerFromEvent(event);
    raycaster.setFromCamera(pointer, camera);

    if (!raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
      return;
    }

    moveDragGroup(dragPoint);
    syncVisuals();
    onStatusChange?.('dragging');
  }

  function handlePointerUp(event) {
    if (!primaryDragBall) {
      return;
    }

    endDragGroup();

    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
      renderer.domElement.releasePointerCapture(event.pointerId);
    }
  }

  function updatePointerFromEvent(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }

  function resizeRenderer() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const previousAspect = camera.aspect;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (cradleDimensions && Math.abs(previousAspect - camera.aspect) > 0.04) {
      focusCameraOnCradle(cradleDimensions);
    }
  }
  // the cradle from the browser console.
  function exposeDebugState() {
    if (!import.meta.env.DEV) {
      return;
    }

    window.__newtonsCradleDebug = {
      getGravity: () => gravityAcceleration,
      getBalls: () =>
        ballRecords.map((ball) => {
          const position = getCurrentPosition(ball);

          return {
            index: ball.index,
            angle: ball.angle,
            angularVelocity: ball.angularVelocity,
            isSelected: ball.isSelected,
            mass: ball.mass,
            radius: ball.radius,
            stringLength: ball.stringLength,
            x: position.x,
            y: position.y,
          };
        }),
      getCarrier: () => ({ ...cradleDimensions }),
      getScreenBalls: () =>
        ballRecords.map((ball) => {
          const position = getCurrentPosition(ball).project(camera);

          return {
            index: ball.index,
            isSelected: ball.isSelected,
            x: (position.x * 0.5 + 0.5) * renderer.domElement.clientWidth,
            y: (-position.y * 0.5 + 0.5) * renderer.domElement.clientHeight,
          };
        }),
      setBall: (index, angle, angularVelocity = 0) => {
        const ball = ballRecords[index];

        if (!ball) {
          return;
        }

        ball.angle = THREE.MathUtils.clamp(angle, -MAX_SWING_ANGLE, MAX_SWING_ANGLE);
        ball.angularVelocity = angularVelocity;
        syncVisuals();
      },
      step: (seconds = 1) => {
        const steps = Math.ceil(seconds / FIXED_TIME_STEP);

        for (let index = 0; index < steps; index += 1) {
          stepCradlePhysics(FIXED_TIME_STEP);
        }

        syncVisuals();
      },
    };
  }
  // layer to create, update, animate, or reset the scene.
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  const resizeObserver = new ResizeObserver(resizeRenderer);
  resizeObserver.observe(canvas);
  document.addEventListener('visibilitychange', () => setVisible(visible));
  window.addEventListener('pagehide', event => {
    stop();
    if (event.persisted) return;
    resizeObserver.disconnect();
    controls.dispose();
    disposeObject(scene);
    studioMap.dispose();
    renderer.dispose();
  });
  window.addEventListener('pageshow', () => setVisible(visible));
  resizeRenderer();

  return {
    animate,
    createCradle,
    resetExperiment,
    releaseBall,
    setPaused,
    setVisible,
    updateCradleConfig: createCradle,
  };
}
// backdrop, lamps, display panels, decorations, and target markers.
function createLights(scene, isTouch) {
  const key = new THREE.DirectionalLight(0xe4eeff, 2.2);
  key.position.set(-4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(isTouch ? 512 : 1024);
  Object.assign(key.shadow.camera, { near: 0.5, far: 31, left: -9, right: 9, top: 8, bottom: -7 });
  key.shadow.normalBias = 0.031;
  key.shadow.bias = -0.0007;

  const rim = new THREE.DirectionalLight(0x7694ff, 1.7);
  rim.position.set(1, 4, -5);
  const fill = new THREE.HemisphereLight(0xc8d7f0, 0x202431, 1.25);
  scene.add(key, rim, fill);
}

function createLaboratoryBase(scene) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({ color: 0x252b37, roughness: 0.76, metalness: 0.07 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
}

function createCylinderBetweenPoints(startPoint, endPoint, radius, material, radialSegments = 16) {
  const direction = endPoint.clone().sub(startPoint);
  const length = direction.length();
  const cylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 1, radialSegments),
    material,
  );

  cylinder.position.copy(startPoint).add(endPoint).multiplyScalar(0.5);
  cylinder.scale.set(1, length, 1);
  cylinder.quaternion.setFromUnitVectors(upAxis, direction.normalize());
  cylinder.castShadow = true;
  cylinder.receiveShadow = true;

  return cylinder;
}

function getCradleDimensions(config) {
  const layout = getRestingBallLayout(config.balls);
  const maxRadius = Math.max(...config.balls.map((ball) => ball.radius));
  const maxSwingReach = Math.max(
    ...config.balls.map((ball) => ball.stringLength * Math.sin(MAX_SWING_ANGLE) + ball.radius),
  );
  const deepestRestDrop = Math.max(
    ...config.balls.map((ball) => ball.stringLength + ball.radius),
  );
  const envelopeWidth =
    layout.maxCenterX - layout.minCenterX + maxSwingReach * 2 + FRAME_MARGIN;
  const depth = Math.max(1.25, maxRadius * 3.25 + 0.55);
  const baseY = 0.08;

  return {
    width: Math.max(5, envelopeWidth),
    depth,
    topY: Math.max(3.05, baseY + deepestRestDrop + 0.36),
    baseY,
    ballCenters: layout.centers,
  };
}

function getRestingBallLayout(balls) {
  const totalSpan =
    balls.reduce((sum, ball) => sum + ball.radius * 2, 0) +
    Math.max(0, balls.length - 1) * RESTING_BALL_GAP;
  const centers = [];
  let cursor = -totalSpan / 2;

  for (const ball of balls) {
    cursor += ball.radius;
    centers.push(cursor);
    cursor += ball.radius + RESTING_BALL_GAP;
  }

  return {
    centers,
    minCenterX: centers[0] ?? 0,
    maxCenterX: centers[centers.length - 1] ?? 0,
    totalSpan,
  };
}

function getStringSpread(radius) {
  return THREE.MathUtils.clamp(radius * 0.48, 0.16, 0.68);
}

function getCurrentPosition(ball) {
  // 1. حساب الإزاحة على المحور X بناءً على زاوية التأرجح التقليدية
  const dx = ball.stringLength * Math.sin(ball.angle);

  // 2. حساب الإزاحة على المحور الثالث Z بناءً على الزاوية المائلة الجديدة
  const dz = ball.stringLength * Math.sin(ball.angleZ);

  // 3. حساب الارتفاع الشاقولي Y (قانون فيثاغورث ثلاثي الأبعاد للحفاظ على طول الخيط ثابت)
  const cosX = Math.cos(ball.angle);
  const cosZ = Math.cos(ball.angleZ);
  // نضمن ألا تصبح القيمة تحت الجذر سالبة بسبب التقريب الرياضي
  const dy = ball.stringLength * Math.sqrt(Math.max(0, cosX * cosX + cosZ * cosZ - 1));

  return new THREE.Vector3(
    ball.centerAnchor.x + dx,
    ball.centerAnchor.y - dy,
    ball.centerAnchor.z + dz // تفعيل المحور Z ديناميكياً
  );
}

function getPendulumPosition(anchor, length, angle) {
  return new THREE.Vector3(
    anchor.x + Math.sin(angle) * length,
    anchor.y - Math.cos(angle) * length,
    0,
  );
}

function getVelocityVector(ball) {
  const tangentialSpeed = ball.stringLength * ball.angularVelocity;

  return {
    x: Math.cos(ball.angle) * tangentialSpeed,
    y: Math.sin(ball.angle) * tangentialSpeed,
  };
}

function setNormalVelocity(ball, normal, normalVelocity) {
  const tangent = {
    x: Math.cos(ball.angle),
    y: Math.sin(ball.angle),
  };
  const alignment = tangent.x * normal.x + tangent.y * normal.y;

  if (Math.abs(alignment) < 0.18) {
    return;
  }

  const tangentialSpeed = normalVelocity / alignment;
  ball.angularVelocity = THREE.MathUtils.clamp(
    tangentialSpeed / ball.stringLength,
    -7.5,
    7.5,
  );
}

function setBallX(ball, nextX) {
  const normalizedX = THREE.MathUtils.clamp(
    (nextX - ball.centerAnchor.x) / ball.stringLength,
    -Math.sin(MAX_SWING_ANGLE),
    Math.sin(MAX_SWING_ANGLE),
  );

  ball.angle = Math.asin(normalizedX);
}

function getBallStringPoint(ballPosition, anchorPoint, radius) {
  const directionToAnchor = anchorPoint.clone().sub(ballPosition).normalize();
  return ballPosition.clone().add(directionToAnchor.multiplyScalar(radius * 0.92));
}

function updateStringBetweenPoints(stringMesh, startPoint, endPoint) {
  const direction = endPoint.clone().sub(startPoint);
  const length = direction.length();

  stringMesh.position.copy(startPoint).add(endPoint).multiplyScalar(0.5);
  stringMesh.scale.set(1, length, 1);
  stringMesh.quaternion.setFromUnitVectors(upAxis, direction.normalize());
}
// resources do not stay allocated.
function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }

    for (const material of normalizeMaterials(child.material)) {
      material.dispose();
    }
  });
}

function normalizeMaterials(material) {
  if (!material) {
    return [];
  }

  return Array.isArray(material) ? material : [material];
}
