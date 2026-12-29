// anime.js - 演出モジュール（v2: 撃破後メッシュ破棄の遅延・CDN非依存フォールバック対応）
(function () {
  const Anime = {
    _overlay() {
      let el = document.getElementById('anime-cutin-layer');
      if (!el) {
        el = document.createElement('div');
        el.id = 'anime-cutin-layer';
        el.style.cssText = [
          'position:fixed;inset:0;pointer-events:none;z-index:90;',
          'display:flex;align-items:center;justify-content:center;flex-direction:column;',
          'opacity:0;transition:opacity 0.25s ease;background:rgba(0,0,0,0);'
        ].join('');
        document.body.appendChild(el);
      }
      return el;
    },

    _showBanner(title, subtitle, color, durationMs) {
      const el = this._overlay();
      el.style.background = 'radial-gradient(circle, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.12) 75%)';
      el.innerHTML =
        `<div style="font-family:serif;letter-spacing:0.28em;font-size:clamp(26px,5vw,56px);color:${color || '#f4efe6'};text-shadow:0 0 24px rgba(0,0,0,0.9);transform:translateY(10px);transition:transform 0.35s ease;">${title}</div>` +
        (subtitle
          ? `<div style="margin-top:10px;font-family:serif;letter-spacing:0.18em;font-size:clamp(13px,2vw,20px);color:#d8d0c0;opacity:0.92;">${subtitle}</div>`
          : '');
      el.style.opacity = '1';
      requestAnimationFrame(() => {
        const t = el.firstElementChild;
        if (t) t.style.transform = 'translateY(0)';
      });

      clearTimeout(this._timer);
      this._timer = setTimeout(() => {
        el.style.opacity = '0';
      }, durationMs || 1800);
    },

    playOpening(onDone) {
      this._showBanner('絶望の試練', '水精霊の祭壇より、六つの封印へ', '#9fd8ff', 2200);
      if (typeof onDone === 'function') setTimeout(onDone, 600);
    },

    playBossIntro(bossName, stageIndex, onDone) {
      const colors = ['#ffe066', '#9ff5d0', '#ffd875', '#ff7b47', '#9ae8ff', '#d67bff'];
      const col = colors[(stageIndex - 1) % colors.length] || '#ffffff';
      this._showBanner(bossName || 'BOSS', `STAGE ${stageIndex}`, col, 1900);
      if (typeof onDone === 'function') setTimeout(onDone, 400);
    },

    playBossDefeat(bossName, scene, bossMesh, onDone) {
      this._showBanner('ENEMY FELLED', bossName || '', '#f2d06b', 1900);
      if (scene && bossMesh) {
        setTimeout(() => {
          scene.remove(bossMesh);
          if (typeof onDone === 'function') onDone();
        }, 900);
      } else if (typeof onDone === 'function') {
        setTimeout(onDone, 900);
      }
    },

    playStage0Return(onDone) {
      this._showBanner('祭壇への帰還', '水精霊があなたの帰りを待っている', '#7fd4ff', 2200);
      if (typeof onDone === 'function') setTimeout(onDone, 600);
    },

    playEnding(type, onDone) {
      if (type === 'kill') {
        this._showBanner('ENDING A：深淵の簒奪', '水精霊を屠り、絶望の王座を継いだ', '#ff5c77', 4200);
      } else {
        this._showBanner('ENDING B：黎明の解放', '刃を収め、閉ざされた扉を押し開いた', '#8fe8ff', 4200);
      }
      if (typeof onDone === 'function') setTimeout(onDone, 1200);
    },

    pulseCamera(camera, intensity, duration) {
      if (!camera) return;
      const base = camera.position.clone();
      const start = performance.now();
      const step = (now) => {
        const t = (now - start) / (duration || 260);
        if (t >= 1) {
          camera.position.copy(base);
          return;
        }
        const mag = (intensity || 0.45) * (1 - t);
        camera.position.x = base.x + (Math.random() - 0.5) * mag;
        camera.position.y = base.y + (Math.random() - 0.5) * mag;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  };

  window.Anime = Anime;
})();
