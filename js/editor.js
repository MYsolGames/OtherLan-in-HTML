/**
 * editor.js — コードエディタ管理
 * OtherLan / Unity C# in Browser
 *
 * TODO:
 *   - 構文ハイライト（将来的に Monaco Editor or highlight.js）
 *   - リアルタイム構文チェック
 *   - サンプルコードの読み込み（patterns.json or patterns/*.cs）
 *   - AI変換モード（Anthropic API連携）
 */

'use strict';

const Editor = (() => {

  const textarea     = document.getElementById('code-editor');
  const lineNumbers  = document.getElementById('line-numbers');
  const consoleBody  = document.getElementById('console-output');
  const sceneSelect  = document.getElementById('scene-select');
  const btnClear     = document.getElementById('btn-clear');
  const btnCopy      = document.getElementById('btn-copy');
  const btnConsClear = document.getElementById('btn-console-clear');

  // ── サンプルコードパターン（後で patterns.json 等に外出し予定）
  const SAMPLES = {
    rotate: `using UnityEngine;

public class RotateObject : MonoBehaviour
{
    public float speed = 90f;

    void Update()
    {
        // Y軸中心に毎秒 speed 度 回転する
        transform.Rotate(0, speed * Time.deltaTime, 0);
    }
}`,
    translate: `using UnityEngine;

public class MoveObject : MonoBehaviour
{
    public float speed = 2f;

    void Update()
    {
        // 右方向へ移動し、端まで来たら折り返す
        transform.Translate(Vector3.right * speed * Time.deltaTime);

        if (transform.position.x > 4f)
            transform.position = new Vector3(-4f, 0, 0);
    }
}`,
    scale: `using UnityEngine;

public class ScaleObject : MonoBehaviour
{
    void Update()
    {
        // sin波でスケールを変える（呼吸するような動き）
        float s = 1f + 0.4f * Mathf.Sin(Time.time * 2f);
        transform.localScale = new Vector3(s, s, s);
    }
}`,
    wave: `using UnityEngine;

public class WaveMotion : MonoBehaviour
{
    public float amplitude = 1.5f;
    public float frequency = 1.2f;

    private Vector3 origin;

    void Start()
    {
        origin = transform.position;
    }

    void Update()
    {
        float y = amplitude * Mathf.Sin(frequency * Time.time);
        transform.position = origin + new Vector3(0, y, 0);
    }
}`,
  };

  // ── 行番号の更新
  function updateLineNumbers() {
    if (!lineNumbers || !textarea) return;
    const lines = textarea.value.split('\n').length;
    const current = lineNumbers.children.length;

    // 追加
    for (let i = current; i < lines; i++) {
      const span = document.createElement('span');
      span.className = 'editor__line-num';
      span.textContent = i + 1;
      lineNumbers.appendChild(span);
    }
    // 削除
    while (lineNumbers.children.length > lines) {
      lineNumbers.removeChild(lineNumbers.lastChild);
    }
  }

  // ── スクロール同期
  function syncScroll() {
    if (lineNumbers && textarea) {
      lineNumbers.scrollTop = textarea.scrollTop;
    }
  }

  // ── コンソールへのログ出力
  function log(message, type = 'info') {
    if (!consoleBody) return;
    const line = document.createElement('p');
    line.className = `console-line console-line--${type}`;
    line.textContent = message;
    consoleBody.appendChild(line);
    consoleBody.scrollTop = consoleBody.scrollHeight;
  }

  function clearConsole() {
    if (consoleBody) consoleBody.innerHTML = '';
  }

  // ── コードの取得
  function getCode() {
    return textarea ? textarea.value : '';
  }

  // ── コードのセット
  function setCode(code) {
    if (!textarea) return;
    textarea.value = code;
    updateLineNumbers();
  }

  // ── Tab キー処理
  function handleTab(e) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const start = textarea.selectionStart;
    const end   = textarea.selectionEnd;
    textarea.value = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
    textarea.selectionStart = textarea.selectionEnd = start + 4;
    updateLineNumbers();
  }

  // ── 初期化
  function init() {
    if (!textarea) return;

    updateLineNumbers();

    textarea.addEventListener('input', updateLineNumbers);
    textarea.addEventListener('scroll', syncScroll);
    textarea.addEventListener('keydown', handleTab);

    // サンプル選択
    if (sceneSelect) {
      sceneSelect.addEventListener('change', () => {
        const key = sceneSelect.value;
        if (key && SAMPLES[key]) {
          setCode(SAMPLES[key]);
          log(`サンプル「${sceneSelect.options[sceneSelect.selectedIndex].text}」を読み込みました。`, 'info');
        }
      });
    }

    // クリアボタン
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        setCode('');
        log('エディタをクリアしました。', 'info');
      });
    }

    // コピーボタン
    if (btnCopy) {
      btnCopy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(getCode());
          log('コードをクリップボードにコピーしました。', 'success');
        } catch {
          log('コピーに失敗しました。', 'error');
        }
      });
    }

    // コンソールクリア
    if (btnConsClear) {
      btnConsClear.addEventListener('click', clearConsole);
    }
  }

  return { init, getCode, setCode, log, clearConsole };

})();

document.addEventListener('DOMContentLoaded', () => Editor.init());
