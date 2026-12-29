// boss6.js - BOSS 6: 絶望の神（モデル・AI・5種の攻撃・第2形態演出）
(function () {
  const Boss6 = {
    create(scene) {
      const root = new THREE.Group();

      // マテリアル（漆黒の深淵・紫電の裂け目・黄金の亀裂・虚無の瞳）
      const voidMat = new THREE.MeshStandardMaterial({
        color: 0x110c1a,
        emissive: 0x1c0829,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.72
      });
      const goldCrackMat = new THREE.MeshBasicMaterial({ color: 0xffd15c });
      const abyssMat = new THREE.MeshBasicMaterial({ color: 0xb84dff, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3b7f });

      // ===== 胴体（神格の巨躯・浮遊する破片） =====
      const body = new THREE.Group();
      body.position.y = 4.6;
      root.add(body);

      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 1), voidMat);
      torso.scale.set(1.15, 1.45, 0.85);
      torso.castShadow = true;
      body.add(torso);

      // 黄金の亀裂リング（胴体交差）
      const crackRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.11, 8, 32), goldCrackMat);
      crackRing1.rotation.set(0.6, 0.3, 0);
      body.add(crackRing1);

      const crackRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.09, 8, 32), abyssMat);
      crackRing2.rotation.set(-0.5, 0.8, 0.4);
      body.add(crackRing2);

      // 肩の浮遊碑石
      const shards = [];
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), voidMat);
        shard.scale.set(0.65, 1.85, 0.45);
        shard.position.set(Math.cos(angle) * 4.4, Math.sin(angle) * 2.2 + 0.6, Math.sin(angle) * 1.4);
        body.add(shard);
        shards.push({ mesh: shard, angle, radius: 4.4 });
      }

      // ===== 頭部（虚無の仮面・後光） =====
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 3.85, 0.25);
      body.add(headGroup);

      const mask = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.72, 2.0, 6), voidMat);
      mask.castShadow = true;
      headGroup.add(mask);

      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.15), eyeMat);
      eyeL.position.set(0.42, 0.18, 0.92);
      const eyeR = eyeL.clone();
      eyeR.position.x = -0.42;
      headGroup.add(eyeL, eyeR);

      const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.16, 10, 40), goldCrackMat);
      crownHalo.position.set(0, 0.8, -1.35);
      headGroup.add(crownHalo);

      // ===== 両腕（虚無の刃・終末の笏） =====
      const rightArm = new THREE.Group();
      rightArm.position.set(-2.9, 1.4, 0.2);
      body.add(rightArm);

      const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.2, 0.14), abyssMat);
      bladeR.position.set(0, -2.6, 0.8);
      bladeR.rotation.x = 0.42;
      rightArm.add(bladeR);

      const leftArm = new THREE.Group();
      leftArm.position.set(2.9, 1.4, 0.2);
      body.add(leftArm);

      const scepter = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 7.6, 8), goldCrackMat);
      scepter.position.set(0, -2.2, 0.8);
      scepter.rotation.x = 0.42;
      leftArm.add(scepter);

      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 1), eyeMat);
      orb.position.set(0, 1.6, 2.35);
      leftArm.add(orb);

      const auraLight = new THREE.PointLight(0xc259ff, 2.8, 42);
      auraLight.position.set(0, 4.0, 1.0);
      body.add(auraLight);

      root.position.set(0, 0, -28);
      scene.add(root);

      const effects = [];

      const spawnVoidRift = (x, z, damage) => {
        const warn = new THREE.Mesh(
          new THREE.RingGeometry(0.6, 5.4, 24),
          new THREE.MeshBasicMaterial({ color: 0xff3b7f, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
        );
        warn.rotation.x = -Math.PI / 2;
        warn.position.set(x, 0.14, z);
        scene.add(warn);

        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(2.6, 3.8, 65, 12),
          new THREE.MeshBasicMaterial({ color: 0x9b2dff, transparent: true, opacity: 0 })
        );
        pillar.position.set(x, 32.5, z);
        scene.add(pillar);

        effects.push({ type: 'rift', warn, pillar, x, z, timer: 1.35, struck: false, damage });
      };

      const spawnVoidOrb = (origin, dir, speed, damage) => {
        const node = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.45, 1),
          new THREE.MeshBasicMaterial({ color: 0xd975ff })
        );
        node.position.set(origin.x, 4.4, origin.z);
        scene.add(node);
        effects.push({
          type: 'orb',
          mesh: node,
          dir: dir.clone().normalize(),
          speed,
          timer: 3.0,
          damage,
          hit: false
        });
      };

      const boss = {
        name: '絶望の神',
        mesh: root,
        hp: 980,
        maxHp: 980,
        hitRadius: 7.4,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 1.35,
        time: 0,
        attackPhase: 0,
        phase2: false,
        blinkDir: new THREE.Vector3(0, 0, 1),

        takeDamage(amount, game) {
          if (this.hp <= 0) return;
          this.hp = Math.max(0, this.hp - amount);
          body.scale.set(1.04, 0.96, 1.04);
          setTimeout(() => body.scale.set(1, 1, 1), 85);

          // HP50%以下で第2形態（神格覚醒）
          if (!this.phase2 && this.hp > 0 && this.hp <= this.maxHp * 0.5) {
            this.phase2 = true;
            auraLight.color.setHex(0xff3b7f);
            auraLight.intensity = 3.8;
            crownHalo.material.color.setHex(0xff3b7f);
            if (game && game.showToast) game.showToast('絶望の神が神格を覚醒させた…！');
          }

          if (this.hp <= 0) {
            this.state = 'dead';
            scene.remove(this.mesh);
            effects.forEach((e) => {
              if (e.warn) scene.remove(e.warn);
              if (e.pillar) scene.remove(e.pillar);
              if (e.mesh) scene.remove(e.mesh);
            });
            effects.length = 0;
            if (game && game.onBossDefeated) game.onBossDefeated();
          }
        },

        update(dt, player, game) {
          if (this.hp <= 0 || !player) return;
          const speedMult = this.phase2 ? 1.25 : 1.0;
          this.time += dt * speedMult;
          const pPos = player.mesh.position;
          const dist = this.mesh.position.distanceTo(pPos);

          // 浮遊・碑石公転・リング回転
          body.position.y = 4.6 + Math.sin(this.time * 2.4) * 0.85;
          crackRing1.rotation.z += dt * 1.4 * speedMult;
          crackRing2.rotation.x += dt * 1.1 * speedMult;
          crownHalo.rotation.z -= dt * 0.85 * speedMult;
          shards.forEach((s) => {
            const a = s.angle + this.time * 0.9;
            s.mesh.position.x = Math.cos(a) * s.radius;
            s.mesh.position.y = Math.sin(a * 2) * 1.4 + 0.8;
            s.mesh.position.z = Math.sin(a) * s.radius;
            s.mesh.rotation.y += dt * 2.2;
          });

          // エフェクト更新
          for (let i = effects.length - 1; i >= 0; i--) {
            const e = effects[i];
            e.timer -= dt;
            if (e.type === 'rift') {
              if (e.timer <= 0.4 && !e.struck) {
                e.struck = true;
                e.pillar.material.opacity = 0.92;
                if (Math.hypot(pPos.x - e.x, pPos.z - e.z) < 5.5) {
                  player.takeDamage(e.damage, game);
                }
              }
              if (e.struck) e.pillar.material.opacity = Math.max(0, e.timer / 0.4) * 0.92;
              if (e.timer <= 0) {
                scene.remove(e.warn);
                scene.remove(e.pillar);
                effects.splice(i, 1);
              }
            } else if (e.type === 'orb') {
              e.mesh.position.x += e.dir.x * e.speed * dt;
              e.mesh.position.z += e.dir.z * e.speed * dt;
              e.mesh.rotation.y += dt * 7;
              if (!e.hit && e.mesh.position.distanceTo(new THREE.Vector3(pPos.x, 4.4, pPos.z)) < 3.9) {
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
            this.attackCooldown -= dt * speedMult;

            const dir = new THREE.Vector3().subVectors(pPos, this.mesh.position).setY(0).normalize();
            if (dist > 13) {
              this.mesh.position.addScaledVector(dir, 9.8 * speedMult * dt);
            }

            if (this.attackCooldown <= 0) {
              const pick = Math.floor(Math.random() * 5) + 1;
              this.state = `attack_${pick}`;
              this.attackPhase = 0;
              this.blinkDir.copy(dir);
              if (pick === 1) this.stateTimer = 1.4; // 虚無の裂け目（柱群）
              if (pick === 2) this.stateTimer = 1.3; // 瞬歩・神罰斬
              if (pick === 3) this.stateTimer = 1.5; // 深淵の螺旋弾幕
              if (pick === 4) this.stateTimer = 1.4; // 絶望の波動
              if (pick === 5) this.stateTimer = 1.6; // 終末の天蓋
            }
            return;
          }

          this.stateTimer -= dt;

          // 1. 虚無の裂け目
          if (this.state === 'attack_1') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              spawnVoidRift(pPos.x, pPos.z, 28);
              const count = this.phase2 ? 6 : 4;
              for (let k = 0; k < count; k++) {
                const a = (k / count) * Math.PI * 2;
                spawnVoidRift(pPos.x + Math.cos(a) * 13, pPos.z + Math.sin(a) * 13, 24);
              }
            }
          }

          // 2. 瞬歩・神罰斬
          if (this.state === 'attack_2') {
            if (this.stateTimer > 0.75) {
              rightArm.rotation.x = -1.5;
            } else if (this.stateTimer > 0.45 && this.attackPhase === 0) {
              this.attackPhase = 1;
              this.mesh.position.x = pPos.x - this.blinkDir.x * 7.5;
              this.mesh.position.z = pPos.z - this.blinkDir.z * 7.5;
              if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
              rightArm.rotation.x = 1.2;
              if (dist < 13.0) player.takeDamage(32, game);
            }
          }

          // 3. 深淵の螺旋弾幕
          if (this.state === 'attack_3') {
            if (this.stateTimer < 1.2 && this.attackPhase < (this.phase2 ? 4 : 3)) {
              const step = Math.floor((1.5 - this.stateTimer) / 0.35);
              if (step > this.attackPhase) {
                this.attackPhase = step;
                const arms = this.phase2 ? 10 : 8;
                for (let k = 0; k < arms; k++) {
                  const a = (k / arms) * Math.PI * 2 + step * 0.42;
                  spawnVoidOrb(this.mesh.position, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), 24, 21);
                }
              }
            }
          }

          // 4. 絶望の波動
          if (this.state === 'attack_4') {
            if (this.attackPhase === 0 && this.stateTimer < 0.85) {
              this.attackPhase = 1;
              if (dist < 18.0) player.takeDamage(30, game);
            }
          }

          // 5. 終末の天蓋
          if (this.state === 'attack_5') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              for (let k = 0; k < (this.phase2 ? 9 : 6); k++) {
                const ox = (Math.random() - 0.5) * 34;
                const oz = (Math.random() - 0.5) * 34;
                spawnVoidRift(pPos.x + ox, pPos.z + oz, 26);
              }
            }
          }

          if (this.stateTimer <= 0) {
            this.state = 'chase';
            this.attackCooldown = (this.phase2 ? 0.75 : 1.05) + Math.random() * 0.65;
            rightArm.rotation.set(0, 0, 0);
          }

          if (window.Move) window.Move.clampToArena(this.mesh.position);
        }
      };

      return boss;
    }
  };

  window.Boss6 = Boss6;
})();
