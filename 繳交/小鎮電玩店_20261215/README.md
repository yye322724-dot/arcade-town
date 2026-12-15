---
title: 程式設計與實習（一）：小鎮電玩店（三小時實作）　作業筆記

---


# 程式設計與實習（一）：小鎮電玩店（三小時實作）　作業筆記

:::info
🌐 **作品網站（可直接執行）**：https://yye322724-dot.github.io/20261215/
📦 **程式碼壓縮檔下載**：https://yye322724-dot.github.io/20261215/%E7%B9%B3%E4%BA%A4/%E5%B0%8F%E9%8E%AE%E9%9B%BB%E7%8E%A9%E5%BA%97_20261215/%E5%B0%8F%E9%8E%AE%E9%9B%BB%E7%8E%A9%E5%BA%97_20261215_%E7%A8%8B%E5%BC%8F%E7%A2%BC.zip
💻 **GitHub 原始碼**：https://github.com/yye322724-dot/20261215
:::

## 詢問AI_1

> 需求卡｜結果：成功｜2026/12/15 09:57:24

:::success
```tex!
【角色】你是熟悉 three.js 和p5.js網頁遊戲的程式老師，請用大一同學聽得懂的話說明你做了什麼
【本專案需求書】
1. 用 three.js 做一塊 3D 小鎮街區：有道路、至少 3 棟房子和一些樹，其中一棟是「電玩店」，招牌要看得出是電玩店。
2. 主角可以在小鎮裡走動，走路時手腳會擺動，相機跟在主角後面；主角不能穿過房子，也不能走出小鎮。
3. 主角靠近電玩店門口時，畫面提示可以開門；開門時門要真的轉開，主角再走進去。
4. 進到店裡後，畫面換成 game 資料夾的 p5.js 電動玩具遊戲（角色闖關測驗）。
5. 在遊戲裡答完三位關主的題目、走到遊戲最右邊的「出口」，就回到 three.js 小鎮。
6. 回到小鎮時，主角從電玩店的門跑出來，畫面上顯示闖關完成和得分。
7. 手機上也能玩：要有方向按鈕和開門按鈕。
8. 每段程式都有中文註解，最後放上 GitHub Pages。
【目標】依照本專案需求書，做出一個 3D 小鎮網頁：主角可以走進電玩店玩 p5.js 遊戲，闖關完成後從店裡跑出來，繼續行走在城鎮中
【使用對象】大一同學與老師，用電腦（鍵盤）和手機（觸控）試玩
【內容】40×40 草地、多條道路、多 棟顏色不同的房子（方塊加四角錐屋頂）、8不同顏色的多棵棵樹；電玩店是深紫色大房子，屋頂招牌用 CanvasTexture 寫「GAME 電玩店」（霓虹粉紅字）；主角用方塊身體、球形頭、圓柱手腳組成，戴紅色帽子；遊戲在 game/index.html
【版面】網頁全螢幕；提示文字在畫面下方中央；遊戲用全螢幕 iframe 蓋在 3D 畫面上；過關橫幅在畫面上方中央；手機時左下角放 ↑↓←→ 按鈕、右下角放圓形「E」按鈕，提示文字改放畫面上方，滑鼠按下某個地方，腳色就走到該點
【互動】方向鍵或 WASD 走路和轉彎，碰到房子停住；走到電玩店門口 2 公尺內顯示「按 E 開門」；
按 E：門繞著門邊轉開 → 主角自動走進門裡、畫面變黑 → 顯示 game/index.html（載入後讓遊戲取得鍵盤焦點）；
遊戲走到出口時會送出 postMessage 訊息 { type: "game-cleared", score }：收到後關掉遊戲，主角從門裡往外跑、跳一下舉起雙手，上方跳出「闖關完成！得分 n / 3」，然後門關上、可以繼續走
【限制】three.js 用 lib/three.module.js（在 index.html 用 importmap 設定 "three"），不要用 CDN，也不要載入外部模型、圖片或字型；3D 物件全部用 three.js 內建幾何組合；game 資料夾不要修改；請給我完整的檔案內容並註明檔名，每一段程式都加中文註解
【驗收條件】
1. 當我開啟網頁，應該看到小鎮、電玩店招牌和主角
2. 當我按住 ↑，應該看到主角往前走、手腳擺動，撞到房子會停住
3. 當我走到電玩店門口按 E，應該看到門轉開、主角走進去，接著出現 p5.js 遊戲
4. 當我在遊戲裡答完題、走到出口，應該看到回到小鎮、主角從門裡跑出來，上方顯示得分
5. 當我用 F12 切換成手機模式，應該看到方向按鈕和 E 按鈕可以用

【回覆方式】
請提供修改後「完整」的檔案內容（不要只給片段），並註明檔名；最後用繁體中文三行以內說明你改了什麼。
```
:::

## 詢問後_程式碼_1
::::spoiler 按下顯示_程式碼_1
:::info
**index.html**
```html=
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <!-- 設定行動裝置視口，避免雙指縮放干擾觸控操作 -->
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>3D 小鎮與電玩店</title>
  <link rel="stylesheet" href="./style.css" />

  <!-- 使用本地 importmap 指定 "three" 指向 ./lib/three.module.js，不連外網 CDN -->
  <script type="importmap">
    {
      "imports": {
        "three": "./lib/three.module.js"
      }
    }
  </script>
</head>
<body>
  <!-- 3D 畫布容器 -->
  <div id="canvas-container"></div>

  <!-- 過關橫幅（畫面最上方中央） -->
  <div id="clear-banner" class="hidden"></div>

  <!-- 互動提示文字（桌機在下方中央；手機模式會移到上方） -->
  <div id="prompt-box" class="hidden">按 E 開門</div>

  <!-- 進門／切畫面時的黑幕轉場 -->
  <div id="fade-overlay" class="hidden"></div>

  <!-- 全螢幕蓋在 3D 畫面上方的 p5.js 遊戲 iframe -->
  <iframe id="game-frame" src="about:blank" class="hidden" title="電玩店闖關遊戲"></iframe>

  <!-- 手機／觸控操作控制區（F12 切換手機模式或小螢幕時顯示） -->
  <div id="mobile-controls" aria-hidden="true">
    <!-- 左下角方向鍵 -->
    <div id="dpad">
      <button type="button" class="dpad-btn up" data-dir="up" aria-label="向上">↑</button>
      <button type="button" class="dpad-btn left" data-dir="left" aria-label="向左">←</button>
      <button type="button" class="dpad-btn right" data-dir="right" aria-label="向右">→</button>
      <button type="button" class="dpad-btn down" data-dir="down" aria-label="向下">↓</button>
    </div>

    <!-- 右下角圓形 E 開門按鈕 -->
    <button type="button" id="btn-e" aria-label="開門">E</button>
  </div>

  <!-- 載入主程式模組 -->
  <script type="module" src="./main.js"></script>
</body>
</html>
```
:::
:::info
**main.js**
```javascript=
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
```
:::
:::info
**style.css**
```css=
/* 全螢幕基礎重置 */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

html,
body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #1b263b;
  font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
}

/* 3D 畫布填滿整個螢幕 */
#canvas-container {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

/* 隱藏工具類別 */
.hidden {
  display: none !important;
}

/* 畫面上方中央的過關橫幅 */
#clear-banner {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 30;
  padding: 12px 28px;
  border-radius: 999px;
  background: linear-gradient(135deg, #ff2a85, #7b2cbf);
  color: #ffffff;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 1px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  border: 2px solid rgba(255, 255, 255, 0.65);
  pointer-events: none;
}

/* 互動提示文字（桌機預設在下方中央） */
#prompt-box {
  position: fixed;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  padding: 10px 22px;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.85);
  color: #ffe66d;
  font-size: 18px;
  font-weight: 700;
  border: 2px solid #ff4ecd;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

/* 進門過場黑幕 */
#fade-overlay {
  position: fixed;
  inset: 0;
  z-index: 24;
  background: #000000;
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}

#fade-overlay.active {
  opacity: 1;
  pointer-events: auto;
}

/* 全螢幕蓋在 3D 畫面上方的 p5.js 遊戲 iframe */
#game-frame {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  border: none;
  z-index: 25;
  background: #000000;
}

/* 手機控制區（預設隱藏，手機或 F12 行動裝置模擬時顯示） */
#mobile-controls {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 22;
  pointer-events: none;
}

/* 左下角十字方向鍵 */
#dpad {
  position: fixed;
  left: 22px;
  bottom: 22px;
  width: 156px;
  height: 156px;
  pointer-events: none;
}

.dpad-btn {
  position: absolute;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  border: 2px solid rgba(255, 255, 255, 0.55);
  background: rgba(15, 23, 42, 0.72);
  color: #ffffff;
  font-size: 22px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.dpad-btn:active,
.dpad-btn.pressed {
  background: rgba(255, 78, 205, 0.85);
  transform: scale(0.95);
}

.dpad-btn.up {
  top: 0;
  left: 52px;
}

.dpad-btn.down {
  bottom: 0;
  left: 52px;
}

.dpad-btn.left {
  left: 0;
  top: 52px;
}

.dpad-btn.right {
  right: 0;
  top: 52px;
}

/* 右下角圓形 E 按鈕 */
#btn-e {
  position: fixed;
  right: 26px;
  bottom: 34px;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  border: 3px solid #ffffff;
  background: linear-gradient(145deg, #ff2a85, #c9184a);
  color: #ffffff;
  font-size: 28px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  box-shadow: 0 8px 20px rgba(255, 42, 133, 0.45);
}

#btn-e:active,
#btn-e.pressed {
  transform: scale(0.93);
  filter: brightness(1.15);
}

/* 手機／窄螢幕模式：顯示觸控按鈕，並將提示文字移到畫面上方 */
body.mobile-mode #mobile-controls {
  display: block;
}

body.mobile-mode #prompt-box {
  top: 20px;
  bottom: auto;
  font-size: 16px;
  padding: 8px 18px;
}

body.mobile-mode #clear-banner {
  top: 68px;
  font-size: 16px;
  padding: 8px 18px;
}

@media (max-width: 820px) {
  #mobile-controls {
    display: block;
  }

  #prompt-box {
    top: 20px;
    bottom: auto;
    font-size: 16px;
    padding: 8px 18px;
  }

  #clear-banner {
    top: 68px;
    font-size: 16px;
    padding: 8px 18px;
  }
}
```
:::
::::

![貼圖_1]()

---


## 作業檢核清單

> 完成 6 / 8 項（打包時間：2026/12/15 10:48:43）

- [x] 有詢問 AI 的筆記紀錄（1 段）
- [x] 驗收條件全部通過（5 / 5）
- [ ] 筆記有網頁截圖（0 張）
- [ ] 反思三題都寫了（0 / 3）
- [x] GitHub Pages 網址打得開，電腦和手機都能玩　*自行勾選*
- [x] 程式每一段都有中文註解　*自行勾選*
- [x] 筆記裡有每一次詢問 AI 的提示和截圖　*自行勾選*
- [x] 繳交資料夾已上傳到學校作業區　*自行勾選*
