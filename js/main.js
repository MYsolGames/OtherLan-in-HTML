/**
 * main.js — アプリ全体の統括・再生/停止ロジック・リサイズ
 * OtherLan / Unity C# in Browser
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const btnPlay      = document.getElementById('btn-play');
  const btnStop      = document.getElementById('btn-stop');
  const statusText   = document.getElementById('status-text');
  const statusDot    = document.getElementById('status-dot');
  const resizeHandle = document.getElementById('resize-handle');
  const workspace    = document.querySelector('.workspace');
  const panelVp      = document.querySelector('.panel--viewport');
  const panelEd      = document.querySelector('.panel--editor');

  function setStatus(label, state) {
    if (statusText) statusText.textContent = label;
    if (statusDot) {
      statusDot.classList.remove('is-running', 'is-error');
      if (state) statusDot.classList.add(state);
    }
  }

  function handlePlay() {
    const code = Editor.getCode().trim();

    // エラーチェック①: 空
    if (!code) {
      Editor.log('コードが空です。エディタにコードを入力してください。', 'warn');
      return;
    }

    // エラーチェック②: using UnityEngine; がない
    if (!code.includes('using UnityEngine;')) {
      Editor.log('エラー: 「using UnityEngine;」がありません。先頭に記述してください。', 'error');
      return;
    }

    setStatus('実行中...', 'is-running');
    btnPlay.disabled = true;
    btnStop.disabled = false;

    Editor.log('▶ スクリプトを解析しています...', 'info');

    setTimeout(() => {
      Editor.log('✔ コンパイル成功。シーンに適用しました。', 'success');
      if (typeof Viewport !== 'undefined') {
        Viewport.showOverlay(false);
        Viewport.startRotation(); // ★ 修正: playLoop() → startRotation()
      }
    }, 600);
  }

  function handleStop() {
    setStatus('停止', null);
    btnPlay.disabled = false;
    btnStop.disabled = true;

    if (typeof Viewport !== 'undefined') {
      Viewport.stop();
      Viewport.showOverlay(true);
    }
    Editor.log('■ 停止しました。', 'info');
  }

  if (btnPlay) btnPlay.addEventListener('click', handlePlay);
  if (btnStop) btnStop.addEventListener('click', handleStop);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!btnPlay.disabled) handlePlay();
    }
  });

  // パネルリサイズ
  if (resizeHandle && panelVp && panelEd && workspace) {
    let dragging = false;
    let startX   = 0;
    let startVpW = 0;

    resizeHandle.addEventListener('mousedown', (e) => {
      dragging = true;
      startX   = e.clientX;
      startVpW = panelVp.getBoundingClientRect().width;
      resizeHandle.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const delta  = e.clientX - startX;
      const totalW = workspace.getBoundingClientRect().width - 6;
      const newVpW = Math.min(Math.max(startVpW + delta, 260), totalW - 260);
      const newEdW = totalW - newVpW;
      panelVp.style.flex = `0 0 ${newVpW}px`;
      panelEd.style.flex = `0 0 ${newEdW}px`;
    });

    document.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      resizeHandle.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.dispatchEvent(new Event('resize'));
    });
  }

  setStatus('待機中', null);
  if (btnStop) btnStop.disabled = true;

});
