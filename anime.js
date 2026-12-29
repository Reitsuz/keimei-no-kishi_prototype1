// anime.js - オープニング・各ボス戦前後のムービー・長編エンディング（2分岐・タイトル復帰）
(function () {
  const Anime = {
    activeTimer: null,
    activeRaf: null,
    skipped: false,
    onCompleteCallback: null,
    gameRef: null,

    skip() {
      if (this.skipped) return;
      this.skipped = true;
      if (this.activeTimer) {
        clearTimeout(this.activeTimer);
        this.activeTimer = null;
      }
      if (this.activeRaf) {
        cancelAnimationFrame(this.activeRaf);
        this.activeRaf = null;
      }
      if (this.gameRef) {
        this.gameRef.hideDialogue();
      }
      const cb = this.onCompleteCallback;
      this.onCompleteCallback = null;
      if (cb) cb();
    },

    // カメラ補間ヘルパー
    lerpCamera(camera, fromPos, toPos, fromLook, toLook, durationMs, onDone) {
      const start = performance.now();
      const step = (now) => {
        if (this.skipped) return;
        const t = Math.min(1, (now - start) / durationMs);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        camera.position.set(
          fromPos.x + (toPos.x - fromPos.x) * ease,
          fromPos.y + (toPos.y - fromPos.y) * ease,
          fromPos.z + (toPos.z - fromPos.z) * ease
        );
        const lx = fromLook.x + (toLook.x - fromLook.x) * ease;
        const ly = fromLook.y + (toLook.y - fromLook.y) * ease;
        const lz = fromLook.z + (toLook.z - fromLook.z) * ease;
        camera.lookAt(lx, ly, lz);

        if (t < 1) {
          this.activeRaf = requestAnimationFrame(step);
        } else if (onDone) {
          onDone();
        }
      };
      this.activeRaf = requestAnimationFrame(step);
    },

    // オープニングムービー（水泡の精がストーリーを語る）
    playOpening(game, onComplete) {
      this.skipped = false;
      this.gameRef = game;
      this.onCompleteCallback = onComplete;

      const lines = [
        { speaker: '水泡の精', text: '……目覚めたか、啓門の兵よ。', ms: 3200 },
        { speaker: '水泡の精', text: '今、この世界は「絶望の神」によって光と希望を奪われつつある。', ms: 3800 },
        { speaker: '水泡の精', text: '六つの領域に封じられし強敵たちを討ち、奥に現れる「扉」を抜けて進むのだ。', ms: 4200 },
        { speaker: '水泡の精', text: '雷鳴の獣、疾風の侍、正義の王、獄炎の鬼、氷獄の竜……そして絶望の神。', ms: 4500 },
        { speaker: '水泡の精', text: 'すべてを討ち果たした時、再びこの祭壇へ戻るがよい。さあ、試練を始めよう。', ms: 4200 }
      ];

      this.lerpCamera(
        game.camera,
        { x: 18, y: 14, z: 34 },
        { x: 0, y: 6.5, z: 12 },
        { x: 0, y: 3.0, z: -6 },
        { x: 0, y: 4.0, z: -6 },
        18000
      );

      let idx = 0;
      const showNext = () => {
        if (this.skipped) return;
        if (idx >= lines.length) {
          game.hideDialogue();
          if (this.onCompleteCallback) {
            const cb = this.onCompleteCallback;
            this.onCompleteCallback = null;
            cb();
          }
          return;
        }
        const l = lines[idx++];
        game.showDialogue(l.speaker, l.text);
        this.activeTimer = setTimeout(showNext, l.ms);
      };
      showNext();
    },

    // ボス戦前ムービー（各ボス登場演出）
    playBossIntro(game, bossIndex, bossName, onComplete) {
      this.skipped = false;
      this.gameRef = game;
      this.onCompleteCallback = onComplete;

      const intros = {
        1: '暗雲を裂き、雷を喰らいし番獣が咆哮する。',
        2: '竹林の風を切り裂き、孤高の侍が刃を抜いた。',
        3: '白亜の宮殿に響く足音。狂気の王が裁きを下す。',
        4: '灼熱の底から這い上がり、獄炎の鬼が単眼を光らせる。',
        5: '凍てつく吹雪の奥、古の氷竜が翼を広げた。',
        6: '虚無の神殿にて、すべての終焉「絶望の神」が降臨する。'
      };

      const target = game.currentBoss && game.currentBoss.mesh
        ? game.currentBoss.mesh.position
        : new THREE.Vector3(0, 4, -18);

      game.showDialogue(bossName, intros[bossIndex] || '強大な気配が立ち込める……');

      this.lerpCamera(
        game.camera,
        { x: target.x + 14, y: target.y + 12, z: target.z + 24 },
        { x: target.x, y: target.y + 5.5, z: target.z + 14 },
        { x: target.x, y: target.y + 2.5, z: target.z },
        { x: target.x, y: target.y + 4.5, z: target.z },
        3800,
        () => {
          this.activeTimer = setTimeout(() => {
            game.hideDialogue();
            const cb = this.onCompleteCallback;
            this.onCompleteCallback = null;
            if (cb) cb();
          }, 900);
        }
      );
    },

    // ボス撃破後ムービー（出現した光の扉へフォーカス）
    playBossOutro(game, bossName, onComplete) {
      this.skipped = false;
      this.gameRef = game;
      this.onCompleteCallback = onComplete;

      const doorPos = game.doorMesh ? game.doorMesh.position : new THREE.Vector3(0, 6, -48);
      game.showDialogue('試練の声', `${bossName}は霧散した。奥に「光の扉」が開かれる……。`);

      this.lerpCamera(
        game.camera,
        { x: game.camera.position.x, y: game.camera.position.y, z: game.camera.position.z },
        { x: doorPos.x, y: doorPos.y + 9, z: doorPos.z + 26 },
        { x: 0, y: 4, z: 0 },
        { x: doorPos.x, y: doorPos.y + 5.5, z: doorPos.z },
        3200,
        () => {
          this.activeTimer = setTimeout(() => {
            game.hideDialogue();
            const cb = this.onCompleteCallback;
            this.onCompleteCallback = null;
            if (cb) cb();
          }, 1000);
        }
      );
    },

    // 長編エンディング（2分岐：KILL / MERCY → タイトルへ復帰）
    playEnding(game, type, onComplete) {
      this.skipped = false;
      this.gameRef = game;
      this.onCompleteCallback = onComplete;

      const isKill = type === 'KILL';
      const title = isKill ? '孤高の啓明' : '調和の終焉';
      const script = isKill
        ? [
            { speaker: '水泡の精', text: '……まさか、私に剣を向けるとはな。', ms: 3400 },
            { speaker: '水泡の精', text: 'だが、それでよい。神も精霊も、もうこの世界には不要なのかもしれぬ……。', ms: 4200 },
            { speaker: '啓明の騎士', text: '導きを断ち切った剣に、迷いはなかった。', ms: 3800 },
            { speaker: '物語の結末', text: '青い泡は静かに弾けて消え、空は自らの力で夜明けを迎えた。', ms: 4600 },
            { speaker: '物語の結末', text: '誰の試練でもない、人間だけの新しい時代が始まる――。', ms: 4600 }
          ]
        : [
            { speaker: '水泡の精', text: '……私を斬らず、扉を選ぶか。', ms: 3400 },
            { speaker: '水泡の精', text: 'お前の優しさと強さこそ、この世界を救う真の光だったのだな。', ms: 4200 },
            { speaker: '水泡の精', text: 'ありがとう、啓門の兵……いや、啓明の騎士よ。', ms: 3800 },
            { speaker: '物語の結末', text: '無数の青い泡が空へ昇り、傷ついた世界を優しく包み込んでいく。', ms: 4600 },
            { speaker: '物語の結末', text: '静かな朝日が扉の向こうに差し込み、長い試練は幕を閉じた――。', ms: 4600 }
          ];

      // ゆっくり上昇しながら遠ざかる長編カメラワーク
      this.lerpCamera(
        game.camera,
        { x: 0, y: 5.5, z: 16 },
        { x: isKill ? -22 : 22, y: 24, z: 46 },
        { x: 0, y: 3.5, z: -6 },
        { x: 0, y: 5.0, z: -24 },
        21000
      );

      let idx = 0;
      const playStep = () => {
        if (this.skipped) return;
        if (idx >= script.length) {
          game.hideDialogue();
          game.showBanner('victory', title, 'THE END', 4500);
          this.activeTimer = setTimeout(() => {
            const cb = this.onCompleteCallback;
            this.onCompleteCallback = null;
            if (cb) cb();
          }, 4800);
          return;
        }
        const s = script[idx++];
        game.showDialogue(s.speaker, s.text);
        this.activeTimer = setTimeout(playStep, s.ms);
      };
      playStep();
    }
  };

  window.Anime = Anime;
})();
