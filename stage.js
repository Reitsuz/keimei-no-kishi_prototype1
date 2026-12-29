// stage.js - 全7ステージ（Stage 0～6：各300×300）の地形・天候・高品質オブジェクト・進行の扉
(function () {
  const StageBuilder = {
    currentStageIndex: -1,
    dynamicObjects: [],
    particleSystem: null,
    lightningTimer: 0,
    lightningLight: null,
    lightningBolt: null,
    ambientTime: 0,

    // ステージごとの設定（300×300）
    configs: [
      { name: '水泡の祭壇', bg: 0x0b1628, fogColor: 0x10223b, fogDensity: 0.0085, floorColor: 0x162436, ambient: 0x7ab0d8, dirColor: 0xaad8ff, dirIntensity: 1.1 },
      { name: '雷鳴の荒野', bg: 0x0e0f17, fogColor: 0x1a1c28, fogDensity: 0.009, floorColor: 0x26252b, ambient: 0x6b728e, dirColor: 0xd9e0ff, dirIntensity: 0.85 },
      { name: '疾風の竹林', bg: 0x0f1f18, fogColor: 0x183024, fogDensity: 0.008, floorColor: 0x253026, ambient: 0x78a888, dirColor: 0xd4f5d0, dirIntensity: 1.15 },
      { name: '正義の白亜宮殿', bg: 0x23201b, fogColor: 0x3b3428, fogDensity: 0.0065, floorColor: 0xd6cfc2, ambient: 0xffeacc, dirColor: 0xfff5dc, dirIntensity: 1.35 },
      { name: '獄炎の溶岩洞', bg: 0x1a0804, fogColor: 0x331008, fogDensity: 0.0085, floorColor: 0x261614, ambient: 0xaa4422, dirColor: 0xff8844, dirIntensity: 1.2 },
      { name: '氷獄の凍てつく谷', bg: 0x0d1b2a, fogColor: 0x1c3552, fogDensity: 0.0075, floorColor: 0x99bcd4, ambient: 0x8cc8f0, dirColor: 0xdcf4ff, dirIntensity: 1.25 },
      { name: '絶望の神殿', bg: 0x090412, fogColor: 0x160829, fogDensity: 0.008, floorColor: 0x171121, ambient: 0x7744aa, dirColor: 0xc888ff, dirIntensity: 1.0 }
    ],

    build(scene, index) {
      this.currentStageIndex = index;
      this.dynamicObjects = [];
      this.particleSystem = null;
      this.lightningLight = null;
      this.lightningBolt = null;
      this.ambientTime = 0;

      const cfg = this.configs[index] || this.configs[0];
      const group = new THREE.Group();
      scene.add(group);

      // 背景と霧
      scene.background = new THREE.Color(cfg.bg);
      scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity);

      // ライティング
      const hemi = new THREE.HemisphereLight(cfg.ambient, 0x111118, 0.75);
      group.add(hemi);

      const dir = new THREE.DirectionalLight(cfg.dirColor, cfg.dirIntensity);
      dir.position.set(45, 85, 55);
      dir.castShadow = true;
      dir.shadow.mapSize.set(2048, 2048);
      dir.shadow.camera.near = 10;
      dir.shadow.camera.far = 260;
      const d = 95;
      dir.shadow.camera.left = -d;
      dir.shadow.camera.right = d;
      dir.shadow.camera.top = d;
      dir.shadow.camera.bottom = -d;
      group.add(dir);

      // 床（300×300）
      const floorGeo = new THREE.PlaneGeometry(300, 300, 32, 32);
      const floorMat = new THREE.MeshStandardMaterial({
        color: cfg.floorColor,
        roughness: index === 5 ? 0.25 : index === 3 ? 0.35 : 0.85,
        metalness: index === 3 ? 0.2 : index === 5 ? 0.35 : 0.08
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);

      // ステージ外周の結界リング（移動範囲の目安）
      const ringGeo = new THREE.RingGeometry(118, 120, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: cfg.dirColor, side: THREE.DoubleSide, transparent: true, opacity: 0.18 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      group.add(ring);

      // 進行用の光の扉（ボス撃破後に表示、Stage 0 は最初から表示）
      const door = this.createDoor(cfg.dirColor);
      door.position.set(0, 0, -48);
      door.visible = (index === 0);
      group.add(door);

      let bubbleSpirit = null;

      // 各ステージ固有のオブジェクト・天候構築
      switch (index) {
        case 0:
          bubbleSpirit = this.buildStage0(group);
          break;
        case 1:
          this.buildStage1(group);
          break;
        case 2:
          this.buildStage2(group);
          break;
        case 3:
          this.buildStage3(group);
          break;
        case 4:
          this.buildStage4(group);
          break;
        case 5:
          this.buildStage5(group);
          break;
        case 6:
          this.buildStage6(group);
          break;
      }

      return { group, door, bubbleSpirit };
    },

    // 進行の光の扉
    createDoor(accentColor) {
      const doorGroup = new THREE.Group();
      const pillarGeo = new THREE.BoxGeometry(1.6, 12, 1.6);
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a3630, roughness: 0.5, metalness: 0.5 });

      const leftPillar = new THREE.Mesh(pillarGeo, frameMat);
      leftPillar.position.set(-4.2, 6, 0);
      leftPillar.castShadow = true;
      doorGroup.add(leftPillar);

      const rightPillar = new THREE.Mesh(pillarGeo, frameMat);
      rightPillar.position.set(4.2, 6, 0);
      rightPillar.castShadow = true;
      doorGroup.add(rightPillar);

      const topArch = new THREE.Mesh(new THREE.BoxGeometry(11.2, 2.0, 2.2), frameMat);
      topArch.position.set(0, 12.2, 0);
      topArch.castShadow = true;
      doorGroup.add(topArch);

      const portalMat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
      });
      const portal = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 11.2), portalMat);
      portal.position.set(0, 5.6, 0);
      doorGroup.add(portal);

      const glowLight = new THREE.PointLight(accentColor, 2.5, 28);
      glowLight.position.set(0, 6, 2);
      doorGroup.add(glowLight);

      this.dynamicObjects.push({
        type: 'doorGlow',
        mesh: portal,
        light: glowLight,
        baseOpacity: 0.55
      });

      return doorGroup;
    },

    // Stage 0: 水泡の祭壇（水泡の精・水面・浮かぶ泡）
    buildStage0(group) {
      // 中央の石祭壇
      const altar = new THREE.Mesh(
        new THREE.CylinderGeometry(16, 18, 0.7, 32),
        new THREE.MeshStandardMaterial({ color: 0x263b52, roughness: 0.4, metalness: 0.25 })
      );
      altar.position.y = 0.35;
      altar.receiveShadow = true;
      group.add(altar);

      // 周囲の低い石柱
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.9, 1.1, 7 + (i % 2) * 3, 10),
          new THREE.MeshStandardMaterial({ color: 0x354d66, roughness: 0.6 })
        );
        p.position.set(Math.cos(a) * 24, (7 + (i % 2) * 3) / 2, Math.sin(a) * 24);
        p.castShadow = true;
        p.receiveShadow = true;
        group.add(p);
      }

      // 水泡の精（添付イラスト準拠：青い球体＋突起＋頭上3つの泡＋笑顔）
      const spirit = new THREE.Group();
      const blueMat = new THREE.MeshStandardMaterial({
        color: 0x2fa8ff,
        emissive: 0x0d4f8a,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.1
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 24), blueMat);
      body.scale.set(1.2, 0.92, 1.0);
      spirit.add(body);

      // 頭上の突起2つ（耳っぽい泡）
      const earGeo = new THREE.SphereGeometry(0.55, 16, 16);
      const earL = new THREE.Mesh(earGeo, blueMat);
      earL.position.set(-2.1, 1.4, 0);
      spirit.add(earL);
      const earR = new THREE.Mesh(earGeo, blueMat);
      earR.position.set(2.1, 1.4, 0);
      spirit.add(earR);

      // 頭上の浮かぶ3つの泡
      const orbSizes = [0.75, 0.35, 0.28];
      const orbPos = [[0, 4.4, 0], [-2.2, 3.2, 0.4], [1.9, 3.4, -0.3]];
      orbSizes.forEach((s, idx) => {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 16), blueMat);
        orb.position.set(...orbPos[idx]);
        spirit.add(orb);
        this.dynamicObjects.push({ type: 'bob', mesh: orb, baseY: orbPos[idx][1], speed: 2.0 + idx * 0.5, amp: 0.35, phase: idx });
      });

      // 目と口（黒いシンプルな表情）
      const faceMat = new THREE.MeshBasicMaterial({ color: 0x0a0d14 });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), faceMat);
      eyeL.scale.set(1.4, 0.55, 0.5);
      eyeL.position.set(-0.65, 0.25, 2.08);
      spirit.add(eyeL);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.65;
      spirit.add(eyeR);

      const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 8, 20, Math.PI * 0.8), faceMat);
      mouth.rotation.z = Math.PI * 1.1;
      mouth.position.set(0, -0.15, 2.08);
      spirit.add(mouth);

      spirit.position.set(0, 3.8, -6);
      const spLight = new THREE.PointLight(0x4fc3ff, 2.2, 24);
      spLight.position.set(0, 0, 2);
      spirit.add(spLight);
      group.add(spirit);

      this.dynamicObjects.push({ type: 'bob', mesh: spirit, baseY: 3.8, speed: 1.4, amp: 0.55, phase: 0 });

      // 浮かぶ泡パーティクル
      this.createParticles(group, 280, 0x7fd4ff, 0.8, 0.9, 'rise');
      return spirit;
    },

    // Stage 1: 雷鳴の荒野（雷・帯電石柱・焦げた巨岩）
    buildStage1(group) {
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x2c2b33, roughness: 0.92 });
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x454552, roughness: 0.6, metalness: 0.3 });

      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 34 + Math.random() * 90;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5 + Math.random() * 5, 0), rockMat);
        rock.position.set(Math.cos(angle) * dist, 1.5, Math.sin(angle) * dist);
        rock.scale.set(1 + Math.random(), 0.7 + Math.random() * 1.4, 1 + Math.random());
        rock.rotation.set(Math.random(), Math.random(), Math.random());
        rock.castShadow = true;
        rock.receiveShadow = true;
        group.add(rock);
      }

      // 帯電した避雷針のような石柱
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.5, 22, 6), pillarMat);
        p.position.set(Math.cos(a) * 58, 11, Math.sin(a) * 58);
        p.castShadow = true;
        group.add(p);

        const spark = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.1, 0),
          new THREE.MeshBasicMaterial({ color: 0xffe042 })
        );
        spark.position.set(Math.cos(a) * 58, 22.8, Math.sin(a) * 58);
        group.add(spark);
        this.dynamicObjects.push({ type: 'spin', mesh: spark, speed: 2.2 });
      }

      // 落雷用ライトとボルト
      this.lightningLight = new THREE.PointLight(0xeef6ff, 0, 180);
      this.lightningLight.position.set(0, 60, 0);
      group.add(this.lightningLight);

      const boltGeo = new THREE.CylinderGeometry(0.3, 0.9, 120, 6);
      const boltMat = new THREE.MeshBasicMaterial({ color: 0xfff599, transparent: true, opacity: 0 });
      this.lightningBolt = new THREE.Mesh(boltGeo, boltMat);
      this.lightningBolt.position.set(0, 60, 0);
      group.add(this.lightningBolt);

      // 雨パーティクル
      this.createParticles(group, 600, 0x99b4d4, 0.35, 38.0, 'rain');
    },

    // Stage 2: 疾風の竹林（竹・鳥居・舞う緑の葉）
    buildStage2(group) {
      const bambooMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3e, roughness: 0.55 });
      for (let i = 0; i < 110; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = 36 + Math.random() * 100;
        const h = 18 + Math.random() * 18;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, h, 8), bambooMat);
        b.position.set(Math.cos(a) * dist, h / 2, Math.sin(a) * dist);
        b.rotation.z = (Math.random() - 0.5) * 0.08;
        b.castShadow = true;
        group.add(b);
      }

      // 鳥居
      const toriiMat = new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.5 });
      const toriiPositions = [[0, -34], [-42, 0], [42, 0]];
      toriiPositions.forEach(([x, z], idx) => {
        const torii = new THREE.Group();
        const colL = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 16, 10), toriiMat);
        colL.position.set(-5.5, 8, 0);
        const colR = colL.clone();
        colR.position.x = 5.5;
        const beam1 = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 1.2), toriiMat);
        beam1.position.set(0, 15.8, 0);
        const beam2 = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.8, 0.9), toriiMat);
        beam2.position.set(0, 13.0, 0);
        torii.add(colL, colR, beam1, beam2);
        torii.position.set(x, 0, z);
        if (idx > 0) torii.rotation.y = Math.PI / 2;
        group.add(torii);
      });

      this.createParticles(group, 420, 0x6cd48a, 0.55, 6.0, 'swirl');
    },

    // Stage 3: 正義の白亜宮殿（大理石の柱・金色の天秤・紅い絨毯）
    buildStage3(group) {
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.3, metalness: 0.1 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, roughness: 0.25, metalness: 0.8 });

      // 紅い中央絨毯
      const carpet = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 180),
        new THREE.MeshStandardMaterial({ color: 0x7d141b, roughness: 0.85 })
      );
      carpet.rotation.x = -Math.PI / 2;
      carpet.position.y = 0.05;
      group.add(carpet);

      // 左右の列柱
      for (let z = -80; z <= 80; z += 22) {
        [-24, 24].forEach((x) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 26, 16), marbleMat);
          col.position.set(x, 13, z);
          col.castShadow = true;
          group.add(col);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 4.6), goldMat);
          cap.position.set(x, 26.2, z);
          group.add(cap);
        });
      }

      // 奥の巨大天秤モニュメント
      const scalePole = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.2, 24, 10), goldMat);
      scalePole.position.set(0, 12, -72);
      const scaleBar = new THREE.Mesh(new THREE.BoxGeometry(22, 0.8, 0.8), goldMat);
      scaleBar.position.set(0, 22, -72);
      group.add(scalePole, scaleBar);

      this.createParticles(group, 220, 0xffe08a, 0.5, 1.2, 'rise');
    },

    // Stage 4: 獄炎の溶岩洞（マグマプール・黒曜岩・火の粉）
    buildStage4(group) {
      const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff4500 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pool = new THREE.Mesh(new THREE.CircleGeometry(14 + Math.random() * 8, 20), lavaMat);
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(Math.cos(a) * 62, 0.08, Math.sin(a) * 62);
        group.add(pool);
      }

      const rockMat = new THREE.MeshStandardMaterial({ color: 0x241917, roughness: 0.95 });
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = 38 + Math.random() * 88;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(4 + Math.random() * 5, 16 + Math.random() * 22, 6), rockMat);
        spire.position.set(Math.cos(a) * dist, 8, Math.sin(a) * dist);
        spire.castShadow = true;
        group.add(spire);
      }

      this.createParticles(group, 500, 0xff7722, 0.65, 5.5, 'rise');
    },

    // Stage 5: 氷獄の凍てつく谷（巨大氷柱・青い結晶・吹雪）
    buildStage5(group) {
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0x8ad8ff,
        emissive: 0x114466,
        emissiveIntensity: 0.35,
        roughness: 0.15,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88
      });

      for (let i = 0; i < 38; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = 36 + Math.random() * 92;
        const h = 14 + Math.random() * 28;
        const crystal = new THREE.Mesh(new THREE.ConeGeometry(2.8 + Math.random() * 3.5, h, 5), iceMat);
        crystal.position.set(Math.cos(a) * dist, h / 2 - 1, Math.sin(a) * dist);
        crystal.rotation.z = (Math.random() - 0.5) * 0.25;
        crystal.castShadow = true;
        group.add(crystal);
      }

      this.createParticles(group, 650, 0xe8f7ff, 0.55, 14.0, 'rain');
    },

    // Stage 6: 絶望の神殿（浮遊する瓦礫・紫の紋章・闇の粒子）
    buildStage6(group) {
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x221a2e, roughness: 0.8 });
      for (let i = 0; i < 24; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = 32 + Math.random() * 68;
        const h = 6 + Math.random() * 24;
        const debris = new THREE.Mesh(new THREE.BoxGeometry(3 + Math.random() * 4, 2 + Math.random() * 3, 3 + Math.random() * 4), stoneMat);
        debris.position.set(Math.cos(a) * dist, h, Math.sin(a) * dist);
        debris.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(debris);
        this.dynamicObjects.push({ type: 'bob', mesh: debris, baseY: h, speed: 0.8 + Math.random(), amp: 1.5, phase: i });
      }

      // 中央の紫の召喚円
      const sigil = new THREE.Mesh(
        new THREE.RingGeometry(18, 20, 48),
        new THREE.MeshBasicMaterial({ color: 0xb042ff, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
      );
      sigil.rotation.x = -Math.PI / 2;
      sigil.position.y = 0.08;
      group.add(sigil);

      this.createParticles(group, 450, 0xc973ff, 0.65, 2.8, 'swirl');
    },

    // 共通パーティクルシステム
    createParticles(group, count, color, size, speed, mode) {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 180;
        positions[i * 3 + 1] = Math.random() * 65;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 180;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.78 });
      const points = new THREE.Points(geo, mat);
      group.add(points);
      this.particleSystem = { points, speed, mode, count };
    },

    // 毎フレーム更新（天候・落雷・浮かぶオブジェクト）
    update(dt, stageIndex) {
      this.ambientTime += dt;

      for (const obj of this.dynamicObjects) {
        if (obj.type === 'bob') {
          obj.mesh.position.y = obj.baseY + Math.sin(this.ambientTime * obj.speed + obj.phase) * obj.amp;
        } else if (obj.type === 'spin') {
          obj.mesh.rotation.y += dt * obj.speed;
          obj.mesh.rotation.x += dt * obj.speed * 0.5;
        } else if (obj.type === 'doorGlow') {
          obj.mesh.material.opacity = obj.baseOpacity + Math.sin(this.ambientTime * 3.0) * 0.18;
          obj.light.intensity = 2.2 + Math.sin(this.ambientTime * 3.0) * 0.6;
        }
      }

      // ステージ1のランダム落雷
      if (stageIndex === 1 && this.lightningLight && this.lightningBolt) {
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = 1.8 + Math.random() * 2.8;
          const x = (Math.random() - 0.5) * 110;
          const z = (Math.random() - 0.5) * 110;
          this.lightningBolt.position.set(x, 60, z);
          this.lightningLight.position.set(x, 60, z);
          this.lightningBolt.material.opacity = 1.0;
          this.lightningLight.intensity = 8.0;
        } else {
          this.lightningBolt.material.opacity = Math.max(0, this.lightningBolt.material.opacity - dt * 5.0);
          this.lightningLight.intensity = Math.max(0, this.lightningLight.intensity - dt * 28.0);
        }
      }

      // パーティクル更新
      if (this.particleSystem) {
        const { points, speed, mode, count } = this.particleSystem;
        const pos = points.geometry.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const idx = i * 3;
          if (mode === 'rain') {
            pos[idx + 1] -= speed * dt;
            if (pos[idx + 1] < 0) pos[idx + 1] = 65;
          } else if (mode === 'rise') {
            pos[idx + 1] += speed * dt;
            if (pos[idx + 1] > 65) pos[idx + 1] = 0;
          } else if (mode === 'swirl') {
            const x = pos[idx];
            const z = pos[idx + 2];
            const angle = dt * 0.35;
            pos[idx] = x * Math.cos(angle) - z * Math.sin(angle);
            pos[idx + 2] = x * Math.sin(angle) + z * Math.cos(angle);
            pos[idx + 1] += Math.sin(this.ambientTime + i) * dt * 1.2;
          }
        }
        points.geometry.attributes.position.needsUpdate = true;
      }
    }
  };

  window.StageBuilder = StageBuilder;
})();
