// boss4.js - BOSS 4: 獄炎の鬼（モデル・AI・5種の攻撃）
(function () {
  const Boss4 = {
    create(scene) {
      const root = new THREE.Group();

      // マテリアル（灼熱の赤肌・黒鉄の角と金棒・溶岩の亀裂・単眼の炎）
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0x9e1c14,
        emissive: 0x3a0804,
        emissiveIntensity: 0.45,
        roughness: 0.55
      });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1c1a1e, roughness: 0.45, metalness: 0.78 });
      const magmaMat = new THREE.MeshBasicMaterial({ color: 0xff7b1c });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfff066 });
      const fireMat = new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.78, side: THREE.DoubleSide });

      // ===== 胴体（筋骨隆々の巨躯） =====
      const body = new THREE.Group();
      body.position.y = 3.6;
      root.add(body);

      const torso = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.3, 2.0), skinMat);
      torso.position.y = 0.7;
      torso.castShadow = true;
      body.add(torso);

      // 腹部の溶岩の亀裂ライン
      const crackGeo = new THREE.BoxGeometry(0.22, 2.6, 0.14);
      const crackC = new THREE.Mesh(crackGeo, magmaMat);
      crackC.position.set(0, 0.65, 1.02);
      const crackL = crackC.clone();
      crackL.position.x = -0.95;
      const crackR = crackC.clone();
      crackR.position.x = 0.95;
      body.add(crackC, crackL, crackR);

      // 腰布・鉄の鎖帯
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 1.8, 8), ironMat);
      waist.position.y = -1.6;
      waist.castShadow = true;
      body.add(waist);

      // 肩の鬼面スパイク
      const spikeGeo = new THREE.ConeGeometry(0.55, 1.6, 6);
      const spikeL = new THREE.Mesh(spikeGeo, ironMat);
      spikeL.position.set(2.05, 2.15, 0);
      spikeL.rotation.z = -0.55;
      const spikeR = spikeL.clone();
      spikeR.position.x = -2.05;
      spikeR.rotation.z = 0.55;
      body.add(spikeL, spikeR);

      // ===== 頭部（単眼・湾曲した鬼角） =====
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 3.05, 0.15);
      body.add(headGroup);

      const skull = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 16), skinMat);
      skull.castShadow = true;
      headGroup.add(skull);

      const monoEye = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), eyeMat);
      monoEye.position.set(0, 0.12, 1.02);
      headGroup.add(monoEye);

      const hornGeo = new THREE.ConeGeometry(0.34, 2.2, 7);
      const hornL = new THREE.Mesh(hornGeo, ironMat);
      hornL.position.set(0.75, 1.35, 0.25);
      hornL.rotation.z = -0.48;
      const hornR = hornL.clone();
      hornR.position.x = -0.75;
      hornR.rotation.z = 0.48;
      headGroup.add(hornL, hornR);

      // ===== 右腕 ＋ 鬼金棒 =====
      const rightArm = new THREE.Group();
      rightArm.position.set(-2.25, 1.7, 0);
      body.add(rightArm);

      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 0.95), skinMat);
      armR.position.y = -1.0;
      armR.castShadow = true;
      rightArm.add(armR);

      const kanabo = new THREE.Group();
      kanabo.position.set(0, -2.0, 0.5);
      kanabo.rotation.x = Math.PI * 0.48;
      rightArm.add(kanabo);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.62, 6.2, 8), ironMat);
      shaft.position.y = 2.8;
      shaft.castShadow = true;
      kanabo.add(shaft);

      for (let i = 0; i < 6; i++) {
        const knob = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.75, 5), magmaMat);
        knob.position.set(Math.cos(i * 1.4) * 0.58, 1.4 + i * 0.75, Math.sin(i * 1.4) * 0.58);
        knob.rotation.z = Math.cos(i * 1.4) * 1.2;
        kanabo.add(knob);
      }

      // ===== 左腕（炎の拳） =====
      const leftArm = new THREE.Group();
      leftArm.position.set(2.25, 1.7, 0);
      body.add(leftArm);

      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 0.95), skinMat);
      armL.position.y = -1.0;
      leftArm.add(armL);

      const fistFire = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 12), fireMat);
      fistFire.position.y = -2.2;
      leftArm.add(fistFire);

      // 炎のオーラライト
      const auraLight = new THREE.PointLight(0xff5a14, 2.4, 30);
      auraLight.position.set(0, 3.2, 0);
      body.add(auraLight);

      root.position.set(0, 0, -24);
      scene.add(root);

      const effects = [];

      const spawnMagmaPool = (x, z, damage) => {
        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(4.8, 20),
          new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(x, 0.14, z);
        scene.add(pool);
        effects.push({ type: 'pool', mesh: pool, x, z, timer: 2.8, tick: 0, damage });
      };

      const spawnFireball = (origin, dir, speed, damage) => {
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(1.35, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xff7711 })
        );
        ball.position.set(origin.x, 3.4, origin.z);
        scene.add(ball);
        effects.push({
          type: 'ball',
          mesh: ball,
          dir: dir.clone().normalize(),
          speed,
          timer: 2.5,
          damage,
          hit: false
        });
      };

      const boss = {
        name: '獄炎の鬼',
        mesh: root,
        hp: 620,
        maxHp: 620,
        hitRadius: 6.2,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 1.4,
        time: 0,
        attackPhase: 0,
        chargeDir: new THREE.Vector3(0, 0, 1),

        takeDamage(amount, game) {
          if (this.hp <= 0) return;
          this.hp = Math.max(0, this.hp - amount);
          body.scale.set(1.05, 0.95, 1.05);
          setTimeout(() => body.scale.set(1, 1, 1), 90);
          if (this.hp <= 0) {
            this.state = 'dead';
            scene.remove(this.mesh);
            effects.forEach((e) => scene.remove(e.mesh));
            effects.length = 0;
            if (game && game.onBossDefeated) game.onBossDefeated();
          }
        },

        update(dt, player, game) {
          if (this.hp <= 0 || !player) return;
          this.time += dt;
          const pPos = player.mesh.position;
          const dist = this.mesh.position.distanceTo(pPos);

          fistFire.rotation.y += dt * 5.0;
          fistFire.scale.setScalar(0.95 + Math.sin(this.time * 10) * 0.12);

          // エフェクト更新
          for (let i = effects.length - 1; i >= 0; i--) {
            const e = effects[i];
            e.timer -= dt;
            if (e.type === 'pool') {
              e.tick -= dt;
              e.mesh.material.opacity = Math.min(0.75, Math.max(0, e.timer / 2.8) * 0.85);
              if (e.tick <= 0 && Math.hypot(pPos.x - e.x, pPos.z - e.z) < 5.0) {
                e.tick = 0.55;
                player.takeDamage(e.damage, game);
              }
            } else if (e.type === 'ball') {
              e.mesh.position.x += e.dir.x * e.speed * dt;
              e.mesh.position.z += e.dir.z * e.speed * dt;
              if (!e.hit && e.mesh.position.distanceTo(new THREE.Vector3(pPos.x, 3.4, pPos.z)) < 3.6) {
                e.hit = true;
                player.takeDamage(e.damage, game);
              }
            }
            if (e.timer <= 0) {
              scene.remove(e.mesh);
              effects.splice(i, 1);
            }
          }

          if (this.state === 'chase') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            this.attackCooldown -= dt;

            const dir = new THREE.Vector3().subVectors(pPos, this.mesh.position).setY(0).normalize();
            if (dist > 11) {
              this.mesh.position.addScaledVector(dir, 8.0 * dt);
              body.position.y = 3.6 + Math.abs(Math.sin(this.time * 6.0)) * 0.3;
            }

            if (this.attackCooldown <= 0) {
              const pick = Math.floor(Math.random() * 5) + 1;
              this.state = `attack_${pick}`;
              this.attackPhase = 0;
              this.chargeDir.copy(dir);
              if (pick === 1) this.stateTimer = 1.5; // 鬼金棒・大地粉砕
              if (pick === 2) this.stateTimer = 1.4; // 業火の弾幕
              if (pick === 3) this.stateTimer = 1.4; // 溶岩溜まり展開
              if (pick === 4) this.stateTimer = 1.3; // 灼熱の突進
              if (pick === 5) this.stateTimer = 1.5; // 獄炎の咆哮
            }
            return;
          }

          this.stateTimer -= dt;

          // 1. 鬼金棒・大地粉砕
          if (this.state === 'attack_1') {
            const prog = 1 - Math.max(0, this.stateTimer / 1.5);
            rightArm.rotation.x = prog < 0.5 ? -prog * 4.5 : -2.25 + (prog - 0.5) * 6.8;
            if (this.attackPhase === 0 && prog > 0.58) {
              this.attackPhase = 1;
              spawnMagmaPool(this.mesh.position.x + Math.sin(this.mesh.rotation.y) * 7, this.mesh.position.z + Math.cos(this.mesh.rotation.y) * 7, 11);
              if (dist < 11.5) player.takeDamage(30, game);
            }
          }

          // 2. 業火の弾幕
          if (this.state === 'attack_2') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            if (this.attackPhase === 0 && this.stateTimer < 0.9) {
              this.attackPhase = 1;
              const base = Math.atan2(pPos.x - this.mesh.position.x, pPos.z - this.mesh.position.z);
              for (let k = -2; k <= 2; k++) {
                const a = base + k * 0.25;
                spawnFireball(this.mesh.position, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), 22, 20);
              }
            }
          }

          // 3. 溶岩溜まり展開
          if (this.state === 'attack_3') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              spawnMagmaPool(pPos.x, pPos.z, 12);
              for (let k = 0; k < 3; k++) {
                const a = (k / 3) * Math.PI * 2 + this.time;
                spawnMagmaPool(pPos.x + Math.cos(a) * 10, pPos.z + Math.sin(a) * 10, 10);
              }
            }
          }

          // 4. 灼熱の突進
          if (this.state === 'attack_4') {
            this.mesh.position.addScaledVector(this.chargeDir, 30 * dt);
            if (this.attackPhase === 0 && dist < 7.5) {
              this.attackPhase = 1;
              player.takeDamage(28, game);
            }
          }

          // 5. 獄炎の咆哮
          if (this.state === 'attack_5') {
            if (this.attackPhase === 0 && this.stateTimer < 0.85) {
              this.attackPhase = 1;
              if (dist < 15.0) player.takeDamage(26, game);
              for (let k = 0; k < 6; k++) {
                const a = (k / 6) * Math.PI * 2;
                spawnFireball(this.mesh.position, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), 19, 18);
              }
            }
          }

          if (this.stateTimer <= 0) {
            this.state = 'chase';
            this.attackCooldown = 1.0 + Math.random() * 1.0;
            rightArm.rotation.set(0, 0, 0);
          }

          if (window.Move) window.Move.clampToArena(this.mesh.position);
        }
      };

      return boss;
    }
  };

  window.Boss4 = Boss4;
})();
