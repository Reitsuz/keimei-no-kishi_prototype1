// boss3.js - BOSS 3: 正義の王（モデル・AI・5種の攻撃）
(function () {
  const Boss3 = {
    create(scene) {
      const root = new THREE.Group();

      // マテリアル（白亜の玉座の王・金色の冠と鎧・紅のケープ・聖剣と天秤）
      const whiteArmor = new THREE.MeshStandardMaterial({ color: 0xf0ece3, roughness: 0.3, metalness: 0.35 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9ad43, roughness: 0.25, metalness: 0.85 });
      const capeMat = new THREE.MeshStandardMaterial({ color: 0x8f1620, roughness: 0.72, side: THREE.DoubleSide });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0x554008, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.9 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });

      // ===== 胴体（重装鎧・紅のマント） =====
      const body = new THREE.Group();
      body.position.y = 3.1;
      root.add(body);

      const chest = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.7, 1.35), whiteArmor);
      chest.position.y = 0.75;
      chest.castShadow = true;
      body.add(chest);

      const breastplate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 0.25), goldMat);
      breastplate.position.set(0, 1.0, 0.68);
      body.add(breastplate);

      const tassets = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.0, 2.2, 8), whiteArmor);
      tassets.position.y = -1.5;
      tassets.castShadow = true;
      body.add(tassets);

      // 紅のマント
      const cape = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.6, 4, 4), capeMat);
      cape.position.set(0, -0.6, -0.82);
      cape.rotation.x = 0.16;
      cape.castShadow = true;
      body.add(cape);

      // 肩甲
      const pGeo = new THREE.BoxGeometry(1.3, 1.15, 1.45);
      const pL = new THREE.Mesh(pGeo, goldMat);
      pL.position.set(1.65, 1.75, 0);
      pL.castShadow = true;
      const pR = pL.clone();
      pR.position.x = -1.65;
      body.add(pL, pR);

      // ===== 頭部（兜・王冠） =====
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.65, 0);
      body.add(headGroup);

      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.88, 1.35, 12), whiteArmor);
      helm.castShadow = true;
      headGroup.add(helm);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.9, 0.2), goldMat);
      visor.position.set(0, 0.0, 0.82);
      headGroup.add(visor);

      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), eyeMat);
      eyeL.position.set(0.32, 0.18, 0.78);
      const eyeR = eyeL.clone();
      eyeR.position.x = -0.32;
      headGroup.add(eyeL, eyeR);

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.82, 0.75, 8), goldMat);
      crown.position.y = 0.95;
      headGroup.add(crown);

      // ===== 右腕 ＋ 聖剣 =====
      const rightArm = new THREE.Group();
      rightArm.position.set(-1.7, 1.5, 0);
      body.add(rightArm);

      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.9, 0.62), whiteArmor);
      armR.position.y = -0.85;
      rightArm.add(armR);

      const sword = new THREE.Group();
      sword.position.set(0, -1.75, 0.35);
      sword.rotation.x = Math.PI * 0.45;
      rightArm.add(sword);

      const guard = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 0.28), goldMat);
      guard.position.y = 0.25;
      sword.add(guard);

      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.8, 0.08), bladeMat);
      blade.position.y = 3.25;
      blade.castShadow = true;
      sword.add(blade);

      // ===== 左腕 ＋ 正義の天秤 =====
      const leftArm = new THREE.Group();
      leftArm.position.set(1.7, 1.5, 0);
      body.add(leftArm);

      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.9, 0.62), whiteArmor);
      armL.position.y = -0.85;
      leftArm.add(armL);

      const scaleGroup = new THREE.Group();
      scaleGroup.position.set(0.35, -1.85, 0.55);
      leftArm.add(scaleGroup);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 8), goldMat);
      bar.rotation.z = Math.PI / 2;
      scaleGroup.add(bar);

      const panGeo = new THREE.CylinderGeometry(0.62, 0.22, 0.28, 12);
      const panL = new THREE.Mesh(panGeo, goldMat);
      panL.position.set(-1.35, -0.75, 0);
      const panR = panL.clone();
      panR.position.x = 1.35;
      scaleGroup.add(panL, panR);

      // 背後の後光リング
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(2.6, 0.14, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xffe07d })
      );
      halo.position.set(0, 1.4, -1.1);
      body.add(halo);

      const auraLight = new THREE.PointLight(0xffe484, 2.0, 28);
      auraLight.position.set(0, 3.0, 0);
      body.add(auraLight);

      root.position.set(0, 0, -24);
      scene.add(root);

      const effects = [];

      const spawnJudgmentPillar = (x, z, damage) => {
        const warn = new THREE.Mesh(
          new THREE.RingGeometry(0.5, 4.6, 24),
          new THREE.MeshBasicMaterial({ color: 0xffd040, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
        );
        warn.rotation.x = -Math.PI / 2;
        warn.position.set(x, 0.12, z);
        scene.add(warn);

        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(2.4, 3.2, 55, 12),
          new THREE.MeshBasicMaterial({ color: 0xfff6c2, transparent: true, opacity: 0 })
        );
        beam.position.set(x, 27.5, z);
        scene.add(beam);

        effects.push({ type: 'pillar', warn, beam, x, z, timer: 1.25, struck: false, damage });
      };

      const spawnLightSpear = (origin, dir, speed, damage) => {
        const spear = new THREE.Mesh(
          new THREE.ConeGeometry(0.45, 4.8, 6),
          new THREE.MeshBasicMaterial({ color: 0xffe885 })
        );
        spear.position.set(origin.x, 3.0, origin.z);
        spear.rotation.x = Math.PI / 2;
        const holder = new THREE.Group();
        holder.position.copy(spear.position);
        spear.position.set(0, 0, 0);
        holder.add(spear);
        holder.rotation.y = Math.atan2(dir.x, dir.z);
        scene.add(holder);

        effects.push({
          type: 'spear',
          mesh: holder,
          dir: dir.clone().normalize(),
          speed,
          timer: 2.4,
          damage,
          hit: false
        });
      };

      const boss = {
        name: '正義の王',
        mesh: root,
        hp: 500,
        maxHp: 500,
        hitRadius: 5.5,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 1.4,
        time: 0,
        attackPhase: 0,
        marchDir: new THREE.Vector3(0, 0, 1),

        takeDamage(amount, game) {
          if (this.hp <= 0) return;
          this.hp = Math.max(0, this.hp - amount);
          body.scale.set(1.05, 0.95, 1.05);
          setTimeout(() => body.scale.set(1, 1, 1), 90);
          if (this.hp <= 0) {
            this.state = 'dead';
            scene.remove(this.mesh);
            effects.forEach((e) => {
              if (e.warn) scene.remove(e.warn);
              if (e.beam) scene.remove(e.beam);
              if (e.mesh) scene.remove(e.mesh);
            });
            effects.length = 0;
            if (game && game.onBossDefeated) game.onBossDefeated();
          }
        },

        update(dt, player, game) {
          if (this.hp <= 0 || !player) return;
          this.time += dt;
          const pPos = player.mesh.position;
          const dist = this.mesh.position.distanceTo(pPos);

          // 天秤のゆらぎ・後光回転
          scaleGroup.rotation.z = Math.sin(this.time * 2.5) * 0.22;
          halo.rotation.z += dt * 0.6;

          // エフェクト更新
          for (let i = effects.length - 1; i >= 0; i--) {
            const e = effects[i];
            e.timer -= dt;
            if (e.type === 'pillar') {
              if (e.timer <= 0.35 && !e.struck) {
                e.struck = true;
                e.beam.material.opacity = 0.92;
                if (Math.hypot(pPos.x - e.x, pPos.z - e.z) < 4.8) {
                  player.takeDamage(e.damage, game);
                }
              }
              if (e.struck) e.beam.material.opacity = Math.max(0, e.timer / 0.35) * 0.92;
              if (e.timer <= 0) {
                scene.remove(e.warn);
                scene.remove(e.beam);
                effects.splice(i, 1);
              }
            } else if (e.type === 'spear') {
              e.mesh.position.x += e.dir.x * e.speed * dt;
              e.mesh.position.z += e.dir.z * e.speed * dt;
              if (!e.hit && e.mesh.position.distanceTo(new THREE.Vector3(pPos.x, 3.0, pPos.z)) < 3.4) {
                e.hit = true;
                player.takeDamage(e.damage, game);
              }
              if (e.timer <= 0) {
                scene.remove(e.mesh);
                effects.splice(i, 1);
              }
            }
          }

          if (this.state === 'chase') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            this.attackCooldown -= dt;

            const dir = new THREE.Vector3().subVectors(pPos, this.mesh.position).setY(0).normalize();
            if (dist > 11) {
              this.mesh.position.addScaledVector(dir, 7.2 * dt);
              body.position.y = 3.1 + Math.abs(Math.sin(this.time * 5.5)) * 0.25;
            }

            if (this.attackCooldown <= 0) {
              const pick = Math.floor(Math.random() * 5) + 1;
              this.state = `attack_${pick}`;
              this.attackPhase = 0;
              this.marchDir.copy(dir);
              if (pick === 1) this.stateTimer = 1.4; // 聖剣の断罪斬り
              if (pick === 2) this.stateTimer = 1.5; // 天秤の裁き（光柱5連）
              if (pick === 3) this.stateTimer = 1.3; // 光槍の扇状斉射
              if (pick === 4) this.stateTimer = 1.4; // 威圧の重装進軍
              if (pick === 5) this.stateTimer = 1.3; // 黄金の衝撃波
            }
            return;
          }

          this.stateTimer -= dt;

          // 1. 聖剣の断罪斬り
          if (this.state === 'attack_1') {
            const prog = 1 - Math.max(0, this.stateTimer / 1.4);
            rightArm.rotation.x = prog < 0.5 ? -prog * 4.2 : -2.1 + (prog - 0.5) * 6.5;
            if (this.attackPhase === 0 && prog > 0.55) {
              this.attackPhase = 1;
              if (dist < 10.5) player.takeDamage(28, game);
            }
          }

          // 2. 天秤の裁き（光柱5連）
          if (this.state === 'attack_2') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              spawnJudgmentPillar(pPos.x, pPos.z, 24);
              for (let k = 0; k < 4; k++) {
                const a = (k / 4) * Math.PI * 2;
                spawnJudgmentPillar(pPos.x + Math.cos(a) * 11, pPos.z + Math.sin(a) * 11, 20);
              }
            }
          }

          // 3. 光槍の扇状斉射
          if (this.state === 'attack_3') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            if (this.attackPhase === 0 && this.stateTimer < 0.9) {
              this.attackPhase = 1;
              const baseAngle = Math.atan2(pPos.x - this.mesh.position.x, pPos.z - this.mesh.position.z);
              for (let k = -2; k <= 2; k++) {
                const ang = baseAngle + k * 0.22;
                spawnLightSpear(this.mesh.position, new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang)), 25, 18);
              }
            }
          }

          // 4. 威圧の重装進軍
          if (this.state === 'attack_4') {
            this.mesh.position.addScaledVector(this.marchDir, 22 * dt);
            if (this.attackPhase === 0 && dist < 6.8) {
              this.attackPhase = 1;
              player.takeDamage(26, game);
            }
          }

          // 5. 黄金の衝撃波
          if (this.state === 'attack_5') {
            if (this.attackPhase === 0 && this.stateTimer < 0.8) {
              this.attackPhase = 1;
              if (dist < 13.5) player.takeDamage(22, game);
            }
          }

          if (this.stateTimer <= 0) {
            this.state = 'chase';
            this.attackCooldown = 1.1 + Math.random() * 1.0;
            rightArm.rotation.set(0, 0, 0);
          }

          if (window.Move) window.Move.clampToArena(this.mesh.position);
        }
      };

      return boss;
    }
  };

  window.Boss3 = Boss3;
})();
