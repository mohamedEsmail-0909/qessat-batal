// رحلة الفارس 3D: اجري في الصحراء واعدّي من البوابة اللي فيها الإجابة الصحيحة (Three.js بيتحمل لما اللاعب يفتح اللعبة بس)
(function () {
    var Q = window.QBG; if (!Q) return;
    var URL3 = "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";
    var LANES = [-3, 0, 3];

    function loadThree(ok, fail) {
        if (window.THREE) return ok();
        var s = document.createElement("script"); s.src = URL3; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
    }

    Q.register("game3d", "رحلة الفارس 3D", "اجري بفارسك في الصحراء واعدّي من البوابة الصحيحة", function (l) {
        Q.setView('<div class="gm-card gm-setup"><h2 class="gm-h">رحلة الفارس</h2><p class="gm-sub">جاري تحميل اللعبة...</p></div>');
        var dead = false; Q.cleanup = function () { dead = true; };
        loadThree(function () { if (!dead) start(l); }, function () {
            if (dead) return;
            Q.setView('<div class="gm-card gm-setup"><h2 class="gm-h">مش قادر أحمّل اللعبة</h2><p class="gm-sub">اتأكد من النت وجرّب تاني.</p><div class="gm-row"><button class="gm-btn" data-act="play" data-g="game3d" data-l="' + l + '">جرّب تاني</button><button class="gm-ghost" data-act="game" data-g="game3d">رجوع</button></div></div>');
        });
    });

    function tex(T, text, bg, fg) {
        var c = document.createElement("canvas"); c.width = 512; c.height = 300;
        var x = c.getContext("2d");
        x.fillStyle = bg; x.beginPath();
        if (x.roundRect) x.roundRect(6, 6, 500, 288, 34); else x.rect(6, 6, 500, 288);
        x.fill(); x.lineWidth = 8; x.strokeStyle = "#e0b85a"; x.stroke();
        x.fillStyle = fg; x.font = "800 50px Tajawal, Tahoma, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl";
        var words = String(text).split(" "), lines = [], cur = "";
        words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (cur && x.measureText(t).width > 440) { lines.push(cur); cur = w; } else cur = t; });
        lines.push(cur);
        var y0 = 150 - (lines.length - 1) * 31;
        lines.forEach(function (ln, i) { x.fillText(ln, 256, y0 + i * 62); });
        var t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
    }

    function start(l) {
        var T = window.THREE, p = Q.player();
        var speed = { easy: 8, medium: 11, hard: 14 }[l];
        var READ = Q.g3read || { easy: 8, medium: 7, hard: 6 }[l];
        var pool = Q.shuffle(window.QB_QUESTIONS[l]).slice(0, 8), N = pool.length;
        var dark = document.body.classList.contains("dark");
        var C = dark ? { sky: 0x0b1a26, sand: 0x6b5a3a, dune: 0x594a30, path: 0x4d412a, sun: 0xdfe6f0, hemi: 0x8aa0c0, dir: 0xbcd0ff } : { sky: 0xf3d9a4, sand: 0xe3c07a, dune: 0xd2a95d, path: 0xc79f58, sun: 0xfff2c2, hemi: 0xfff1d6, dir: 0xffffff };

        Q.setView('<div class="gm-card"><div class="gm-top"><span id="g3-sc">صح: 0</span><span id="g3-n"></span></div><div class="gm-q" id="g3-q" style="font-size:24px;margin-bottom:10px"></div><div class="g3-opts" id="g3-o"></div><div class="g3-wrap" id="g3-wrap"></div><div class="g3-ctl"><button class="gm-btn" data-act="g3move" data-d="-1">◀ شمال</button><button class="gm-btn" data-act="g3move" data-d="1">يمين ▶</button></div><p class="gm-sub" style="text-align:center;margin:10px 0 0">حرّك الفارس بالأسهم أو A / D أو اسحب بإصبعك، وعدّي من البوابة اللي فيها الإجابة الصحيحة</p><div class="gm-msg" id="gm-msg" aria-live="polite"></div><div class="gm-row"><button class="gm-ghost" data-act="game" data-g="game3d">خروج</button></div></div>');
        var wrap = document.getElementById("g3-wrap"), renderer;
        try { renderer = new T.WebGLRenderer({ antialias: true }); }
        catch (e) { wrap.innerHTML = '<p class="g3-load">جهازك مش بيدعم الـ3D. جرّب لعبة تانية.</p>'; return; }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.appendChild(renderer.domElement);

        var scene = new T.Scene(); scene.background = new T.Color(C.sky); scene.fog = new T.Fog(C.sky, 35, 140);
        var camera = new T.PerspectiveCamera(58, 1.6, .1, 300);
        scene.add(new T.HemisphereLight(C.hemi, C.sand, .95));
        var dl = new T.DirectionalLight(C.dir, .9); dl.position.set(-10, 20, 10); scene.add(dl);
        var M = function (c) { return new T.MeshPhongMaterial({ color: c, flatShading: true, shininess: 4 }); };
        var add = function (g, m, x, y, z, par) { var o = new T.Mesh(g, m); o.position.set(x, y, z); (par || scene).add(o); return o; };

        var ground = add(new T.PlaneGeometry(500, 500), M(C.sand), 0, 0, -100); ground.rotation.x = -Math.PI / 2;
        var path = add(new T.PlaneGeometry(10.5, 500), M(C.path), 0, .02, -100); path.rotation.x = -Math.PI / 2;
        add(new T.SphereGeometry(dark ? 5 : 9, 24, 16), new T.MeshBasicMaterial({ color: C.sun, fog: false }), 40, 38, -170);
        if (dark) {
            var sp = []; for (var i = 0; i < 260; i++) { var a = Math.random() * 6.28, h = .15 + Math.random() * .85; sp.push(Math.cos(a) * 200 * h, 20 + Math.random() * 120, -Math.abs(Math.sin(a)) * 200 - 40); }
            var sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
            scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: false, fog: false })));
        }
        var moving = [], range = 180, rnd = function (a, b) { return a + Math.random() * (b - a); };
        function recyc(o, minX, maxX) { o.userData = { minX: minX, maxX: maxX }; moving.push(o); }
        for (i = 0; i < 18; i++) { var d = add(new T.SphereGeometry(1, 14, 8), M(C.dune), (i % 2 ? 1 : -1) * rnd(16, 55), -1, -rnd(0, range)); d.scale.set(rnd(10, 22), rnd(3, 7), rnd(10, 20)); recyc(d, 16, 55); }
        for (i = 0; i < 12; i++) {
            var g = new T.Group(); g.position.set((i % 2 ? 1 : -1) * rnd(7, 13), 0, -rnd(0, range)); scene.add(g);
            add(new T.CylinderGeometry(.18, .28, 5, 6), M(0x7a5230), 0, 2.5, 0, g);
            for (var k = 0; k < 6; k++) { var lf = add(new T.BoxGeometry(.5, .06, 3), M(0x2f8a4a), 0, 5, 0, g); lf.geometry.translate(0, 0, -1.5); lf.rotation.y = k * 1.047; lf.rotation.x = .35; }
            recyc(g, 7, 13);
        }
        for (i = 0; i < 10; i++) { var r = add(new T.DodecahedronGeometry(rnd(.5, 1.3)), M(0x9b8a6a), (i % 2 ? 1 : -1) * rnd(6.5, 20), .3, -rnd(0, range)); recyc(r, 6.5, 20); }
        if (!dark) for (i = 0; i < 7; i++) { var cl = add(new T.SphereGeometry(1, 10, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, fog: false }), rnd(-60, 60), rnd(28, 40), -rnd(40, range)); cl.scale.set(rnd(6, 12), 1.4, rnd(3, 5)); cl.userData = { cloud: 1 }; moving.push(cl); }
        var dashes = []; for (i = 0; i < 24; i++) [-1.5, 1.5].forEach(function (x) { var db = add(new T.BoxGeometry(.2, .03, 2.2), new T.MeshBasicMaterial({ color: 0xf4ecd8 }), x, .05, -i * 8); dashes.push(db); });

        // الفارس
        var rider = new T.Group(); scene.add(rider);
        var brown = M(0x7a4a24), dk = M(0x3a2414), legs = [];
        add(new T.BoxGeometry(1, 1, 2.4), brown, 0, 1.6, 0, rider);
        var neck = add(new T.BoxGeometry(.5, 1.1, .55), brown, 0, 2.35, -1.1, rider); neck.rotation.x = -.5;
        add(new T.BoxGeometry(.5, .55, 1), brown, 0, 2.95, -1.75, rider);
        var tail = add(new T.BoxGeometry(.2, .9, .2), dk, 0, 1.85, 1.3, rider); tail.rotation.x = .6;
        [[-.35, -.9], [.35, -.9], [-.35, .9], [.35, .9]].forEach(function (q) { var lg = new T.Group(); lg.position.set(q[0], 1.1, q[1]); rider.add(lg); add(new T.BoxGeometry(.28, 1.1, .28), dk, 0, -.55, 0, lg); legs.push(lg); });
        add(new T.CylinderGeometry(.35, .45, 1.1, 8), M(0xc9a24b), 0, 2.7, .1, rider);
        add(new T.SphereGeometry(.3, 10, 8), M(0xf6c9a0), 0, 3.5, .1, rider);
        var tb = add(new T.SphereGeometry(.36, 10, 8), M(0xffffff), 0, 3.72, .1, rider); tb.scale.y = .7;
        add(new T.CylinderGeometry(.04, .04, 2.4, 5), M(0x5a4a2a), 0, 4, .75, rider);
        var flag = add(new T.PlaneGeometry(1.4, .8), new T.MeshBasicMaterial({ color: 0x1f7a4d, side: T.DoubleSide }), 0, 4.9, 1.45, rider); flag.rotation.y = Math.PI / 2;

        // الحالة
        var S = { lane: 1, qi: 0, score: 0, gate: null, t: 0, over: false, sparks: [], raf: 0, last: 0, stopped: false };
        var optsEl = document.getElementById("g3-o"), msg = document.getElementById("gm-msg");

        function spawn() {
            var q = pool[S.qi], opts = Q.shuffle([q[1]].concat(q[2]).slice(0, 3));
            var gt = new T.Group(); gt.position.z = -speed * READ; scene.add(gt);
            var gold = M(0xe0b85a);
            [-4.5, -1.5, 1.5, 4.5].forEach(function (x) { add(new T.CylinderGeometry(.2, .22, 4.4, 8), gold, x, 2.2, 0, gt); });
            add(new T.BoxGeometry(10.4, .45, .45), gold, 0, 4.4, 0, gt);
            var panels = opts.map(function (o, k) { return add(new T.PlaneGeometry(2.8, 1.65), new T.MeshBasicMaterial({ map: tex(T, o, "#17352b", "#f4ecd8"), transparent: true }), LANES[k], 2.6, .1, gt); });
            S.gate = { g: gt, opts: opts, ok: opts.indexOf(q[1]), panels: panels, done: false };
            document.getElementById("g3-q").textContent = q[0];
            document.getElementById("g3-n").textContent = "السؤال " + (S.qi + 1) + " من " + N;
            optsEl.innerHTML = opts.map(function (o, k) { return '<div class="g3-o" data-k="' + k + '">' + Q.esc(o) + '</div>'; }).join("");
            mark();
        }
        function mark() { Array.prototype.forEach.call(optsEl.children, function (e, k) { e.classList.toggle("on", k === S.lane); }); }
        function burst(ok) {
            for (var n = 0; n < 16; n++) {
                var sp = add(new T.SphereGeometry(.14, 6, 5), new T.MeshBasicMaterial({ color: ok ? 0x66ff99 : 0xff6a5a }), rider.position.x, 3.5, 0);
                sp.userData = { vx: rnd(-4, 4), vy: rnd(3, 8), vz: rnd(-6, 2), life: 1 }; S.sparks.push(sp);
            }
        }
        function resolve() {
            var gt = S.gate; gt.done = true;
            var lane = Math.max(0, Math.min(2, Math.round(rider.position.x / 3) + 1)), ok = lane === gt.ok;
            gt.panels[gt.ok].material.color.set(0x66ff99);
            if (!ok) gt.panels[lane].material.color.set(0xff6a5a);
            if (ok) S.score++;
            msg.textContent = ok ? "صح، بارك الله فيك!" : "الإجابة الصحيحة: " + gt.opts[gt.ok];
            document.getElementById("g3-sc").textContent = "صح: " + S.score;
            burst(ok); S.shake = ok ? 0 : .5;
            S.qi++;
            Q.later(function () {
                msg.textContent = "";
                if (S.qi < N) spawn();
                else { var x = S.score / N; S.over = true; Q.finish("game3d", l, x >= .9 ? 3 : x >= .7 ? 2 : x >= .4 ? 1 : 0, "عدّيت من البوابة الصحيحة " + S.score + " من " + N); }
            }, 1500);
        }
        function size() {
            var w = wrap.clientWidth || 800, h = wrap.clientHeight || 500;
            renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < 1 ? 72 : 58; camera.updateProjectionMatrix();
        }
        function update(dt) {
            S.t += dt; var dz = speed * dt;
            moving.forEach(function (o) {
                if (o.userData.cloud) { o.position.x += dt * 1.5; if (o.position.x > 70) o.position.x = -70; return; }
                o.position.z += dz;
                if (o.position.z > 14) { o.position.z -= range; var u = o.userData, sx = Math.random() < .5 ? -1 : 1; o.position.x = sx * rnd(u.minX, u.maxX); }
            });
            dashes.forEach(function (d) { d.position.z += dz; if (d.position.z > 12) d.position.z -= 192; });
            var tx = LANES[S.lane]; rider.position.x += (tx - rider.position.x) * Math.min(1, dt * 10);
            rider.rotation.z = (rider.position.x - tx) * .06;
            rider.position.y = Math.abs(Math.sin(S.t * 10)) * .14;
            legs.forEach(function (lg, k) { lg.rotation.x = Math.sin(S.t * 10 + (k % 2 ? 0 : 3.14) + (k > 1 ? .8 : 0)) * .6; });
            flag.rotation.z = Math.sin(S.t * 8) * .15; flag.scale.x = 1 + Math.sin(S.t * 8) * .08;
            S.shake = Math.max(0, (S.shake || 0) - dt);
            camera.position.set(rider.position.x * .4 + (S.shake ? rnd(-.15, .15) : 0), 5.4, 8.6); camera.lookAt(rider.position.x * .25, 1.8, -12);
            var gt = S.gate;
            if (gt) { gt.g.position.z += dz; if (!gt.done && gt.g.position.z >= 0) resolve(); if (gt.g.position.z > 16) { scene.remove(gt.g); S.gate = gt.done && S.qi < N ? null : S.gate; if (S.gate === gt) S.gate = null; } }
            S.sparks = S.sparks.filter(function (sp) {
                var u = sp.userData; u.life -= dt * 1.1; u.vy -= 14 * dt;
                sp.position.x += u.vx * dt; sp.position.y += u.vy * dt; sp.position.z += (u.vz + speed) * dt;
                if (u.life <= 0 || sp.position.y < 0) { scene.remove(sp); return false; } return true;
            });
        }
        function frame(now) {
            if (S.stopped) return;
            S.raf = requestAnimationFrame(frame);
            var dt = Math.min(.05, S.last ? (now - S.last) / 1000 : .016); S.last = now;
            if (!S.over) update(dt);
            renderer.render(scene, camera);
        }
        function move(d) { S.lane = Math.max(0, Math.min(2, S.lane + d)); mark(); }
        function onKey(e) {
            var c = e.code;
            if (c === "ArrowLeft" || c === "KeyA") { e.preventDefault(); move(-1); }
            else if (c === "ArrowRight" || c === "KeyD") { e.preventDefault(); move(1); }
        }
        var sx = null;
        function down(e) { sx = e.clientX; }
        function up(e) {
            if (sx === null) return; var dx = e.clientX - sx; sx = null;
            if (Math.abs(dx) > 30) move(dx > 0 ? 1 : -1);
            else { var r = renderer.domElement.getBoundingClientRect(); move(e.clientX < r.left + r.width / 2 ? -1 : 1); }
        }
        Q.acts.g3move = function (d) { move(+d("d")); };
        document.addEventListener("keydown", onKey);
        var cv = renderer.domElement; cv.addEventListener("pointerdown", down); cv.addEventListener("pointerup", up);
        window.addEventListener("resize", size);
        Q.cleanup = function () {
            S.stopped = true; cancelAnimationFrame(S.raf);
            document.removeEventListener("keydown", onKey); window.removeEventListener("resize", size);
            try { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
        };
        size(); spawn(); S.raf = requestAnimationFrame(frame);
    }
})();
