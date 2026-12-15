import * as THREE from "three";

// ============================================================================
// 1. 全域常數與狀態設定
// ============================================================================
const TOWN_HALF_SIZE = 20; // 40x40 草地範圍為 [-20, 20]
const PLAYER_BOUND = 18.8; // 主角活動邊界，避免走出小鎮
const PLAYER_RADIUS = 0.45; // 主角碰撞半徑
const MOVE_SPEED = 5.5; // 每秒移動公尺數
const DOOR_INTERACT_DIST = 2.4; // 靠近電玩店門口顯示提示的距離（約 2 公尺內）

// 互動與過場狀態：
// "town" -> 正常在小鎮走動
// "entering" -> 開門並自動走進店裡、黑幕轉場
// "playing" -> p5.js 遊戲全螢幕執行中
// "exiting" -> 過關後從門裡跑出來、跳一下舉雙手、顯示橫幅、關門
let gameState = "town";

// 鍵盤與觸控方向鍵狀態
const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
};

// 點擊地面自動行走的目標點（若為 null 表示沒有點擊導航目標）
let clickTarget = null;

// 主角動畫計時器
let walkCycle = 0; // 走路擺手擺腳相位
let jumpTimer = 0; // 過關慶祝跳躍與舉手計時（秒）
let bannerTimeout = null; // 過關橫幅自動收合計時器

// 門開合狀態
let doorOpenProgress = 0; // 0 = 關上, 1 = 打開（約 90 度）
let doorShouldOpen = false;

// ============================================================================
// 2. DOM 元素取得與手機模式偵測
// ============================================================================
const container = document.getElementById("canvas-container");
const promptBox = document.getElementById("prompt-box");
const clearBanner = document.getElementById("clear-banner");
const fadeOverlay = document.getElementById("fade-overlay");
const gameFrame = document.getElementById("game-frame");
const btnE = document.getElementById("btn-e");
const dpadButtons = document.querySelectorAll(".dpad-btn");

/**
 * 偵測是否為手機或 DevTools 手機模擬模式（F12 切換裝置時會觸發 resize）
 */
function updateMobileMode() {
  const isNarrow = window.innerWidth <= 820;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  if (isNarrow || (isCoarsePointer && isNarrow) || (hasTouch && isNarrow)) {
    document.body.classList.add("mobile-mode");
  } else {
    document.body.classList.remove("mobile-mode");
  }
}
updateMobileMode();
window.addEventListener("resize", updateMobileMode);

// ============================================================================
// 3. Three.js 場景、攝影機與光源初始化（粉嫩馬卡龍天空與柔光）
// ============================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdaf0ff); // 粉粉的寶寶藍天空
scene.fog = new THREE.Fog(0xdaf0ff, 28, 65);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// 環境光調亮一點，讓馬卡龍色系看起來更柔和通透
const ambientLight = new THREE.AmbientLight(0xfff9f5, 0.85);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xfff4e6, 0.95);
dirLight.position.set(16, 26, 14);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 70;
const d = 24;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// ============================================================================
// 4. 建立 40×40 馬卡龍草地與柔和道路
// ============================================================================
const groundGeo = new THREE.PlaneGeometry(40, 40);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0xbde6c5, // 柔和薄荷抹茶綠草地
  roughness: 0.92,
});
const groundMesh = new THREE.Mesh(groundGeo, groundMat);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.receiveShadow = true;
scene.add(groundMesh);

// 收集所有可點擊行走的地面物件（草地＋道路）
const walkableMeshes = [groundMesh];

// 馬卡龍奶茶灰道路與奶油黃虛線
const roadMat = new THREE.MeshStandardMaterial({
  color: 0xddd5d0, // 淺暖奶茶灰
  roughness: 0.9,
});
const lineMat = new THREE.MeshStandardMaterial({
  color: 0xfff1a8, // 奶油黃
  roughness: 0.7,
});

function addRoad(x, z, width, depth, isHorizontal = true) {
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.04, depth),
    roadMat
  );
  road.position.set(x, 0.02, z);
  road.receiveShadow = true;
  scene.add(road);
  walkableMeshes.push(road);

  // 中央道路虛線
  if (isHorizontal) {
    const count = Math.floor(width / 3);
    for (let i = 0; i < count; i++) {
      const lx = x - width / 2 + 1.5 + i * 3;
      const line = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.14), lineMat);
      line.position.set(lx, 0.025, z);
      line.receiveShadow = true;
      scene.add(line);
    }
  } else {
    const count = Math.floor(depth / 3);
    for (let i = 0; i < count; i++) {
      const lz = z - depth / 2 + 1.5 + i * 3;
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 1.2), lineMat);
      line.position.set(x, 0.025, lz);
      line.receiveShadow = true;
      scene.add(line);
    }
  }
}

// 橫向主路與支路、縱向街道
addRoad(0, 2, 40, 4.2, true);
addRoad(0, -11, 40, 3.4, true);
addRoad(-8, 0, 3.8, 40, false);
addRoad(9, 0, 3.8, 40, false);

// ============================================================================
// 5. 建立一般馬卡龍色系房子（方塊＋四角錐屋頂）與碰撞箱清單
// ============================================================================
const colliders = [];

function registerColliderFromBox(minX, maxX, minZ, maxZ) {
  colliders.push({ minX, maxX, minZ, maxZ });
}

/**
 * 建立一般房子：方塊牆身 + 四角錐屋頂（ConeGeometry 4 邊即為四角錐）
 */
function createNormalHouse(x, z, width, height, depth, wallColor, roofColor) {
  const houseGroup = new THREE.Group();
  houseGroup.position.set(x, 0, z);

  // 牆身方塊
  const bodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 })
  );
  bodyMesh.position.y = height / 2;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  houseGroup.add(bodyMesh);

  // 四角錐屋頂
  const roofHeight = Math.min(width, depth) * 0.55;
  const roofRadius = Math.hypot(width / 2, depth / 2) * 1.06;
  const roofMesh = new THREE.Mesh(
    new THREE.ConeGeometry(roofRadius, roofHeight, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 })
  );
  roofMesh.position.y = height + roofHeight / 2;
  roofMesh.rotation.y = Math.PI / 4;
  roofMesh.castShadow = true;
  houseGroup.add(roofMesh);

  // 奶油白框＋粉藍窗戶
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xeaf6ff,
    emissive: 0xa8d8ff,
    emissiveIntensity: 0.12,
  });
  const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.12), winMat);
  win1.position.set(-width * 0.22, height * 0.55, depth / 2 + 0.04);
  houseGroup.add(win1);

  const win2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.12), winMat);
  win2.position.set(width * 0.22, height * 0.55, depth / 2 + 0.04);
  houseGroup.add(win2);

  scene.add(houseGroup);

  // 註冊碰撞箱
  registerColliderFromBox(
    x - width / 2,
    x + width / 2,
    z - depth / 2,
    z + depth / 2
  );
}

// 4 棟不同配色的馬卡龍房子（蜜桃粉、草莓牛奶、檸檬奶油、蘇打藍）
createNormalHouse(-14.5, -4.5, 4.4, 3.2, 4.2, 0xffd6cc, 0xffa8b8);
createNormalHouse(-14.5, 9.5, 4.6, 3.6, 4.4, 0xfff0b8, 0xffb3c6);
createNormalHouse(15.0, -4.5, 4.5, 3.4, 4.2, 0xd4f0f0, 0x99d6ea);
createNormalHouse(15.0, 9.5, 4.2, 3.0, 4.0, 0xe8d7ff, 0xf7b2d9);

// ============================================================================
// 6. 建立馬卡龍葡萄紫「GAME 電玩店」、屋頂霓虹粉招牌與可旋轉門
// ============================================================================
const shopX = 0.5;
const shopZ = -5.5;
const shopWidth = 8.4;
const shopHeight = 4.6;
const shopDepth = 6.4;
const doorWidth = 1.6;
const doorHeight = 2.5;

const arcadeGroup = new THREE.Group();
arcadeGroup.position.set(shopX, 0, shopZ);
scene.add(arcadeGroup);

const purpleWallMat = new THREE.MeshStandardMaterial({
  color: 0x8f6bb3, // 柔和的馬卡龍葡萄紫
  roughness: 0.72,
});
const neonTrimMat = new THREE.MeshStandardMaterial({
  color: 0xff8cc6,
  emissive: 0xff6eb4,
  emissiveIntensity: 0.45,
});

// 正面牆拆成左牆、右牆、門上方橫樑
const sideWallWidth = (shopWidth - doorWidth) / 2;

const frontLeftWall = new THREE.Mesh(
  new THREE.BoxGeometry(sideWallWidth, shopHeight, 0.35),
  purpleWallMat
);
frontLeftWall.position.set(
  -(doorWidth / 2 + sideWallWidth / 2),
  shopHeight / 2,
  shopDepth / 2 - 0.175
);
frontLeftWall.castShadow = true;
frontLeftWall.receiveShadow = true;
arcadeGroup.add(frontLeftWall);

const frontRightWall = new THREE.Mesh(
  new THREE.BoxGeometry(sideWallWidth, shopHeight, 0.35),
  purpleWallMat
);
frontRightWall.position.set(
  doorWidth / 2 + sideWallWidth / 2,
  shopHeight / 2,
  shopDepth / 2 - 0.175
);
frontRightWall.castShadow = true;
frontRightWall.receiveShadow = true;
arcadeGroup.add(frontRightWall);

const topHeaderHeight = shopHeight - doorHeight;
const frontTopWall = new THREE.Mesh(
  new THREE.BoxGeometry(doorWidth, topHeaderHeight, 0.35),
  purpleWallMat
);
frontTopWall.position.set(
  0,
  doorHeight + topHeaderHeight / 2,
  shopDepth / 2 - 0.175
);
frontTopWall.castShadow = true;
arcadeGroup.add(frontTopWall);

const leftSideWall = new THREE.Mesh(
  new THREE.BoxGeometry(0.35, shopHeight, shopDepth),
  purpleWallMat
);
leftSideWall.position.set(-shopWidth / 2 + 0.175, shopHeight / 2, 0);
leftSideWall.castShadow = true;
leftSideWall.receiveShadow = true;
arcadeGroup.add(leftSideWall);

const rightSideWall = new THREE.Mesh(
  new THREE.BoxGeometry(0.35, shopHeight, shopDepth),
  purpleWallMat
);
rightSideWall.position.set(shopWidth / 2 - 0.175, shopHeight / 2, 0);
rightSideWall.castShadow = true;
rightSideWall.receiveShadow = true;
arcadeGroup.add(rightSideWall);

const backWall = new THREE.Mesh(
  new THREE.BoxGeometry(shopWidth, shopHeight, 0.35),
  purpleWallMat
);
backWall.position.set(0, shopHeight / 2, -shopDepth / 2 + 0.175);
backWall.castShadow = true;
backWall.receiveShadow = true;
arcadeGroup.add(backWall);

// 薰衣草紫四角錐屋頂
const shopRoofHeight = 2.5;
const shopRoofRadius = Math.hypot(shopWidth / 2, shopDepth / 2) * 1.05;
const shopRoof = new THREE.Mesh(
  new THREE.ConeGeometry(shopRoofRadius, shopRoofHeight, 4),
  new THREE.MeshStandardMaterial({ color: 0xc2a3e8, roughness: 0.68 })
);
shopRoof.position.set(0, shopHeight + shopRoofHeight / 2, 0);
shopRoof.rotation.y = Math.PI / 4;
shopRoof.castShadow = true;
arcadeGroup.add(shopRoof);

// 使用 CanvasTexture 繪製屋頂招牌「GAME 電玩店」（霓虹粉紅字）
const signCanvas = document.createElement("canvas");
signCanvas.width = 1024;
signCanvas.height = 256;
const sCtx = signCanvas.getContext("2d");

sCtx.fillStyle = "#3a2352";
sCtx.fillRect(0, 0, signCanvas.width, signCanvas.height);
sCtx.strokeStyle = "#ff99d6";
sCtx.lineWidth = 14;
sCtx.strokeRect(16, 16, signCanvas.width - 32, signCanvas.height - 32);

sCtx.textAlign = "center";
sCtx.textBaseline = "middle";
sCtx.font = "900 108px 'Microsoft JhengHei', 'Noto Sans TC', sans-serif";
sCtx.shadowColor = "#ff4eb8";
sCtx.shadowBlur = 24;
sCtx.fillStyle = "#ffb3e6";
sCtx.fillText("GAME 電玩店", signCanvas.width / 2, signCanvas.height / 2 + 4);

const signTexture = new THREE.CanvasTexture(signCanvas);
signTexture.colorSpace = THREE.SRGBColorSpace;

const signBoard = new THREE.Mesh(
  new THREE.BoxGeometry(6.4, 1.55, 0.28),
  [
    purpleWallMat,
    purpleWallMat,
    purpleWallMat,
    purpleWallMat,
    new THREE.MeshBasicMaterial({ map: signTexture }),
    new THREE.MeshBasicMaterial({ map: signTexture }),
  ]
);
signBoard.position.set(0, shopHeight + 1.15, shopDepth / 2 - 0.5);
arcadeGroup.add(signBoard);

// 門樞紐（pivot 放在門的左邊緣），讓門繞著門邊轉開
const doorPivot = new THREE.Group();
doorPivot.position.set(-doorWidth / 2, 0, shopDepth / 2 - 0.15);
arcadeGroup.add(doorPivot);

const doorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(doorWidth, doorHeight, 0.16),
  new THREE.MeshStandardMaterial({
    color: 0xf4a7c5, // 草莓馬卡龍門板
    roughness: 0.5,
  })
);
doorMesh.position.set(doorWidth / 2, doorHeight / 2, 0);
doorMesh.castShadow = true;
doorPivot.add(doorMesh);

// 門把裝飾
const handleMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.1, 14, 14),
  neonTrimMat
);
handleMesh.position.set(doorWidth - 0.22, doorHeight * 0.48, 0.12);
doorPivot.add(handleMesh);

// 註冊電玩店牆面碰撞箱
registerColliderFromBox(
  shopX - shopWidth / 2,
  shopX - doorWidth / 2,
  shopZ + shopDepth / 2 - 0.5,
  shopZ + shopDepth / 2 + 0.1
);
registerColliderFromBox(
  shopX + doorWidth / 2,
  shopX + shopWidth / 2,
  shopZ + shopDepth / 2 - 0.5,
  shopZ + shopDepth / 2 + 0.1
);
registerColliderFromBox(
  shopX - shopWidth / 2,
  shopX + shopWidth / 2,
  shopZ - shopDepth / 2 - 0.1,
  shopZ - shopDepth / 2 + 0.5
);
registerColliderFromBox(
  shopX - shopWidth / 2 - 0.1,
  shopX - shopWidth / 2 + 0.5,
  shopZ - shopDepth / 2,
  shopZ + shopDepth / 2
);
registerColliderFromBox(
  shopX + shopWidth / 2 - 0.5,
  shopX + shopWidth / 2 + 0.1,
  shopZ - shopDepth / 2,
  shopZ + shopDepth / 2
);

const shopDoorWorldPos = new THREE.Vector3(
  shopX,
  0,
  shopZ + shopDepth / 2 + 0.6
);

// ============================================================================
// 7. 建立 8 種不同馬卡龍顏色的圓潤小樹（樹幹＋球形層疊樹冠）
// ============================================================================
const treeColors = [
  0xffb3c6, // 1. 櫻花粉
  0xffd6a5, // 2. 杏桃橘
  0xfdffb6, // 3. 奶油黃
  0xcaffbf, // 4. 薄荷綠
  0x9bf6ff, // 5. 蘇打藍
  0xa0c4ff, // 6. 寶寶藍
  0xbdb2ff, // 7. 薰衣草紫
  0xffc6ff, // 8. 棉花糖粉紫
];

const treePositions = [
  [-17.5, -15.5],
  [-11.5, -16.0],
  [-3.5, -16.2],
  [4.5, -15.8],
  [13.5, -15.5],
  [17.2, -11.5],
  [-17.2, 6.2],
  [-4.2, 6.5],
  [4.8, 6.8],
  [12.8, 6.2],
  [-17.0, 16.5],
  [-3.5, 16.2],
  [4.2, 16.8],
  [16.5, 16.2],
];

const trunkMat = new THREE.MeshStandardMaterial({
  color: 0xc8a98e, // 浅奶茶色樹幹
  roughness: 0.9,
});

treePositions.forEach(([tx, tz], idx) => {
  const treeGroup = new THREE.Group();
  treeGroup.position.set(tx, 0, tz);

  // 圓潤樹幹
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.28, 1.25, 14),
    trunkMat
  );
  trunk.position.y = 0.625;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  // 使用多顆球體堆出澎澎圓潤的馬卡龍樹冠
  const foliageColor = treeColors[idx % treeColors.length];
  const foliageMat = new THREE.MeshStandardMaterial({
    color: foliageColor,
    roughness: 0.82,
  });

  const crownBottom = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 20, 18),
    foliageMat
  );
  crownBottom.position.y = 1.95;
  crownBottom.scale.set(1, 0.85, 1);
  crownBottom.castShadow = true;
  treeGroup.add(crownBottom);

  const crownTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 18, 16),
    foliageMat
  );
  crownTop.position.set(0.18, 2.75, 0.08);
  crownTop.castShadow = true;
  treeGroup.add(crownTop);

  scene.add(treeGroup);

  // 樹幹碰撞箱
  registerColliderFromBox(tx - 0.35, tx + 0.35, tz - 0.35, tz + 0.35);
});

// ============================================================================
// 8. 建立圓潤可愛版主角（膠囊身體、大圓頭、圓潤手腳、小鞋子、腮紅、紅帽子）
// ============================================================================
const playerRoot = new THREE.Group();
playerRoot.position.set(0, 0, 7.5);
scene.add(playerRoot);

const playerVisualGroup = new THREE.Group();
playerRoot.add(playerVisualGroup);

// 圓潤膠囊身體（馬卡龍寶寶藍上衣）
const bodyMesh = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.42, 0.42, 12, 24),
  new THREE.MeshStandardMaterial({ color: 0x8ecae6, roughness: 0.65 })
);
bodyMesh.position.y = 1.12;
bodyMesh.castShadow = true;
playerVisualGroup.add(bodyMesh);

// 圓滾滾的大頭（柔和膚色）
const headMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.46, 28, 24),
  new THREE.MeshStandardMaterial({ color: 0xffe5d0, roughness: 0.55 })
);
headMesh.position.y = 1.98;
headMesh.castShadow = true;
playerVisualGroup.add(headMesh);

// 可愛小眼睛
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x3d3448, roughness: 0.3 });
const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), eyeMat);
leftEye.position.set(-0.15, 1.98, 0.41);
playerVisualGroup.add(leftEye);

const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), eyeMat);
rightEye.position.set(0.15, 1.98, 0.41);
playerVisualGroup.add(rightEye);

// 粉粉腮紅
const blushMat = new THREE.MeshStandardMaterial({
  color: 0xffa6c1,
  roughness: 0.8,
});
const leftBlush = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), blushMat);
leftBlush.position.set(-0.27, 1.88, 0.36);
leftBlush.scale.set(1.2, 0.65, 0.5);
playerVisualGroup.add(leftBlush);

const rightBlush = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), blushMat);
rightBlush.position.set(0.27, 1.88, 0.36);
rightBlush.scale.set(1.2, 0.65, 0.5);
playerVisualGroup.add(rightBlush);

// 草莓紅馬卡龍帽子（圓頂帽＋圓潤帽簷＋頂端小球）
const redHatMat = new THREE.MeshStandardMaterial({
  color: 0xff6b81, // 柔和粉紅草莓紅
  roughness: 0.55,
});
const hatDome = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
  redHatMat
);
hatDome.position.set(0, 2.05, 0);
hatDome.castShadow = true;
playerVisualGroup.add(hatDome);

const hatBrim = new THREE.Mesh(
  new THREE.CylinderGeometry(0.52, 0.54, 0.06, 28),
  redHatMat
);
hatBrim.position.set(0, 2.04, 0.1);
hatBrim.castShadow = true;
playerVisualGroup.add(hatBrim);

const hatPom = new THREE.Mesh(
  new THREE.SphereGeometry(0.11, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xfff5fa, roughness: 0.7 })
);
hatPom.position.set(0, 2.52, 0);
hatPom.castShadow = true;
playerVisualGroup.add(hatPom);

// 圓潤膠囊手臂（使用 Pivot 在肩膀處）
const armMat = new THREE.MeshStandardMaterial({
  color: 0xa2d2ff, // 淺粉藍袖子
  roughness: 0.65,
});
const armGeo = new THREE.CapsuleGeometry(0.13, 0.36, 10, 18);

const leftArmPivot = new THREE.Group();
leftArmPivot.position.set(-0.52, 1.4, 0);
const leftArmMesh = new THREE.Mesh(armGeo, armMat);
leftArmMesh.position.y = -0.22;
leftArmMesh.castShadow = true;
leftArmPivot.add(leftArmMesh);
playerVisualGroup.add(leftArmPivot);

const rightArmPivot = new THREE.Group();
rightArmPivot.position.set(0.52, 1.4, 0);
const rightArmMesh = new THREE.Mesh(armGeo, armMat);
rightArmMesh.position.y = -0.22;
rightArmMesh.castShadow = true;
rightArmPivot.add(rightArmMesh);
playerVisualGroup.add(rightArmPivot);

// 圓潤膠囊雙腿＋小圓鞋（使用 Pivot 在髖部處）
const legMat = new THREE.MeshStandardMaterial({
  color: 0x9b8ec4, // 柔和薰衣草灰紫褲子
  roughness: 0.7,
});
const shoeMat = new THREE.MeshStandardMaterial({
  color: 0xffc8dd, // 棉花糖粉小圓鞋
  roughness: 0.6,
});
const legGeo = new THREE.CapsuleGeometry(0.15, 0.32, 10, 18);
const shoeGeo = new THREE.SphereGeometry(0.18, 16, 14);

const leftLegPivot = new THREE.Group();
leftLegPivot.position.set(-0.2, 0.64, 0);
const leftLegMesh = new THREE.Mesh(legGeo, legMat);
leftLegMesh.position.y = -0.25;
leftLegMesh.castShadow = true;
leftLegPivot.add(leftLegMesh);
const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
leftShoe.position.set(0, -0.52, 0.08);
leftShoe.scale.set(0.95, 0.65, 1.25);
leftShoe.castShadow = true;
leftLegPivot.add(leftShoe);
playerVisualGroup.add(leftLegPivot);

const rightLegPivot = new THREE.Group();
rightLegPivot.position.set(0.2, 0.64, 0);
const rightLegMesh = new THREE.Mesh(legGeo, legMat);
rightLegMesh.position.y = -0.25;
rightLegMesh.castShadow = true;
rightLegPivot.add(rightLegMesh);
const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
rightShoe.position.set(0, -0.52, 0.08);
rightShoe.scale.set(0.95, 0.65, 1.25);
rightShoe.castShadow = true;
rightLegPivot.add(rightShoe);
playerVisualGroup.add(rightLegPivot);

// ============================================================================
// 9. 碰撞偵測與安全移動函式
// ============================================================================
function isColliding(x, z) {
  if (
    x < -PLAYER_BOUND ||
    x > PLAYER_BOUND ||
    z < -PLAYER_BOUND ||
    z > PLAYER_BOUND
  ) {
    return true;
  }

  for (let i = 0; i < colliders.length; i++) {
    const box = colliders[i];
    const closestX = Math.max(box.minX, Math.min(x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
    const dx = x - closestX;
    const dz = z - closestZ;
    if (dx * dx + dz * dz < PLAYER_RADIUS * PLAYER_RADIUS) {
      return true;
    }
  }
  return false;
}

function movePlayerBy(dx, dz, allowDoorPass = false) {
  if (Math.abs(dx) < 1e-6 && Math.abs(dz) < 1e-6) return false;

  const angle = Math.atan2(dx, dz);
  playerRoot.rotation.y = angle;

  let moved = false;
  const nextX = playerRoot.position.x + dx;
  const nextZ = playerRoot.position.z + dz;

  const checkBlocked = (tx, tz) => {
    if (allowDoorPass) {
      return (
        tx < -PLAYER_BOUND ||
        tx > PLAYER_BOUND ||
        tz < -PLAYER_BOUND ||
        tz > PLAYER_BOUND
      );
    }
    return isColliding(tx, tz);
  };

  if (!checkBlocked(nextX, playerRoot.position.z)) {
    playerRoot.position.x = nextX;
    moved = true;
  }
  if (!checkBlocked(playerRoot.position.x, nextZ)) {
    playerRoot.position.z = nextZ;
    moved = true;
  }

  return moved;
}

// ============================================================================
// 10. 開門、進入 p5.js 遊戲與接收過關訊息流程
// ============================================================================
function isNearShopDoor() {
  const dist = playerRoot.position.distanceTo(shopDoorWorldPos);
  return dist <= DOOR_INTERACT_DIST;
}

function triggerEnterShop() {
  if (gameState !== "town" || !isNearShopDoor()) return;

  gameState = "entering";
  clickTarget = null;
  promptBox.classList.add("hidden");
  doorShouldOpen = true;
  playerRoot.rotation.y = Math.PI;

  setTimeout(() => {
    playerRoot.position.set(shopX, 0, shopZ + shopDepth / 2 - 0.6);
    fadeOverlay.classList.remove("hidden");
    requestAnimationFrame(() => {
      fadeOverlay.classList.add("active");
    });

    setTimeout(() => {
      gameState = "playing";
      gameFrame.src = "./game/index.html";
      gameFrame.classList.remove("hidden");
      gameFrame.onload = () => {
        try {
          gameFrame.contentWindow.focus();
        } catch (err) {
          // 忽略焦點限制
        }
      };
    }, 380);
  }, 320);
}

function handleGameCleared(score) {
  if (gameState !== "playing") return;

  gameFrame.classList.add("hidden");
  gameFrame.src = "about:blank";
  fadeOverlay.classList.remove("active");
  setTimeout(() => {
    fadeOverlay.classList.add("hidden");
  }, 350);

  doorShouldOpen = true;
  doorOpenProgress = 1;
  doorPivot.rotation.y = -Math.PI * 0.52;

  playerRoot.position.set(shopX, 0, shopZ + shopDepth / 2 - 0.3);
  playerRoot.rotation.y = 0;
  gameState = "exiting";

  const safeScore = typeof score === "number" ? score : 0;
  clearBanner.textContent = `闖關完成！得分 ${safeScore} / 3`;
  clearBanner.classList.remove("hidden");

  if (bannerTimeout) clearTimeout(bannerTimeout);
  bannerTimeout = setTimeout(() => {
    clearBanner.classList.add("hidden");
  }, 4500);

  let exitSteps = 0;
  const runOutInterval = setInterval(() => {
    exitSteps += 1;
    movePlayerBy(0, 0.24, true);
    walkCycle += 0.55;

    if (exitSteps >= 8) {
      clearInterval(runOutInterval);
      jumpTimer = 0.75;

      setTimeout(() => {
        doorShouldOpen = false;
        if (gameState === "exiting") {
          gameState = "town";
        }
      }, 850);
    }
  }, 40);
}

window.addEventListener("message", (event) => {
  const data = event.data;
  if (data && data.type === "game-cleared") {
    handleGameCleared(data.score);
  }
});

// ============================================================================
// 11. 鍵盤、滑鼠點擊地面行走與手機觸控按鈕事件
// ============================================================================
function setDirectionKey(dir, pressed) {
  if (dir in keys) {
    keys[dir] = pressed;
    if (pressed) {
      clickTarget = null;
    }
  }
}

window.addEventListener("keydown", (e) => {
  if (gameState === "playing") return;

  const code = e.code;
  const key = e.key.toLowerCase();

  if (code === "ArrowUp" || key === "w") {
    e.preventDefault();
    setDirectionKey("up", true);
  } else if (code === "ArrowDown" || key === "s") {
    e.preventDefault();
    setDirectionKey("down", true);
  } else if (code === "ArrowLeft" || key === "a") {
    e.preventDefault();
    setDirectionKey("left", true);
  } else if (code === "ArrowRight" || key === "d") {
    e.preventDefault();
    setDirectionKey("right", true);
  } else if (key === "e") {
    e.preventDefault();
    if (gameState === "town" && isNearShopDoor()) {
      triggerEnterShop();
    }
  }
});

window.addEventListener("keyup", (e) => {
  const code = e.code;
  const key = e.key.toLowerCase();

  if (code === "ArrowUp" || key === "w") setDirectionKey("up", false);
  if (code === "ArrowDown" || key === "s") setDirectionKey("down", false);
  if (code === "ArrowLeft" || key === "a") setDirectionKey("left", false);
  if (code === "ArrowRight" || key === "d") setDirectionKey("right", false);
});

dpadButtons.forEach((btn) => {
  const dir = btn.dataset.dir;
  const press = (ev) => {
    ev.preventDefault();
    btn.classList.add("pressed");
    setDirectionKey(dir, true);
  };
  const release = (ev) => {
    ev.preventDefault();
    btn.classList.remove("pressed");
    setDirectionKey(dir, false);
  };

  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  btn.addEventListener("pointercancel", release);
});

btnE.addEventListener("pointerdown", (ev) => {
  ev.preventDefault();
  btnE.classList.add("pressed");
  if (gameState === "town" && isNearShopDoor()) {
    triggerEnterShop();
  }
});
btnE.addEventListener("pointerup", () => btnE.classList.remove("pressed"));
btnE.addEventListener("pointerleave", () => btnE.classList.remove("pressed"));
btnE.addEventListener("pointercancel", () => btnE.classList.remove("pressed"));

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (gameState !== "town") return;
  if (
    event.button !== undefined &&
    event.button !== 0 &&
    event.pointerType === "mouse"
  ) {
    return;
  }

  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(walkableMeshes, false);

  if (hits.length > 0) {
    const pt = hits[0].point;
    clickTarget = new THREE.Vector3(
      Math.max(-PLAYER_BOUND, Math.min(PLAYER_BOUND, pt.x)),
      0,
      Math.max(-PLAYER_BOUND, Math.min(PLAYER_BOUND, pt.z))
    );
  }
});

// ============================================================================
// 12. 每影格更新動畫、攝影機跟隨與畫面渲染
// ============================================================================
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const targetDoor = doorShouldOpen ? 1 : 0;
  doorOpenProgress += (targetDoor - doorOpenProgress) * Math.min(1, dt * 8);
  doorPivot.rotation.y = -doorOpenProgress * (Math.PI * 0.52);

  let isMoving = false;
  if (gameState === "town") {
    let moveX = 0;
    let moveZ = 0;

    if (keys.up) moveZ -= 1;
    if (keys.down) moveZ += 1;
    if (keys.left) moveX -= 1;
    if (keys.right) moveX += 1;

    if (moveX !== 0 || moveZ !== 0) {
      const len = Math.hypot(moveX, moveZ);
      moveX = (moveX / len) * MOVE_SPEED * dt;
      moveZ = (moveZ / len) * MOVE_SPEED * dt;
      isMoving = movePlayerBy(moveX, moveZ, false);
    } else if (clickTarget) {
      const toTargetX = clickTarget.x - playerRoot.position.x;
      const toTargetZ = clickTarget.z - playerRoot.position.z;
      const dist = Math.hypot(toTargetX, toTargetZ);

      if (dist > 0.18) {
        const step = Math.min(dist, MOVE_SPEED * dt);
        const moved = movePlayerBy(
          (toTargetX / dist) * step,
          (toTargetZ / dist) * step,
          false
        );
        isMoving = moved;
        if (!moved) {
          clickTarget = null;
        }
      } else {
        clickTarget = null;
      }
    }

    if (isNearShopDoor()) {
      promptBox.textContent = "按 E 開門";
      promptBox.classList.remove("hidden");
    } else {
      promptBox.classList.add("hidden");
    }
  } else {
    promptBox.classList.add("hidden");
  }

  if (isMoving) {
    walkCycle += dt * 11;
    const swing = Math.sin(walkCycle) * 0.65;
    leftArmPivot.rotation.x = swing;
    rightArmPivot.rotation.x = -swing;
    leftLegPivot.rotation.x = -swing;
    rightLegPivot.rotation.x = swing;
  } else if (jumpTimer <= 0) {
    leftArmPivot.rotation.x *= 0.8;
    rightArmPivot.rotation.x *= 0.8;
    leftLegPivot.rotation.x *= 0.8;
    rightLegPivot.rotation.x *= 0.8;
  }

  if (jumpTimer > 0) {
    jumpTimer = Math.max(0, jumpTimer - dt);
    const norm = 1 - jumpTimer / 0.75;
    const hopHeight = Math.sin(norm * Math.PI) * 1.1;
    playerVisualGroup.position.y = hopHeight;

    leftArmPivot.rotation.x = -2.6;
    rightArmPivot.rotation.x = -2.6;
  } else {
    playerVisualGroup.position.y = 0;
    if (jumpTimer === 0 && !isMoving) {
      leftArmPivot.rotation.x *= 0.82;
      rightArmPivot.rotation.x *= 0.82;
    }
  }

  const desiredCamPos = new THREE.Vector3(
    playerRoot.position.x,
    playerRoot.position.y + 6.2,
    playerRoot.position.z + 8.5
  );
  camera.position.lerp(desiredCamPos, Math.min(1, dt * 6));
  camera.lookAt(
    playerRoot.position.x,
    playerRoot.position.y + 1.4,
    playerRoot.position.z - 1.2
  );

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// ============================================================================
// 13. 視窗大小改變時同步更新攝影機與渲染器
// ============================================================================
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
});