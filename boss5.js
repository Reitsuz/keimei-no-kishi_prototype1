// boss5.js - BOSS 5: 氷獄の竜（モデル・AI・5種の攻撃）
(function () {
  const Boss5 = {
    create(scene) {
      const root = new THREE.Group();

      // マテリアル（蒼氷の鱗・氷晶の翼と角・吹雪エフェクト・冷気の瞳）
      const scaleMat = new THREE.MeshStandardMaterial({
        color: 0x2a6fa8,
        emissive: 0x0a2540,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.55
      });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0xaee6ff, roughness: 0.25, metalness: 0.3 });
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0xd8f6ff,
        emissive: 0x48b8ff,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.88,
        roughness: 0.15
      });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x80ffff });

      // ===== 胴体（翼竜・古竜の巨躯） =====
      const body = new THREE.Group();
      body.position.y = 5.4;
      root.add(body);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.5, 6.6, 10), scaleMat);
      torso.rotation.x = Math.PI / 2;
      torso.castShadow = true;
      body.add(torso);

      const belly = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.7, 6.2, 8), bellyMat);
      belly.rotation.x = Math.PI / 2;
      belly.position.y = -0.95;
      body.add(belly);

      // 背中の氷棘
      for (let i = -2; i <= 2; i++) {
        const spine = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.0, 5), iceMat);
        spine.position.set(0, 2.4, i * 1.3);
        spine.rotation.x = -0.25;
        body.add(spine);
      }

      // ===== 首・頭部（氷角・牙・冷気の瞳） =====
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 3.8, 8), scaleMat);
      neck.position.set(0, 1.8, 3.8);
      neck.rotation.x = 0.65;
      neck.castShadow = true;
      body.add(neck);

      const headGroup = new THREE.Group();
      headGroup.position.set(0, 3.2, 5.4);
      body.add(headGroup);

      const snout = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.45, 3.2), scaleMat);
      snout.position.z = 1.1;
      snout.castShadow = true;
      headGroup.add(snout);

      const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 2.6), bellyMat);
      jaw.position.set(0, -0.75, 1.0);
      headGroup.add(jaw);

      const hornGeo = new THREE.ConeGeometry(0.36, 3.2, 6);
      const hornL = new THREE.Mesh(hornGeo, iceMat);
      hornL.position.set(0.95, 1.5, -0.6);
      hornL.rotation.x = -0.85;
      const hornR = hornL.clone();
      hornR.position.x = -0.95;
      headGroup.add(hornL, hornR);

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), eyeMat);
      eyeL.position.set(0.92, 0.25, 1.4);
      const eyeR = eyeL.clone();
      eyeR.position.x = -0.92;
      headGroup.add(eyeL, eyeR);

      // ===== 両翼（氷晶の翼膜） =====
      const wingL = new THREE.Group();
      wingL.position.set(1.8, 1.5, 0.4);
      body.add(wingL);

      const wingArmL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 0.65), scaleMat);
      wingArmL.position.x = 3.2;
      wingL.add(wingArmL);

      const wingMembraneL = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.4), iceMat);
      wingMembraneL.position.set(3.2, -2.0, -0.2);
      wingMembraneL.material.side = THREE.DoubleSide;
      wingL.add(wingMembraneL);

      const wingR = new THREE.Group();
      wingR.position.set(-1.8, 1.5, 0.4);
      body.add(wingR);

      const wingArmR = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 0.65), scaleMat);
      wingArmR.position.x = -3.2;
      wingR.add(wingArmR);

      const wingMembraneR = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.4), iceMat);
      wingMembraneR.position.set(-3.2, -2.0, -0.2);
      wingMembraneR.material.side = THREE.DoubleSide;
      wingR.add(wingMembraneR);

      // ===== 尻尾 =====
      const tail = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6.5, 7), scaleMat);
      tail.rotation.x = -Math.PI / 2;
      tail.position.set(0, -0.4, -6.2);
      body.add(tail);

      const auraLight = new THREE.PointLight(0x7ae8ff, 2.2, 34);
      auraLight.position.set(0, 3.0, 2.0);
      body.add(auraLight);

      root.position.set(0, 0, -26);
      scene.add(root);

      const effects = [];

      const spawnIceSpike = (x, z, damage) => {
        const warn = new THREE.Mesh(
          new THREE.RingGeometry(0.4, 3.8, 18),
          new THREE.MeshBasicMaterial({ color: 0x70e8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
        );
        warn.rotation.x = -Math.PI / 2;
        warn.position.set(x, 0.12, z);
        scene.add(warn);

        const spike = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12, 6), iceMat);
        spike.position.set(x, -6, z);
        scene.add(spike);

        effects.push({ type: 'spike', warn, spike, x, z, timer: 1.25, erupted: false, damage });
      };

      const spawnFrostOrb = (origin, dir, speed, damage) => {
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.3, 1),
          new THREE.MeshBasicMaterial({ color: 0xa6f2ff })
        );
        orb.position.set(origin.x, 4.5, origin.z);
        scene.add(orb);
        effects.push({
          type: 'orb',
          mesh: orb,
          dir: dir.clone().normalize(),
          speed,
          timer: 2.8,
          damage,
          hit: false
        });
      };

      const boss = {
        name: '氷獄の竜',
        mesh: root,
        hp: 760,
        maxHp: 760,
        hitRadius: 7.0,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 1.4,
        time: 0,
        attackPhase: 0,
        diveDir: new THREE.Vector3(0, 0, 1),

        takeDamage(amount, game) {
          if (this.hp <= 0) return;
          this.hp = Math.max(0, this.hp - amount);
          body.scale.set(1.04, 0.96, 1.04);
          setTimeout(() => body.scale.set(1, 1, 1), 90);
          if (this.hp <= 0) {
            this.state = 'dead';
            scene.remove(this.mesh);
            effects.forEach((e) => {
              if (e.warn) scene.remove(e.warn);
              if (e.spike) scene.remove(e.spike);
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

          // 翼の羽ばたき＆浮遊
          const flap = Math.sin(this.time * 5.2) * 0.55;
          wingL.rotation.z = flap;
          wingR.rotation.z = -flap;
          body.position.y = 5.4 + Math.sin(this.time * 2.6) * 0.75;

          // エフェクト更新
          for (let i = effects.length - 1; i >= 0; i--) {
            const e = effects[i];
            e.timer -= dt;
            if (e.type === 'spike') {
              if (e.timer <= 0.45) {
                e.spike.position.y = Math.min(4.8, e.spike.position.y + 42 * dt);
                if (!e.erupted && Math.hypot(pPos.x - e.x, pPos.z - e.z) < 4.2) {
                  e.erupted = true;
                  player.takeDamage(e.damage, game);
                }
              }
              if (e.timer <= 0) {
                scene.remove(e.warn);
                scene.remove(e.spike);
                effects.splice(i, 1);
              }
            } else if (e.type === 'orb') {
              e.mesh.position.x += e.dir.x * e.speed * dt;
              e.mesh.position.z += e.dir.z * e.speed * dt;
              e.mesh.rotation.y += dt * 6;
              if (!e.hit && e.mesh.position.distanceTo(new THREE.Vector3(pPos.x, 4.5, pPos.z)) < 3.8) {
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
            if (dist > 14) {
              this.mesh.position.addScaledVector(dir, 9.5 * dt);
            }

            if (this.attackCooldown <= 0) {
              const pick = Math.floor(Math.random() * 5) + 1;
              this.state = `attack_${pick}`;
              this.attackPhase = 0;
              this.diveDir.copy(dir);
              if (pick === 1) this.stateTimer = 1.6; // 絶対零度ブレス
              if (pick === 2) this.stateTimer = 1.5; // 氷柱群生
              if (pick === 3) this.stateTimer = 1.6; // 滑空ダイブ
              if (pick === 4) this.stateTimer = 1.4; // 霜晶の扇弾
              if (pick === 5) this.stateTimer = 1.5; // 吹雪の翼撃
            }
            return;
          }

          this.stateTimer -= dt;

          // 1. 絶対零度ブレス
          if (this.state === 'attack_1') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            headGroup.rotation.x = 0.25;
            if (this.stateTimer < 1.1 && this.attackPhase % 2 === 0 && this.attackPhase < 6) {
              this.attackPhase++;
              const base = Math.atan2(pPos.x - this.mesh.position.x, pPos.z - this.mesh.position.z);
              const spread = (Math.random() - 0.5) * 0.35;
              spawnFrostOrb(this.mesh.position, new THREE.Vector3(Math.sin(base + spread), 0, Math.cos(base + spread)), 28, 18);
            }
          }

          // 2. 氷柱群生
          if (this.state === 'attack_2') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              spawnIceSpike(pPos.x, pPos.z, 24);
              for (let k = 0; k < 5; k++) {
                const a = (k / 5) * Math.PI * 2;
                spawnIceSpike(pPos.x + Math.cos(a) * 12, pPos.z + Math.sin(a) * 12, 20);
              }
            }
          }

          // 3. 滑空ダイブ
          if (this.state === 'attack_3') {
            if (this.stateTimer > 0.7) {
              this.mesh.position.addScaledVector(this.diveDir, 36 * dt);
              body.rotation.x = 0.35;
            } else {
              body.rotation.x = 0;
              if (this.attackPhase === 0 && dist < 9.5) {
                this.attackPhase = 1;
                player.takeDamage(30, game);
              }
            }
          }

          // 4. 霜晶の扇弾
          if (this.state === 'attack_4') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            if (this.attackPhase === 0 && this.stateTimer < 0.9) {
              this.attackPhase = 1;
              const base = Math.atan2(pPos.x - this.mesh.position.x, pPos.z - this.mesh.position.z);
              for (let k = -3; k <= 3; k++) {
                const a = base + k * 0.2;
                spawnFrostOrb(this.mesh.position, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), 24, 19);
              }
            }
          }

          // 5. 吹雪の翼撃
          if (this.state === 'attack_5') {
            wingL.rotation.z = Math.sin(this.time * 28) * 1.1;
            wingR.rotation.z = -Math.sin(this.time * 28) * 1.1;
            if (this.attackPhase === 0 && this.stateTimer < 0.8) {
              this.attackPhase = 1;
              if (dist < 15.5) player.takeDamage(26, game);
            }
          }

          if (this.stateTimer <= 0) {
            this.state = 'chase';
            this.attackCooldown = 1.0 + Math.random() * 0.9;
            headGroup.rotation.x = 0;
            body.rotation.x = 0;
          }

          if (window.Move) window.Move.clampToArena(this.mesh.position);
        }
      };

      return boss;
    }
  };

  window.Boss5 = Boss5;
})();
