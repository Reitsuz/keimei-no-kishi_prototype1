// camera.js - カメラ操作モジュール（PCマウスドラッグ＆スマホタッチドラッグ対応）
(function () {
  const CameraCtrl = {
    yaw: 0,
    pitch: 0.42,
    distance: 17.5,
    minPitch: 0.12,
    maxPitch: 1.15,
    mouseSensitivity: 0.006,
    touchSensitivity: 0.0075,
    _draggingMouse: false,
    _lastMouseX: 0,
    _lastMouseY: 0,
    _touchId: null,
    _lastTouchX: 0,
    _lastTouchY: 0,

    init(game) {
      this._game = game;
      this.bindMouse();
      this.bindTouch();
    },

    bindMouse() {
      window.addEventListener('mousedown', (e) => {
        if (e.button === 1 || (e.button === 0 && e.altKey)) {
          this._draggingMouse = true;
          this._lastMouseX = e.clientX;
          this._lastMouseY = e.clientY;
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (!this._draggingMouse) return;
        const dx = e.clientX - this._lastMouseX;
        const dy = e.clientY - this._lastMouseY;
        this._lastMouseX = e.clientX;
        this._lastMouseY = e.clientY;
        this.yaw -= dx * this.mouseSensitivity;
        this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch + dy * this.mouseSensitivity));
      });

      const stopMouse = () => {
        this._draggingMouse = false;
      };
      window.addEventListener('mouseup', stopMouse);
      window.addEventListener('mouseleave', stopMouse);

      window.addEventListener('wheel', (e) => {
        this.distance = Math.max(8, Math.min(34, this.distance + e.deltaY * 0.012));
      }, { passive: true });
    },

    bindTouch() {
      window.addEventListener('touchstart', (e) => {
        if (this._touchId !== null) return;
        for (const t of e.changedTouches) {
          const target = t.target;
          if (target && target.closest && (
            target.closest('#mobile-stick-zone') ||
            target.closest('.mobile-btn') ||
            target.closest('#m-btn-ui-toggle') ||
            target.closest('#title-screen') ||
            target.closest('#controls-modal')
          )) {
            continue;
          }
          this._touchId = t.identifier;
          this._lastTouchX = t.clientX;
          this._lastTouchY = t.clientY;
          break;
        }
      }, { passive: true });

      window.addEventListener('touchmove', (e) => {
        if (this._touchId === null) return;
        for (const t of e.changedTouches) {
          if (t.identifier !== this._touchId) continue;
          const dx = t.clientX - this._lastTouchX;
          const dy = t.clientY - this._lastTouchY;
          this._lastTouchX = t.clientX;
          this._lastTouchY = t.clientY;
          this.yaw -= dx * this.touchSensitivity;
          this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch + dy * this.touchSensitivity));
        }
      }, { passive: true });

      const clearTouch = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === this._touchId) {
            this._touchId = null;
          }
        }
      };
      window.addEventListener('touchend', clearTouch, { passive: true });
      window.addEventListener('touchcancel', clearTouch, { passive: true });
    },

    update(game, dt) {
      if (!game || !game.camera) return;

      if (game.state === 'TITLE') {
        game.titleAngle += dt * 0.14;
        game.camera.position.set(Math.sin(game.titleAngle) * 32, 14, Math.cos(game.titleAngle) * 32);
        game.camera.lookAt(0, 3, 0);
        return;
      }

      if (game.state === 'PLAYING' && game.player) {
        const p = game.player.mesh.position;
        const horiz = Math.cos(this.pitch) * this.distance;
        const camX = p.x + Math.sin(this.yaw) * horiz;
        const camY = p.y + 2.2 + Math.sin(this.pitch) * this.distance;
        const camZ = p.z + Math.cos(this.yaw) * horiz;
        const targetCam = new THREE.Vector3(camX, camY, camZ);
        game.camera.position.lerp(targetCam, 0.12);
        game.camera.lookAt(p.x, p.y + 2.2, p.z);
      }
    }
  };

  window.CameraCtrl = CameraCtrl;
})();
