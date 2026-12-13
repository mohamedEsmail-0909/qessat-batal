// فارس الصحراء (لاعب أو لاعبين) + خمّن الاسم
(function () {
    var Q = window.QBG; if (!Q) return;

    // ---------- فارس الصحراء ----------
    function modes(l) {
        Q.setView('<div class="gm-card gm-setup"><h2 class="gm-h">فارس الصحراء</h2><p class="gm-sub">اقفز فوق الصخور واجمع أكبر عدد. اختار طريقة اللعب</p><div class="gm-row"><button class="gm-btn" data-act="run" data-n="1" data-l="' + l + '">لاعب واحد</button><button class="gm-btn" data-act="run" data-n="2" data-l="' + l + '">لاعبين</button><button class="gm-ghost" data-act="game" data-g="runner">رجوع</button></div></div>');
    }
    Q.register("runner", "فارس الصحراء", "اركب وقفز، لوحدك أو مع صاحبك", modes);
    Q.acts.run = function (d) { runner(d("l"), +d("n")); };

    function runner(l, N) {
        var W = 800, H = 190, gy = H - 38, rx = 90, SZ = 36;
        var css = getComputedStyle(document.body);
        var col = function (v, f) { return (css.getPropertyValue(v) || f).trim() || f; };
        var gold = col("--gold", "#8a5a12"), bg = col("--bg", "#f5ecd9"), line = col("--line", "#dccfae"), tx = col("--tx", "#17352b");
        var base = { easy: 4.2, medium: 5.6, hard: 7 }[l], gap0 = 330;
        var lanes = [];
        for (var i = 0; i < N; i++) lanes.push({ y: 0, vy: 0, alive: true, score: 0, obs: [], gap: 200 });
        var keys = N === 1 ? 'اضغط على الشاشة أو ↑ أو مسافة للقفز' : 'اللاعب 1 (تحت): السهم ↑ أو اضغط على المسار · اللاعب 2 (فوق): حرف W أو اضغط على المسار';
        Q.setView('<div class="gm-card"><div class="gm-top"><span id="gm-sc"></span><span>' + keys + '</span></div><canvas id="gm-cv" class="gm-cv" width="' + W + '" height="' + (H * N) + '" aria-label="لعبة فارس الصحراء"></canvas><div class="gm-row"><button class="gm-ghost" data-act="game" data-g="runner">خروج</button></div></div>');
        var cv = document.getElementById("gm-cv"), ctx = cv.getContext("2d"), raf = 0, last = 0, speed = base, over = false, stopped = false;
        function jump(k) { var L = lanes[k]; if (L && L.alive && L.y === 0) L.vy = 13; }
        function onKey(e) {
            var c = e.code;
            if (N === 1) { if (c === "ArrowUp" || c === "Space" || c === "KeyW") { e.preventDefault(); jump(0); } }
            else { if (c === "ArrowUp") { e.preventDefault(); jump(1); } else if (c === "KeyW") jump(0); }
        }
        function onTap(e) { var r = cv.getBoundingClientRect(); var k = N === 1 ? 0 : ((e.clientY - r.top) / r.height < .5 ? 0 : 1); jump(k); e.preventDefault(); }
        document.addEventListener("keydown", onKey); cv.addEventListener("pointerdown", onTap);
        Q.cleanup = function () { stopped = true; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); };

        function step(dt) {
            speed += .0009 * dt;
            lanes.forEach(function (L) {
                if (!L.alive) return;
                L.vy -= .75 * dt; L.y += L.vy * dt; if (L.y <= 0) { L.y = 0; L.vy = 0; }
                L.gap -= speed * dt;
                if (L.gap <= 0) { L.obs.push({ x: W + 10, w: 22 + Math.random() * 14, h: 26 + Math.random() * 22, ok: false }); L.gap = gap0 + Math.random() * 240; }
                L.obs.forEach(function (o) {
                    o.x -= speed * dt;
                    if (!o.ok && o.x + o.w < rx) { o.ok = true; L.score++; }
                    if (rx + 30 > o.x && rx + 6 < o.x + o.w && L.y < o.h - 4) L.alive = false;
                });
                L.obs = L.obs.filter(function (o) { return o.x > -60; });
            });
            if (!over && lanes.every(function (L) { return !L.alive; })) { over = true; setTimeout(end, 900); }
        }
        function draw(t) {
            ctx.clearRect(0, 0, W, H * N);
            lanes.forEach(function (L, k) {
                var oy = k * H;
                ctx.fillStyle = bg; ctx.fillRect(0, oy, W, H);
                ctx.fillStyle = line; ctx.beginPath(); ctx.arc(690, oy + 50, 26, 0, 7); ctx.fill();
                ctx.beginPath(); ctx.moveTo(0, oy + gy); ctx.quadraticCurveTo(200, oy + gy - 46, 400, oy + gy - 6); ctx.quadraticCurveTo(600, oy + gy - 52, 800, oy + gy - 10); ctx.lineTo(800, oy + gy); ctx.fill();
                ctx.fillStyle = gold; ctx.fillRect(0, oy + gy, W, 3);
                L.obs.forEach(function (o) { ctx.fillStyle = tx; ctx.beginPath(); ctx.moveTo(o.x, oy + gy); ctx.lineTo(o.x + o.w * .2, oy + gy - o.h); ctx.lineTo(o.x + o.w * .8, oy + gy - o.h * .8); ctx.lineTo(o.x + o.w, oy + gy); ctx.fill(); });
                var by = oy + gy - L.y, run = L.alive ? Math.sin(t / 70) * 3 : 0;
                ctx.globalAlpha = L.alive ? 1 : .35; ctx.fillStyle = gold;
                ctx.fillRect(rx, by - 24 - (L.alive ? 0 : 0), SZ, 18);
                ctx.fillRect(rx + 24, by - 36, 12, 14); ctx.fillRect(rx + 4, by - 6, 6, 6 + run * .3); ctx.fillRect(rx + 26, by - 6, 6, 6 - run * .3);
                ctx.fillStyle = tx; ctx.beginPath(); ctx.arc(rx + 14, by - 32, 7, 0, 7); ctx.fill(); ctx.fillRect(rx + 8, by - 28, 12, 6);
                ctx.globalAlpha = 1; ctx.fillStyle = tx; ctx.font = "700 18px Tajawal, sans-serif"; ctx.textAlign = "left";
                ctx.fillText((N === 1 ? "" : "لاعب " + (N - k) + ": ") + L.score + (L.alive ? "" : "  خلصت"), 14, oy + 26);
                if (k) { ctx.fillStyle = gold; ctx.fillRect(0, oy, W, 2); }
            });
            document.getElementById("gm-sc").textContent = N === 1 ? "الصخور: " + lanes[0].score : "لاعب 1: " + lanes[1].score + " · لاعب 2: " + lanes[0].score;
        }
        function loop(now) {
            if (stopped) return;
            var dt = last ? Math.min(2, (now - last) / 16.67) : 1; last = now;
            if (!over) step(dt); draw(now); raf = requestAnimationFrame(loop);
        }
        function end() {
            if (stopped) return;
            var th = { easy: [5, 10, 15], medium: [8, 14, 20], hard: [10, 18, 25] }[l], best = Math.max.apply(null, lanes.map(function (L) { return L.score; }));
            var n = best >= th[2] ? 3 : best >= th[1] ? 2 : best >= th[0] ? 1 : 0, text;
            if (N === 1) text = "قفزت فوق " + best + " صخرة";
            else { var a = lanes[1].score, b = lanes[0].score; text = a === b ? "تعادل! كل واحد " + a : (a > b ? "فاز اللاعب 1" : "فاز اللاعب 2") + " (" + a + " مقابل " + b + ")"; }
            Q.finish("runner", l, n, text);
        }
        raf = requestAnimationFrame(loop);
    }

    // ---------- خمّن الاسم ----------
    var W = {
        easy: [["بلال", "أول مؤذن في الإسلام"], ["عمر", "الفاروق"], ["علي", "رابع الخلفاء الراشدين"], ["خالد", "سيف الله المسلول"], ["حمزة", "أسد الله وعمّ النبي ﷺ"], ["زيد", "الصحابي الوحيد الذي ذُكر اسمه في القرآن"]],
        medium: [["عثمان", "ذو النورين"], ["الزبير", "حواريّ النبي ﷺ"], ["مصعب", "أول سفير للإسلام إلى المدينة"], ["سلمان", "صاحب فكرة حفر الخندق"], ["طلحة", "شُلّت يده وهو يحمي النبي ﷺ يوم أحد"], ["سعيد", "أحد العشرة المبشرين بالجنة وزوج فاطمة بنت الخطاب"]],
        hard: [["أبو عبيدة", "أمين هذه الأمة"], ["عبد الرحمن", "من العشرة المبشرين بالجنة وكان من أغنى الصحابة"], ["أبو هريرة", "أكثر الصحابة رواية للحديث"], ["خديجة", "أول من آمن بالنبي ﷺ"], ["عائشة", "أم المؤمنين بنت أبي بكر"], ["أنس", "خادم النبي ﷺ"]]
    };
    var KB = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");
    function norm(c) { return c.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه"); }
    Q.register("word", "خمّن الاسم", "خمّن اسم الصحابي من التلميح", function (l) {
        var words = Q.shuffle(W[l]).slice(0, 4), lives = { easy: 8, medium: 6, hard: 5 }[l];
        var S = { i: 0, solved: 0, wrong: 0, w: null, got: {}, hp: 0 };
        function show() {
            var w = words[S.i]; S.w = w; S.got = {}; S.hp = lives;
            Q.setView('<div class="gm-card"><div class="gm-top"><span>الكلمة ' + (S.i + 1) + ' من ' + words.length + '</span><span id="gm-hp"></span></div><div class="gm-bar"><i style="width:' + (S.i / words.length * 100) + '%"></i></div><p class="gm-sub">التلميح: ' + Q.esc(w[1]) + '</p><div class="gm-word" id="gm-word"></div><div class="gm-kb" id="gm-kb">' + KB.map(function (k) { return '<button class="gm-key" data-act="key" data-k="' + k + '">' + k + '</button>'; }).join("") + '</div><div class="gm-msg" id="gm-msg" aria-live="polite"></div><div class="gm-row"><button class="gm-ghost" data-act="game" data-g="word">خروج</button></div></div>');
            paint();
        }
        function done() { return S.w[0].split("").every(function (c) { return c === " " || S.got[norm(c)]; }); }
        function paint() {
            document.getElementById("gm-word").innerHTML = S.w[0].split("").map(function (c) { return c === " " ? '<span class="gm-sp"></span>' : '<span class="gm-wl">' + (S.got[norm(c)] || S.hp <= 0 ? c : "") + '</span>'; }).join("");
            document.getElementById("gm-hp").textContent = "♥".repeat(S.hp) + "♡".repeat(lives - S.hp);
        }
        function next() {
            S.i++;
            if (S.i < words.length) show();
            else Q.finish("word", l, S.solved === 4 && S.wrong <= 3 ? 3 : S.solved >= 3 ? 2 : S.solved >= 1 ? 1 : 0, "عرفت " + S.solved + " من " + words.length);
        }
        Q.acts.key = function (d, t) {
            if (t.disabled || S.hp <= 0 || done()) return;
            var k = norm(d("k")), hit = S.w[0].split("").some(function (c) { return norm(c) === k; });
            t.disabled = true; t.classList.add(hit ? "gm-ok" : "gm-no");
            if (hit) S.got[k] = true; else { S.hp--; S.wrong++; }
            paint();
            if (done() || S.hp <= 0) {
                if (done()) S.solved++;
                Array.prototype.forEach.call(document.querySelectorAll(".gm-key"), function (b) { b.disabled = true; });
                document.getElementById("gm-msg").textContent = done() ? "أحسنت! الاسم: " + S.w[0] : "الاسم هو: " + S.w[0];
                Q.later(next, done() ? 1300 : 2200);
            }
        };
        show();
    });
})();
