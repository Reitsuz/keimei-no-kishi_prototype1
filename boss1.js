// boss1.js - BOSS 1: 雷鳴の獣（モデル・AI・5種の攻撃）
(function () {
  const Boss1 = {
    create(scene) {
      const root = new THREE.Group();

      // マテリアル（黄色と黒の縞模様、黒いくちばし、赤い目）
      const stripeCanvas = document.createElement('canvas');
      stripeCanvas.width = 256;
      stripeCanvas.height = 256;
      const ctx = stripeCanvas.getContext('2d');
      ctx.fillStyle = '#f2d922';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#111114';
      for (let i = 0; i < 256; i += 52) {
        ctx.fillRect(i, 0, 26, 256);
      }
      const stripeTex = new THREE.CanvasTexture(stripeCanvas);
      const bodyMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.65 });
      const blackMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.55 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
      const mouthMat = new THREE.MeshBasicMaterial({ color: 0xb81a1a });
      const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff055 });

      // ===== 胴体（四足獣） =====
      const body = new THREE.Group();
      body.position.y = 3.2;
      root.add(body);

      const torso = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 6.2), bodyMat);
      torso.castShadow = true;
      torso.receiveShadow = true;
      body.add(torso);

      // 盛り上がった背中
      const back = new THREE.Mesh(new THREE.SphereGeometry(1.75, 16, 16), bodyMat);
      back.scale.set(0.92, 0.85, 1.5);
      back.position.set(0, 0.85, -0.4);
      back.castShadow = true;
      body.add(back);

      // ===== 頭部（黄色＋黒い鉤型のくちばし＋赤い目） =====
      const head = new THREE.Group();
      head.position.set(0, 0.6, 3.6);
      body.add(head);

      const skull = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 16), bodyMat);
      skull.scale.set(0.95, 0.9, 1.15);
      skull.castShadow = true;
      head.add(skull);

      // 黒い首輪状の縞
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 1.0, 12), blackMat);
      neck.rotation.x = Math.PI / 2;
      neck.position.set(0, 0, -0.8);
      head.add(neck);

      // 鉤型のくちばし（上顎＋下顎）
      const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.2, 6), blackMat);
      upperBeak.rotation.x = Math.PI * 0.56;
      upperBeak.position.set(0, -0.05, 1.75);
      upperBeak.castShadow = true;
      head.add(upperBeak);

      const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 1.5), blackMat);
      lowerJaw.position.set(0, -0.68, 1.25);
      lowerJaw.rotation.x = 0.28;
      head.add(lowerJaw);

      const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 1.1), mouthMat);
      tongue.position.set(0, -0.5, 1.15);
      head.add(tongue);

      // 赤い目
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), eyeMat);
      eyeL.position.set(0.72, 0.38, 0.85);
      const eyeR = eyeL.clone();
      eyeR.position.x = -0.72;
      head.add(eyeL, eyeR);

      // 耳
      const earGeo = new THREE.ConeGeometry(0.38, 0.95, 5);
      const earL = new THREE.Mesh(earGeo, bodyMat);
      earL.position.set(0.85, 1.15, -0.1);
      earL.rotation.z = -0.35;
      const earR = earL.clone();
      earR.position.x = -0.85;
      earR.rotation.z = 0.35;
      head.add(earL, earR);

      // ===== 四肢（黄色＋黒い足首） =====
      const legs = [];
      const legCoords = [
        [-1.3, 1.6, 2.2],
        [1.3, 1.6, 2.2],
        [-1.35, 1.6, -2.2],
        [1.35, 1.6, -2.2]
      ];
      legCoords.forEach(([x, y, z]) => {
        const leg = new THREE.Group();
        leg.position.set(x, y, z);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.1, 0.95), bodyMat);
        upper.position.y = -0.5;
        upper.castShadow = true;
        leg.add(upper);

        const band = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.75, 0.99), blackMat);
        band.position.y = -0.9;
        leg.add(band);

        const paw = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 1.25), blackMat);
        paw.position.set(0, -1.65, 0.18);
        paw.castShadow = true;
        leg.add(paw);

        root.add(leg);
        legs.push(leg);
      });

      // ===== 尻尾 =====
      const tail = new THREE.Group();
      tail.position.set(0, 0.5, -3.2);
      const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.52, 3.2, 7), bodyMat);
      tailMesh.rotation.x = -Math.PI * 0.42;
      tailMesh.position.set(0, 0.5, -1.3);
      tail.add(tailMesh);
      body.add(tail);

      // 帯電オーラライト
      const auraLight = new THREE.PointLight(0xffe042, 1.8, 24);
      auraLight.position.set(0, 2.5, 0);
      body.add(auraLight);

      root.position.set(0, 0, -24);
      scene.add(root);

      // エフェクト管理（予兆リング・雷撃・放電リング）
      const effects = [];

      const spawnLightningStrike = (x, z, damage, game) => {
        const ringGeo = new THREE.RingGeometry(0.6, 4.2, 24);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xff3333, side: THREE.DoubleSide, transparent: true, opacity: 0.75 });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, 0.12, z);
        scene.add(ring);

        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 1.1, 48, 8),
          new THREE.MeshBasicMaterial({ color: 0xfff580, transparent: true, opacity: 0 })
        );
        bolt.position.set(x, 24, z);
        scene.add(bolt);

        effects.push({
          type: 'strike',
          ring,
          bolt,
          x,
          z,
          timer: 1.0,
          struck: false,
          damage
        });
      };

      const boss = {
        name: '雷鳴の獣',
        mesh: root,
        hp: 360,
        maxHp: 360,
        hitRadius: 5.5,
        state: 'idle', // idle, chase, attack_1..5, dead
        stateTimer: 0,
        attackCooldown: 1.4,
        time: 0,
        attackPhase: 0,
        targetPos: new THREE.Vector3(),
        chargeDir: new THREE.Vector3(0, 0, 1),

        takeDamage(amount, game) {
          if (this.hp <= 0) return;
          this.hp = Math.max(0, this.hp - amount);
          body.scale.set(1.06, 0.94, 1.06);
          setTimeout(() => body.scale.set(1, 1, 1), 90);
          if (this.hp <= 0) {
            this.state = 'dead';
            scene.remove(this.mesh);
            effects.forEach((e) => {
              if (e.ring) scene.remove(e.ring);
              if (e.bolt) scene.remove(e.bolt);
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

          // エフェクト更新
          for (let i = effects.length - 1; i >= 0; i--) {
            const e = effects[i];
            e.timer -= dt;
            if (e.type === 'strike') {
              if (e.timer <= 0.3 && !e.struck) {
                e.struck = true;
                e.bolt.material.opacity = 1.0;
                e.ring.material.color.setHex(0xffff66);
                if (Math.hypot(pPos.x - e.x, pPos.z - e.z) < 4.5) {
                  player.takeDamage(e.damage, game);
                }
              }
              if (e.struck) {
                e.bolt.material.opacity = Math.max(0, e.timer / 0.3);
              }
              if (e.timer <= 0) {
                scene.remove(e.ring);
                scene.remove(e.bolt);
                effects.splice(i, 1);
              }
            } else if (e.type === 'ringWave') {
              e.radius += 22 * dt;
              e.mesh.scale.set(e.radius, e.radius, 1);
              e.mesh.material.opacity = Math.max(0, e.timer / 1.2);
              const pd = Math.hypot(pPos.x - e.x, pPos.z - e.z);
              if (Math.abs(pd - e.radius) < 1.8 && !e.hit) {
                e.hit = true;
                player.takeDamage(e.damage, game);
              }
              if (e.timer <= 0) {
                scene.remove(e.mesh);
                effects.splice(i, 1);
              }
            }
          }

          // 尻尾の揺れ
          tail.rotation.y = Math.sin(this.time * 4.0) * 0.4;

          if (this.state === 'idle' || this.state === 'chase') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            this.attackCooldown -= dt;

            if (dist > 10) {
              const dir = new THREE.Vector3().subVectors(pPos, this.mesh.position).normalize();
              this.mesh.position.x += dir.x * 8.5 * dt;
              this.mesh.position.z += dir.z * 8.5 * dt;
              const swing = Math.sin(this.time * 9.0) * 0.55;
              legs[0].rotation.x = swing;
              legs[3].rotation.x = swing;
              legs[1].rotation.x = -swing;
              legs[2].rotation.x = -swing;
            } else {
              legs.forEach((l) => { l.rotation.x *= 0.85; });
            }

            if (this.attackCooldown <= 0) {
              // 5種の攻撃をランダム選択
              const pick = Math.floor(Math.random() * 5) + 1;
              this.state = `attack_${pick}`;
              this.attackPhase = 0;
              this.chargeDir.subVectors(pPos, this.mesh.position).setY(0).normalize();
              if (pick === 1) this.stateTimer = 1.4; // 落雷ダイブ
              if (pick === 2) this.stateTimer = 1.3; // 縞模様の突進
              if (pick === 3) this.stateTimer = 1.5; // 嘴の3連咬みつき
              if (pick === 4) this.stateTimer = 1.2; // 放電ハウリング
              if (pick === 5) this.stateTimer = 1.6; // 天雷の雨
            }
            return;
          }

          this.stateTimer -= dt;

          // 1. 落雷ダイブ
          if (this.state === 'attack_1') {
            const prog = 1 - Math.max(0, this.stateTimer / 1.4);
            if (prog < 0.45) {
              body.position.y = 3.2 + Math.sin((prog / 0.45) * Math.PI * 0.5) * 10;
              this.mesh.position.x += this.chargeDir.x * 12 * dt;
              this.mesh.position.z += this.chargeDir.z * 12 * dt;
            } else if (prog < 0.7) {
              body.position.y = Math.max(3.2, 13.2 - ((prog - 0.45) / 0.25) * 10);
            } else if (this.attackPhase === 0) {
              this.attackPhase = 1;
              body.position.y = 3.2;
              spawnLightningStrike(this.mesh.position.x, this.mesh.position.z, 22, game);
              if (dist < 7.5) player.takeDamage(18, game);
            }
          }

          // 2. 縞模様の突進
          if (this.state === 'attack_2') {
            if (this.stateTimer > 0.85) {
              body.position.y = 2.6;
            } else if (this.stateTimer > 0.25) {
              this.mesh.position.x += this.chargeDir.x * 32 * dt;
              this.mesh.position.z += this.chargeDir.z * 32 * dt;
              if (dist < 5.5 && this.attackPhase === 0) {
                this.attackPhase = 1;
                player.takeDamage(20, game);
              }
            } else {
              body.position.y = 3.2;
            }
          }

          // 3. 嘴の3連咬みつき
          if (this.state === 'attack_3') {
            if (window.Move) window.Move.bossFaceTarget(this.mesh, pPos);
            head.rotation.x = Math.sin(this.time * 24) * 0.35;
            if (this.stateTimer < 1.1 && this.attackPhase === 0) {
              this.attackPhase = 1;
              if (dist < 7.5) player.takeDamage(12, game);
            } else if (this.stateTimer < 0.7 && this.attackPhase === 1) {
              this.attackPhase = 2;
              if (dist < 7.5) player.takeDamage(12, game);
            } else if (this.stateTimer < 0.3 && this.attackPhase === 2) {
              this.attackPhase = 3;
              if (dist < 8.0) player.takeDamage(15, game);
            }
          }

          // 4. 放電ハウリング（広がる電気リング）
          if (this.state === 'attack_4') {
            head.rotation.x = -0.45;
            if (this.attackPhase === 0 && this.stateTimer < 0.9) {
              this.attackPhase = 1;
              const ringGeo = new THREE.RingGeometry(0.85, 1.0, 32);
              const ringMesh = new THREE.Mesh(
                ringGeo,
                new THREE.MeshBasicMaterial({ color: 0xffe44d, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
              );
              ringMesh.rotation.x = -Math.PI / 2;
              ringMesh.position.set(this.mesh.position.x, 0.25, this.mesh.position.z);
              scene.add(ringMesh);
              effects.push({
                type: 'ringWave',
                mesh: ringMesh,
                x: this.mesh.position.x,
                z: this.mesh.position.z,
                radius: 2,
                timer: 1.2,
                damage: 18,
                hit: false
              });
            }
          }

          // 5. 天雷の雨
          if (this.state === 'attack_5') {
            if (this.attackPhase === 0) {
              this.attackPhase = 1;
              for (let k = 0; k < 5; k++) {
                const ox = (Math.random() - 0.5) * 26;
                const oz = (Math.random() - 0.5) * 26;
                spawnLightningStrike(pPos.x + ox, pPos.z + oz, 16, game);
              }
            }
          }

          if (this.stateTimer <= 0) {
            this.state = 'chase';
            this.attackCooldown = 1.1 + Math.random() * 1.1;
            body.position.y = 3.2;
            head.rotation.x = 0;
          }

          if (window.Move) window.Move.clampToArena(this.mesh.position);
        }
      };

      return boss;
    }
  };

  window.Boss1 = Boss1;
})();
