/**
 * viewport.js — 3Dビューポート初期化・管理
 * OtherLan / Unity C# in Browser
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

  function init() {
    if (typeof THREE === 'undefined') {
      console.warn('[Viewport] Three.js が読み込まれていません');
      return;
    }

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x0d0d14, 1);
    resize();

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.set(4, 3, 6);
    camera.lookAt(0, 0, 0);

    const grid = new THREE.GridHelper(20, 20, 0x2a2a3a, 0x1e1e28);
    scene.add(grid);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0x4fc3f7, 0.8);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x4fc3f7,
      roughness: 0.4,
      metalness: 0.2,
    });
    const cube = new THREE.Mesh(geo, mat);
    cube.name = 'DefaultCube';
    scene.add(cube);

    const axes = new THREE.AxesHelper(2);
    scene.add(axes);

    window.addEventListener('resize', resize);
    idleLoop();
  }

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

  // ★ 修正: updateFn を毎フレーム呼ぶ汎用ループ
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

  // ★ 追加: 回転アニメーションを開始する公開メソッド
  function startRotation() {
    const cube = scene ? scene.getObjectByName('DefaultCube') : null;
    if (!cube) return;

    // 再生開始時にリセット
    cube.rotation.set(0, 0, 0);

    playLoop(() => {
      // transform.Rotate(0, 90 * Time.deltaTime, 0) 相当
      cube.rotation.y += (90 * Math.PI / 180) * (1 / 60);
    });
  }

  function stop() {
    isRunning = false;
    cancelAnimationFrame(animId);
    // ★ 追加: 停止時にキューブの回転をリセット
    const cube = scene ? scene.getObjectByName('DefaultCube') : null;
    if (cube) cube.rotation.set(0, 0, 0);
    idleLoop();
  }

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

  function showOverlay(visible) {
    if (!overlay) return;
    overlay.classList.toggle('is-hidden', !visible);
  }

  return { init, playLoop, startRotation, stop, showOverlay, getScene: () => scene, getCamera: () => camera };

})();

document.addEventListener('DOMContentLoaded', () => Viewport.init());
