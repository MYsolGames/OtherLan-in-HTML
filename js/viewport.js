/**
 * viewport.js — 3Dビューポート初期化・管理
 * OtherLan / Unity C# in Browser
 *
 * TODO:
 *   - Three.js シーンの本実装
 *   - カメラ操作（OrbitControls相当）
 *   - オブジェクト追加・削除 API
 *   - コードパターンからの動作反映
 */

'use strict';

const Viewport = (() => {

  let renderer, scene, camera, animId;
  let frameCount = 0;
  let lastFpsTime = performance.now();
  let isRunning = false;

  const canvas  = document.getElementById('three-canvas');
  const fpsEl   = document.getElementById('viewport-fps');
  const polyEl  = document.getElementById('viewport-poly');
  const overlay = document.getElementById('viewport-overlay');

  /** Three.js の読み込み確認後に初期化 */
  function init() {
    if (typeof THREE === 'undefined') {
      console.warn('[Viewport] Three.js が読み込まれていません');
      return;
    }

    // --- Renderer ---
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x0d0d14, 1);
    resize();

    // --- Scene ---
    scene = new THREE.Scene();

    // --- Camera ---
    camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.set(4, 3, 6);
    camera.lookAt(0, 0, 0);

    // --- Grid (Unity風) ---
    const grid = new THREE.GridHelper(20, 20, 0x2a2a3a, 0x1e1e28);
    scene.add(grid);

    // --- Ambient Light ---
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    // --- Directional Light ---
    const dirLight = new THREE.DirectionalLight(0x4fc3f7, 0.8);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // --- Default Cube (placeholder) ---
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x4fc3f7,
      wireframe: false,
      roughness: 0.4,
      metalness: 0.2,
    });
    const cube = new THREE.Mesh(geo, mat);
    cube.name = 'DefaultCube';
    scene.add(cube);

    // --- Axis helper ---
    const axes = new THREE.AxesHelper(2);
    scene.add(axes);

    // --- Resize observer ---
    window.addEventListener('resize', resize);

    // --- Idle render loop (before play) ---
    idleLoop();
  }

  /** アイドル時のゆっくり回転ループ */
  function idleLoop() {
    if (isRunning) return;
    animId = requestAnimationFrame(idleLoop);
    const cube = scene.getObjectByName('DefaultCube');
    if (cube) {
      cube.rotation.x += 0.003;
      cube.rotation.y += 0.006;
    }
    render();
  }

  /** 再生ループ（JS から呼び出される予定） */
  function playLoop(updateFn) {
    isRunning = true;
    cancelAnimationFrame(animId);

    function loop() {
      if (!isRunning) return;
      animId = requestAnimationFrame(loop);
      if (typeof updateFn === 'function') updateFn();
      render();
    }
    loop();
  }

  /** 停止 */
  function stop() {
    isRunning = false;
    cancelAnimationFrame(animId);
    idleLoop();
  }

  /** レンダリング & FPS更新 */
  function render() {
    if (!renderer) return;
    renderer.render(scene, camera);
    updateFps();
  }

  function updateFps() {
    frameCount++;
    const now = performance.now();
    if (now - lastFpsTime >= 1000) {
      if (fpsEl) fpsEl.textContent = `FPS: ${frameCount}`;
      frameCount = 0;
      lastFpsTime = now;
    }
    if (polyEl && renderer) {
      polyEl.textContent = `Polygons: ${renderer.info.render.triangles}`;
    }
  }

  /** キャンバスサイズをコンテナに合わせる */
  function resize() {
    if (!renderer || !canvas) return;
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    if (camera) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  /** オーバーレイ表示切り替え */
  function showOverlay(visible) {
    if (!overlay) return;
    overlay.classList.toggle('is-hidden', !visible);
  }

  // 公開 API
  return { init, playLoop, stop, showOverlay, getScene: () => scene, getCamera: () => camera };

})();

// DOMContentLoaded 後に初期化
document.addEventListener('DOMContentLoaded', () => Viewport.init());
