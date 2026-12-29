// boss2.js - BOSS 2: 疾風の侍（モデル・AI・5種の攻撃）
(function () {
  const Boss2 = {
    create(scene) {
      const root = new THREE.Group();

      // マテリアル（濃紺・灰・朱の和風甲冑、笠、鋭い日本刀）
      const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e2633, roughness: 0.45, metalness: 0.65 });
      const robeMat = new THREE.MeshStandardMaterial({ color: 0x26382f, roughness: 0.8 });
      const redAccent = new THREE.MeshStandardMaterial({ color: 0x9e2424, roughness: 0.5 });
      const strawMat = new THREE.MeshStandardMaterial({ color: 0xbfa065, roughness: 0.85 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6cbb0, roughness: 0.7 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2ebf0, roughness: 0.15, metalness: 0.95 });
      const windMat = new THREE.MeshBasicMaterial({ color: 0x7fffa8, transparent: true, opacity: 0.75, side: THREE.DoubleSide });

      // ===== 胴体（袴・胴丸） =====
      const body = new THREE.Group();
      body.position.y = 2.6;
      root.add(body);

      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.2, 1.05), armorMat);
      chest.position.y = 0.6;
      chest.castShadow = true;
      body.add(chest);

      // 赤い帯・結び紐
      const sash = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.32, 1.12), redAccent);
      sash.position.y = -0.35;
      body.add(sash);

      // 袴（裾）
      const hakama = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.65, 2.2, 8), robeMat);
      hakama.position.y = -1.45;
      hakama.castShadow = true;
      body.add(hakama);

      // 肩当て（袖）
      const shoulderGeo = new THREE.BoxGeometry(0.9, 1.1, 1.15);
      const shoulderL = new THREE.Mesh(shoulderGeo, armorMat);
      shoulderL.position.set(1.25, 1.35, 0);
      shoulderL.rotation.z = -0.25;
      shoulderL.castShadow = true;
      body.add(shoulderL);

      const shoulderR = shoulderL.clone();
      shoulderR.position.x = -1.25;
      shoulderR.rotation.z = 0.25;
      body.add(shoulderR);

      // ===== 頭部（三度笠・眼光） =====
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.25, 0);
      body.add(headGroup);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 16), skinMat);
      headGroup.add(head);

      // 面頬（マスク）
      const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.48, 0.55, 10), armorMat);
      mask.position.y = -0.25;
      headGroup.add(mask);

      // 光る緑の眼光
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x6dff9e });
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.08), eyeMat);
      eyeL.position.set(0.22, 0.08, 0.58);
      const eyeR = eyeL.clone();
      eyeR.position.x = -0.22;
      headGroup.add(eyeL, eyeR);

      // 大きな編笠（三度笠）
      const hat = new THREE.Mesh(new THREE.ConeGeometry(2.35, 0.95, 16), strawMat);
      hat.position.y = 0.72;
      hat.castShadow = true;
      headGroup.add(hat);

      // ===== 右腕 ＋ 日本刀（長刀） =====
      const rightArm = new THREE.Group();
      rightArm.position.set(-1.3, 1.25, 0);
      body.add(rightArm);

      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.5, 8), armorMat);
      armR.position.y = -0.7;
      rightArm.add(armR);

      const katana = new THREE.Group();
      katana.position.set(0, -1.4, 0.3);
      katana.rotation.x = Math.PI * 0.42;
      rightArm.add(katana);

      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8), redAccent);
      hilt.position.y = -0.35;
      katana.add(hilt);

      const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), armorMat);
      tsuba.position.y = 0.22;
      katana.add(tsuba);

      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.8, 0.04), bladeMat);
      blade.position.y = 2.65;
      blade.castShadow = true;
      katana.add(blade);

      // ===== 左腕 ＋ 鞘 =====
      const leftArm = new THREE.Group();
      leftArm.position.set(1.3, 1.25, 0);
      body.add(leftArm);

      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.5, 8), armorMat);
      armL.position.y = -0.7;
      leftArm.add(armL);

      const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 0.14), armorMat);
      sheath.position.set(0.35, -1.2, -0.4);
      sheath.rotation.x = Math.PI * 0.65;
      body.add(sheath);

      // 疾風のオーラライト
      const auraLight = new THREE.PointLight(0x5eff9a, 1.6, 22);
      auraLight.position.set(0, 2.0, 0);
      body.add(auraLight);

      root.position.set(0, 0, -24);
      scene.add(root);

      // 斬撃波・竜巻エフェクト
      const effects = [];

      const spawnWindWave = (origin, dir, speed, damage) => {
        const wave = new THREE.Mesh(
          new THREE.RingGeometry(1.2, 2.6, 16, 1, 0, Math.PI),
          windMat.clone()
        );
        wave.position.set(origin.x, 2.4, origin.z);
        wave.rotation.y = Math.atan2(dir.x, dir.z);
        wave.rotation.z = -Math.PI / 2;
        scene.add(wave);
        effects.push({
          type: 'wave',
          mesh: wave,
          dir: dir.clone().normalize(),
          speed,
          timer: 2.2,
          damage,
          hit: false
        });
      };

      const spawnWhirlwind = (x, z, damage) => {
        const cone = new THREE.Mesh(
          new THREE.CylinderGeometry(3.2, 1.2, 8.5, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x88ffbb, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
        );
        cone.position.set(x, 4.2, z);
        scene.add(cone);
        effects.push({
          type: 'whirl',
          mesh: cone,
          x,
          z,
          timer: 1.8,
          tick: 0,
          damage
        });
      };

      const boss = {
        name: '疾風の侍',
        mesh: root,
        hp: 420,
        maxHp: 420,
        hitRadius: 5.0,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 1.3,
        time: 0,
        attackPhase: 0,
        dashDir: new THREE.Vector3(0, 0, 1),
        strafeDir: 1,

        takeDamage(amount, game) {
          if (this.hp <= 0) return;
          this.hp = Math.max(0, this.hp - amount);
          body.scale.set(1.06, 0.94, 1.06);
          setTimeout(() => body.scale.set(1, 1, 1), 85);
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

          // エフェクト更新
          for (let i = effects.length - 1; i >= 0; i--) {
            const e = effects[i];
            e.timer -= dt;
            if (e.type === 'wave') {
              e.mesh.position.x += e.dir.x * e.speed * dt;
              e.mesh.position.z += e.dir.z * e.speed * dt;
              e.mesh.material.opacity = Math.max(0, e.timer / 2.2) * 0.85;
              if (!e.hit && e.mesh.position.distanceTo(new THREE.Vector3(pPos.x, 2.4, pPos.z)) < 3.6) {
                e.hit = true;
                player.takeDamage(e.damage, game);
              }
            } else if (e.type === 'whirl') {
              e.mesh.rotation.y += dt * 10;
              e.mesh.material.opacity = Math.max(0, e.timer / 1.8) * 0.5;
              e.tick -= dt;
              if (e.tick <= 0 && Math.hypot(pPos.x - e.x, pPos.z - e.z) < 4.8) {
                e.tick = 0.45;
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

            // 間合いを取りつつ横移動も混ぜる
            const dir = new THREE.Vector3().subVectors(pPos, this.mesh.position).setY(0).normalize();
            const side = new THREE.Vector3(-dir.z * this.strafeDir, 0, dir.x * this.strafeDir);
            if (dist > 14) {
              this.mesh.position.addScaledVector(dir, 11.0 * dt);
            } else {
              this.mesh.position.addScaledVector(side, 7.5 * dt);
            }
            body.position.y = 2.6 + Math.sin(this.time * 5) * 0.1;

            if (this.attackCooldown <= 0) {
              const pick = Math.floor(Math.random() * 5) + 1;
              this.state = `attack_${pick}`;
              this.attackPhase = 0;
              this.dashDir.copy(dir);
              this.strafeDir = Math.random() < 0.5 ? 1 : -1;
              if (pick === 1) this.stateTimer = 1.2; // 居合・神速抜刀
              if (pick === 2) this.stateTimer = 1.4; // 真空斬撃波（3連）
              if (pick === 3) this.stateTimer = 1.3; // 疾風三連斬
              if (pick === 4) this.stateTimer = 1.1; // 旋風斬
              if (pick === 5) this.stateTimer = 1.5; // 龍巻召喚
            }
            return;
          }

          this.stateTimer -= dt;

          // 1. 居合・神速抜刀
          if (this.state === 'attack_1') {
            if (this.stateTimer > 0.65) {
              rightArm.rotation.x = 0.6;
              body.rotation.y = 0.65;
            } else if (this.stateTimer > 0.35) {
              this.mesh.position.addScaledVector(this.dashDir, 44 * dt);
              rightArm.rotation.x = -1.6;
              body.rotation.y = -0.8;
              if (this.attackPhase === 0 && dist < 6.0) {
                this.attackPhase = 1;
                player.takeDamage(24, game);
              }
            }
          }

          // 2. 真空斬撃波（3連）
          if (this.state === 'attack_2') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            const aim = new THREE.Vector3().subVectors(pPos, this.mesh.position).setY(0).normalize();
            if (this.stateTimer < 1.15 && this.attackPhase === 0) {
              this.attackPhase = 1;
              spawnWindWave(this.mesh.position, aim, 26, 16);
            } else if (this.stateTimer < 0.75 && this.attackPhase === 1) {
              this.attackPhase = 2;
              spawnWindWave(this.mesh.position, aim, 28, 16);
            } else if (this.stateTimer < 0.35 && this.attackPhase === 2) {
              this.attackPhase = 3;
              spawnWindWave(this.mesh.position, aim, 30, 18);
            }
            rightArm.rotation.x = Math.sin(this.time * 18) * 1.1;
          }

          // 3. 疾風三連斬
          if (this.state === 'attack_3') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            const dir = new THREE.Vector3().subVectors(pPos, this.mesh.position).setY(0).normalize();
            if (dist > 4.5) this.mesh.position.addScaledVector(dir, 14 * dt);
            rightArm.rotation.x = -1.2 + Math.sin(this.time * 22) * 1.3;
            if (this.stateTimer < 1.0 && this.attackPhase === 0) {
              this.attackPhase = 1;
              if (dist < 7.5) player.takeDamage(12, game);
            } else if (this.stateTimer < 0.65 && this.attackPhase === 1) {
              this.attackPhase = 2;
              if (dist < 7.5) player.takeDamage(12, game);
            } else if (this.stateTimer < 0.3 && this.attackPhase === 2) {
              this.attackPhase = 3;
              if (dist < 8.5) player.takeDamage(16, game);
            }
          }

          // 4. 旋風斬
          if (this.state === 'attack_4') {
            body.rotation.y += dt * 18;
            rightArm.rotation.z = -1.4;
            if (this.attackPhase === 0 && this.stateTimer < 0.7 && dist < 8.5) {
              this.attackPhase = 1;
              player.takeDamage(20, game);
            }
          }

          // 5. 龍巻召喚
          if (this.state === 'attack_5') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              spawnWhirlwind(pPos.x, pPos.z, 10);
              spawnWhirlwind(pPos.x + (Math.random() - 0.5) * 16, pPos.z + (Math.random() - 0.5) * 16, 10);
            }
          }

          if (this.stateTimer <= 0) {
            this.state = 'chase';
            this.attackCooldown = 0.9 + Math.random() * 0.9;
            rightArm.rotation.set(0, 0, 0);
            body.rotation.set(0, 0, 0);
          }

          if (window.Move) window.Move.clampToArena(this.mesh.position);
        }
      };

      return boss;
    }
  };

  window.Boss2 = Boss2;
})();
