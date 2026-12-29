// move.js - 主人公＆全ボスのモーション・アニメーション管理（待機/移動/攻撃/回避/ガード/被弾）
(function () {
  const Move = {
    walkPhase: 0,

    // 主人公の弱/強攻撃
    playerAttack(player, type, game) {
      if (!player || player.hp <= 0) return;
      if (player.state === 'attack_light' || player.state === 'attack_heavy' || player.state === 'roll') return;

      const cost = type === 'heavy' ? 28 : 16;
      if (player.stamina < cost) return;

      player.stamina = Math.max(0, player.stamina - cost);
      player.state = type === 'heavy' ? 'attack_heavy' : 'attack_light';
      player.stateTimer = type === 'heavy' ? 0.62 : 0.38;
      player.hitDealt = false;
    },

    // 主人公のローリング回避
    playerRoll(player, keys) {
      if (!player || player.hp <= 0) return;
      if (player.state === 'roll' || player.stamina < 22) return;

      player.stamina = Math.max(0, player.stamina - 22);
      player.state = 'roll';
      player.stateTimer = 0.45;
      player.invincibleTimer = 0.38; // 無敵時間

      const dir = new THREE.Vector3(0, 0, 0);
      if (keys['KeyW'] || keys['ArrowUp']) dir.z -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) dir.z += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) dir.x -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) dir.x += 1;

      if (dir.lengthSq() === 0) {
        dir.set(Math.sin(player.mesh.rotation.y), 0, Math.cos(player.mesh.rotation.y));
      } else {
        dir.normalize();
        player.mesh.rotation.y = Math.atan2(dir.x, dir.z);
      }
      player.rollDir.copy(dir);
    },

    // 主人公の毎フレーム更新＆モーション適用
    updatePlayer(player, keys, dt, game) {
      if (!player || player.hp <= 0) return;

      const p = player.parts;
      if (player.invincibleTimer > 0) player.invincibleTimer = Math.max(0, player.invincibleTimer - dt);

      // ガード入力判定
      const isGuarding = (keys['KeyF'] || keys['KeyL']) &&
        player.state !== 'roll' &&
        player.state !== 'attack_light' &&
        player.state !== 'attack_heavy';

      if (isGuarding) {
        player.state = 'guard';
      } else if (player.state === 'guard') {
        player.state = 'idle';
      }

      // スタミナ自然回復
      if (player.state === 'idle' || player.state === 'move') {
        player.stamina = Math.min(player.maxStamina, player.stamina + 26 * dt);
      } else if (player.state === 'guard') {
        player.stamina = Math.min(player.maxStamina, player.stamina + 8 * dt);
      }

      // 状態別アニメーション
      if (player.state === 'roll') {
        player.stateTimer -= dt;
        const speed = 26.0;
        player.mesh.position.x += player.rollDir.x * speed * dt;
        player.mesh.position.z += player.rollDir.z * speed * dt;

        // 前転モーション
        const prog = 1 - Math.max(0, player.stateTimer / 0.45);
        p.torso.rotation.x = prog * Math.PI * 2;
        p.torso.position.y = 1.45 + Math.sin(prog * Math.PI) * 0.7;

        if (player.stateTimer <= 0) {
          player.state = 'idle';
          p.torso.rotation.x = 0;
          p.torso.position.y = 2.0;
        }
        this.clampToArena(player.mesh.position);
        return;
      }

      if (player.state === 'attack_light' || player.state === 'attack_heavy') {
        const isHeavy = player.state === 'attack_heavy';
        const total = isHeavy ? 0.62 : 0.38;
        player.stateTimer -= dt;
        const prog = 1 - Math.max(0, player.stateTimer / total);

        // 振りかぶり→薙ぎ払いモーション
        if (prog < 0.35) {
          const t = prog / 0.35;
          p.rightArm.rotation.x = -t * (isHeavy ? 2.4 : 1.7);
          p.rightArm.rotation.y = t * 0.8;
          p.torso.rotation.y = t * 0.45;
        } else if (prog < 0.7) {
          const t = (prog - 0.35) / 0.35;
          p.rightArm.rotation.x = -(isHeavy ? 2.4 : 1.7) + t * (isHeavy ? 3.5 : 2.7);
          p.rightArm.rotation.y = 0.8 - t * 1.6;
          p.torso.rotation.y = 0.45 - t * 0.9;

          // 当たり判定（1回のみ）
          if (!player.hitDealt) {
            player.hitDealt = true;
            this.checkPlayerHit(player, isHeavy ? 34 : 99999999, game);
          }
        } else {
          const t = (prog - 0.7) / 0.3;
          p.rightArm.rotation.x = (1 - t) * 1.0;
          p.rightArm.rotation.y = (1 - t) * -0.8;
          p.torso.rotation.y = (1 - t) * -0.45;
        }

        if (player.stateTimer <= 0) {
          player.state = 'idle';
          p.rightArm.rotation.set(0, 0, 0);
          p.torso.rotation.set(0, 0, 0);
        }
        return;
      }

      // 通常移動
      const moveVec = new THREE.Vector3(0, 0, 0);
      if (keys['KeyW'] || keys['ArrowUp']) moveVec.z -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveVec.z += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveVec.x -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveVec.x += 1;

      if (moveVec.lengthSq() > 0) {
        moveVec.normalize();
        const spd = player.state === 'guard' ? player.speed * 0.45 : player.speed;
        player.mesh.position.x += moveVec.x * spd * dt;
        player.mesh.position.z += moveVec.z * spd * dt;
        player.mesh.rotation.y = Math.atan2(moveVec.x, moveVec.z);

        this.walkPhase += dt * (player.state === 'guard' ? 6 : 11);
        const swing = Math.sin(this.walkPhase) * 0.55;
        p.leftLeg.rotation.x = swing;
        p.rightLeg.rotation.x = -swing;
        p.torso.position.y = 2.0 + Math.abs(Math.sin(this.walkPhase)) * 0.12;
        if (player.state !== 'guard') {
          player.state = 'move';
          p.rightArm.rotation.x = -swing * 0.35;
          p.leftArm.rotation.x = swing * 0.25;
        }
      } else {
        // 待機（呼吸）モーション
        this.walkPhase += dt * 2.2;
        p.leftLeg.rotation.x *= 0.85;
        p.rightLeg.rotation.x *= 0.85;
        p.torso.position.y = 2.0 + Math.sin(this.walkPhase) * 0.06;
        if (player.state !== 'guard') {
          player.state = 'idle';
          p.rightArm.rotation.x *= 0.85;
          p.leftArm.rotation.x *= 0.85;
        }
      }

      // 盾ガード構え
      if (player.state === 'guard') {
        p.leftArm.rotation.x = -0.9;
        p.leftArm.rotation.y = -0.55;
        p.rightArm.rotation.x = -0.3;
      } else {
        p.leftArm.rotation.y *= 0.82;
      }

      this.clampToArena(player.mesh.position);
    },

    // プレイヤー攻撃の命中判定（ボス＆最終ステージの水泡の精）
    checkPlayerHit(player, damage, game) {
      if (!game) return;

      // ボスへの攻撃判定
      if (game.currentBoss && game.currentBoss.hp > 0 && game.currentBoss.mesh) {
        const dist = player.mesh.position.distanceTo(game.currentBoss.mesh.position);
        const hitRange = game.currentBoss.hitRadius || 7.5;
        if (dist <= hitRange + 2.5) {
          game.currentBoss.takeDamage(damage, game);
        }
      }

      // 最終分岐：絶望の神討伐後にStage 0で水泡の精を斬った場合 → KILLエンド
      if (game.stageIndex === 0 && game.defeatedBoss6 && game.bubbleSpirit) {
        const dist = player.mesh.position.distanceTo(game.bubbleSpirit.position);
        if (dist < 8.5) {
          game.triggerEnding('KILL');
        }
      }
    },

    // ボス用汎用モーションヘルパー（各boss1〜6.jsから利用）
    bossIdleBob(mesh, baseY, time, speed = 2.0, amp = 0.25) {
      if (!mesh) return;
      mesh.position.y = baseY + Math.sin(time * speed) * amp;
    },

    bossFaceTarget(bossMesh, targetPos) {
      if (!bossMesh || !targetPos) return;
      const dx = targetPos.x - bossMesh.position.x;
      const dz = targetPos.z - bossMesh.position.z;
      bossMesh.rotation.y = Math.atan2(dx, dz);
    },

    // ステージ境界（半径115以内）に制限
    clampToArena(pos) {
      const r = Math.hypot(pos.x, pos.z);
      const maxR = 115;
      if (r > maxR) {
        pos.x = (pos.x / r) * maxR;
        pos.z = (pos.z / r) * maxR;
      }
    }
  };

  window.Move = Move;
})();
