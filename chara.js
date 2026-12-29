// chara.js - 主人公「啓門の兵（啓明の騎士）」の3Dモデル生成・盾の紋章・剣・ステータス
(function () {
  const Chara = {
    createPlayer(scene) {
      const root = new THREE.Group();

      // マテリアル定義（添付イラスト『啓門の兵.jpeg』準拠）
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d8b5, roughness: 0.65 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.75 });
      const tunicMat = new THREE.MeshStandardMaterial({ color: 0x1c28e8, roughness: 0.55 }); // 青いチュニック
      const mailMat = new THREE.MeshStandardMaterial({ color: 0x8a8d94, roughness: 0.45, metalness: 0.55 }); // 灰色の鎖帷子・レギンス
      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x6b4410, roughness: 0.65 }); // 茶色の肩当て・盾
      const beltMat = new THREE.MeshStandardMaterial({ color: 0x474a50, roughness: 0.5, metalness: 0.3 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xbec5cc, roughness: 0.25, metalness: 0.85 });
      const guardMat = new THREE.MeshStandardMaterial({ color: 0x5c1118, roughness: 0.4, metalness: 0.4 }); // 赤茶の鍔
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

      // ===== 体（青いチュニック） =====
      const torso = new THREE.Group();
      torso.position.y = 2.0;
      root.add(torso);

      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.45, 0.72), tunicMat);
      chest.position.y = 0.65;
      chest.castShadow = true;
      torso.add(chest);

      // チュニック裾（ロング丈）
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.15, 0.76), tunicMat);
      skirt.position.y = -0.45;
      skirt.castShadow = true;
      torso.add(skirt);

      // 灰色の襟（鎖帷子）
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.64, 0.36, 10), mailMat);
      collar.position.y = 1.42;
      collar.castShadow = true;
      torso.add(collar);

      // ベルト
      const belt = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.78), beltMat);
      belt.position.y = 0.08;
      torso.add(belt);

      // ===== 頭部（黒髪・落ち着いた表情） =====
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.88, 0);
      torso.add(headGroup);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 20), skinMat);
      head.scale.set(0.95, 1.05, 0.95);
      head.castShadow = true;
      headGroup.add(head);

      // 黒髪（ベース＋前髪・サイドの房）
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.51, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
      hairCap.position.y = 0.06;
      hairCap.castShadow = true;
      headGroup.add(hairCap);

      const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.14), hairMat);
      bangL.position.set(-0.28, -0.02, 0.38);
      bangL.rotation.z = 0.2;
      headGroup.add(bangL);

      const bangR = bangL.clone();
      bangR.position.x = 0.28;
      bangR.rotation.z = -0.2;
      headGroup.add(bangR);

      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.66, 0.32), hairMat);
      backHair.position.set(0, -0.05, -0.32);
      headGroup.add(backHair);

      // 目と口
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.05), eyeMat);
      eyeL.position.set(-0.16, 0.02, 0.44);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.16;
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.03), eyeMat);
      mouth.position.set(0, -0.18, 0.44);
      headGroup.add(eyeL, eyeR, mouth);

      // ===== 右腕 ＋ 剣（赤い鍔） =====
      const rightArm = new THREE.Group();
      rightArm.position.set(-0.82, 1.18, 0);
      torso.add(rightArm);

      const pauldronR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.62), leatherMat);
      pauldronR.position.set(-0.08, 0.16, 0);
      pauldronR.rotation.z = 0.22;
      pauldronR.castShadow = true;
      rightArm.add(pauldronR);

      const armMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.95, 10), mailMat);
      armMeshR.position.y = -0.45;
      armMeshR.castShadow = true;
      rightArm.add(armMeshR);

      const handR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), skinMat);
      handR.position.y = -0.96;
      rightArm.add(handR);

      // 剣グループ
      const sword = new THREE.Group();
      sword.position.set(0, -0.98, 0.18);
      sword.rotation.x = Math.PI * 0.48;
      rightArm.add(sword);

      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 8), leatherMat);
      hilt.position.y = -0.12;
      sword.add(hilt);

      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), beltMat);
      pommel.position.y = -0.46;
      sword.add(pommel);

      const crossGuard = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.18), guardMat);
      crossGuard.position.y = 0.22;
      sword.add(crossGuard);

      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.05), bladeMat);
      blade.position.y = 1.44;
      blade.castShadow = true;
      sword.add(blade);

      const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.45, 4), bladeMat);
      bladeTip.rotation.y = Math.PI * 0.25;
      bladeTip.position.y = 2.82;
      sword.add(bladeTip);

      // ===== 左腕 ＋ 盾（茶色・紫の異形と赤い目の紋章） =====
      const leftArm = new THREE.Group();
      leftArm.position.set(0.82, 1.18, 0);
      torso.add(leftArm);

      const pauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.62), leatherMat);
      pauldronL.position.set(0.08, 0.16, 0);
      pauldronL.rotation.z = -0.22;
      pauldronL.castShadow = true;
      leftArm.add(pauldronL);

      const armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.95, 10), mailMat);
      armMeshL.position.y = -0.45;
      armMeshL.castShadow = true;
      leftArm.add(armMeshL);

      const handL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), skinMat);
      handL.position.y = -0.96;
      leftArm.add(handL);

      // 盾（キャンバス描画テクスチャで紫の異形＋赤い目の紋章を再現）
      const shieldCanvas = document.createElement('canvas');
      shieldCanvas.width = 256;
      shieldCanvas.height = 256;
      const ctx = shieldCanvas.getContext('2d');
      ctx.fillStyle = '#6b4410';
      ctx.fillRect(0, 0, 256, 256);
      // 枠線
      ctx.strokeStyle = '#3b2408';
      ctx.lineWidth = 14;
      ctx.strokeRect(8, 8, 240, 240);
      // 紫の異形の紋章
      ctx.fillStyle = '#c43cd4';
      ctx.beginPath();
      ctx.moveTo(95, 70);
      ctx.lineTo(100, 42);
      ctx.lineTo(118, 72);
      ctx.lineTo(148, 72);
      ctx.lineTo(164, 42);
      ctx.lineTo(166, 78);
      ctx.lineTo(192, 106);
      ctx.lineTo(162, 128);
      ctx.lineTo(138, 196);
      ctx.lineTo(118, 196);
      ctx.lineTo(104, 134);
      ctx.lineTo(68, 118);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1a0a1f';
      ctx.lineWidth = 4;
      ctx.stroke();
      // 赤い目
      ctx.fillStyle = '#ff2222';
      ctx.beginPath();
      ctx.ellipse(132, 102, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      const shieldTex = new THREE.CanvasTexture(shieldCanvas);
      const shieldMat = new THREE.MeshStandardMaterial({ map: shieldTex, roughness: 0.65 });

      const shield = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.48, 0.14), shieldMat);
      shield.position.set(0.28, -0.52, 0.42);
      shield.rotation.y = 0.25;
      shield.castShadow = true;
      leftArm.add(shield);

      // ===== 両脚（灰色のレギンス） =====
      const legGeo = new THREE.CylinderGeometry(0.19, 0.16, 1.25, 10);
      const leftLeg = new THREE.Mesh(legGeo, mailMat);
      leftLeg.position.set(0.32, 0.68, 0);
      leftLeg.castShadow = true;
      root.add(leftLeg);

      const rightLeg = new THREE.Mesh(legGeo, mailMat);
      rightLeg.position.set(-0.32, 0.68, 0);
      rightLeg.castShadow = true;
      root.add(rightLeg);

      scene.add(root);

      // プレイヤーステータス・管理オブジェクト
      const player = {
        mesh: root,
        parts: { torso, headGroup, rightArm, leftArm, sword, shield, leftLeg, rightLeg },
        hp: 100,
        maxHp: 100,
        stamina: 100,
        maxStamina: 100,
        flasks: 5,
        maxFlasks: 5,
        speed: 13.5,
        state: 'idle', // idle, move, attack_light, attack_heavy, roll, guard, hurt
        stateTimer: 0,
        invincibleTimer: 0,
        hitDealt: false,
        rollDir: new THREE.Vector3(0, 0, -1),

        takeDamage(amount, game) {
          if (this.invincibleTimer > 0 || this.hp <= 0) return;
          if (this.state === 'guard') {
            amount *= 0.28;
            this.stamina = Math.max(0, this.stamina - 18);
          }
          this.hp = Math.max(0, this.hp - amount);
          this.invincibleTimer = 0.35;
          if (game && game.updatePlayerHUD) game.updatePlayerHUD();
          if (this.hp <= 0 && game && game.onPlayerDeath) {
            game.onPlayerDeath();
          }
        },

        reset() {
          this.hp = this.maxHp;
          this.stamina = this.maxStamina;
          this.flasks = this.maxFlasks;
          this.state = 'idle';
          this.stateTimer = 0;
          this.invincibleTimer = 0;
          this.hitDealt = false;
          this.mesh.position.set(0, 0, 28);
          this.mesh.rotation.set(0, 0, 0);
        }
      };

      return player;
    }
  };

  window.Chara = Chara;
})();
