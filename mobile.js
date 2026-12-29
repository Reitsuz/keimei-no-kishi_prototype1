// mobile.js - スマホ／タッチ操作対応モジュール（バーチャルスティック・攻撃/回避/ガード/操作ボタン）
(function () {
  const Mobile = {
    enabled: false,
    _stick: { active: false, id: null, originX: 0, originY: 0, dx: 0, dy: 0 },

    isTouchDevice() {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
      );
    },

    init(input, onInteract) {
      if (!this.isTouchDevice()) return;
      this.enabled = true;
      if (document.getElementById('mobile-controls-root')) return;

      const root = document.createElement('div');
      root.id = 'mobile-controls-root';
      root.style.cssText = [
        'position:fixed;inset:0;pointer-events:none;z-index:85;user-select:none;-webkit-user-select:none;',
        'touch-action:none;'
      ].join('');

      // 左：移動スティック
      const stickBase = document.createElement('div');
      stickBase.style.cssText = [
        'position:fixed;left:24px;bottom:28px;width:128px;height:128px;border-radius:50%;',
        'background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.28);',
        'pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center;'
      ].join('');

      const stickKnob = document.createElement('div');
      stickKnob.style.cssText = [
        'width:52px;height:52px;border-radius:50%;',
        'background:rgba(240,232,210,0.55);border:1px solid rgba(255,255,255,0.7);',
        'transform:translate(0px,0px);transition:transform 0.04s linear;'
      ].join('');
      stickBase.appendChild(stickKnob);

      const resetStick = () => {
        this._stick.active = false;
        this._stick.id = null;
        this._stick.dx = 0;
        this._stick.dy = 0;
        stickKnob.style.transform = 'translate(0px,0px)';
        input.keys['KeyW'] = false;
        input.keys['KeyS'] = false;
        input.keys['KeyA'] = false;
        input.keys['KeyD'] = false;
      };

      stickBase.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        const rect = stickBase.getBoundingClientRect();
        this._stick.active = true;
        this._stick.id = t.identifier;
        this._stick.originX = rect.left + rect.width / 2;
        this._stick.originY = rect.top + rect.height / 2;
      }, { passive: false });

      stickBase.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!this._stick.active) return;
        for (const t of e.changedTouches) {
          if (t.identifier !== this._stick.id) continue;
          const maxR = 42;
          let dx = t.clientX - this._stick.originX;
          let dy = t.clientY - this._stick.originY;
          const len = Math.hypot(dx, dy);
          if (len > maxR) {
            dx = (dx / len) * maxR;
            dy = (dy / len) * maxR;
          }
          this._stick.dx = dx / maxR;
          this._stick.dy = dy / maxR;
          stickKnob.style.transform = `translate(${dx}px,${dy}px)`;

          const dead = 0.25;
          input.keys['KeyA'] = this._stick.dx < -dead;
          input.keys['KeyD'] = this._stick.dx > dead;
          input.keys['KeyW'] = this._stick.dy < -dead;
          input.keys['KeyS'] = this._stick.dy > dead;
        }
      }, { passive: false });

      stickBase.addEventListener('touchend', resetStick, { passive: false });
      stickBase.addEventListener('touchcancel', resetStick, { passive: false });

      // 右：アクションボタン群
      const makeBtn = (label, right, bottom, size, bg, onStart, onEnd) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        btn.style.cssText = [
          `position:fixed;right:${right}px;bottom:${bottom}px;width:${size}px;height:${size}px;`,
          'border-radius:50%;pointer-events:auto;touch-action:none;',
          `background:${bg};color:#fff;border:1px solid rgba(255,255,255,0.45);`,
          'font-family:sans-serif;font-weight:700;font-size:13px;letter-spacing:0.05em;'
        ].join('');

        btn.addEventListener('touchstart', (e) => {
          e.preventDefault();
          if (onStart) onStart();
        }, { passive: false });

        const endFn = (e) => {
          e.preventDefault();
          if (onEnd) onEnd();
        };
        btn.addEventListener('touchend', endFn, { passive: false });
        btn.addEventListener('touchcancel', endFn, { passive: false });
        return btn;
      };

      // 攻撃（ATK）
      const atkBtn = makeBtn(
        'ATK', 28, 34, 76, 'rgba(195,48,48,0.72)',
        () => { input.attackBuffer = 0.18; },
        null
      );

      // 回避（DODGE）
      const dodgeBtn = makeBtn(
        'DODGE', 118, 28, 62, 'rgba(65,120,190,0.72)',
        () => { input.dodgeBuffer = 0.18; },
        null
      );

      // ガード（GUARD）
      const guardBtn = makeBtn(
        'GUARD', 28, 124, 58, 'rgba(180,145,45,0.72)',
        () => { input.mouseButtons[2] = true; },
        () => { input.mouseButtons[2] = false; }
      );

      // 調べる／扉（E）
      const actBtn = makeBtn(
        'E', 106, 114, 50, 'rgba(55,145,130,0.72)',
        () => { if (typeof onInteract === 'function') onInteract(); },
        null
      );

      // 視点ドラッグ用エリア（中央〜上部）
      let lookId = null;
      let lastX = 0;
      let lastY = 0;
      const lookPad = document.createElement('div');
      lookPad.style.cssText = [
        'position:fixed;left:170px;right:185px;top:0;bottom:195px;',
        'pointer-events:auto;touch-action:none;'
      ].join('');

      lookPad.addEventListener('touchstart', (e) => {
        const t = e.changedTouches[0];
        lookId = t.identifier;
        lastX = t.clientX;
        lastY = t.clientY;
      }, { passive: false });

      lookPad.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier !== lookId) continue;
          const dx = t.clientX - lastX;
          const dy = t.clientY - lastY;
          lastX = t.clientX;
          lastY = t.clientY;
          input.yaw -= dx * 0.0065;
          input.pitch = Math.max(-0.35, Math.min(1.05, input.pitch + dy * 0.005));
        }
      }, { passive: false });

      const clearLook = () => { lookId = null; };
      lookPad.addEventListener('touchend', clearLook);
      lookPad.addEventListener('touchcancel', clearLook);

      root.append(lookPad, stickBase, atkBtn, dodgeBtn, guardBtn, actBtn);
      document.body.appendChild(root);
    }
  };

  window.Mobile = Mobile;
})();
