// ألعاب قصة بطل: اللاعب واسمه ونجومه محفوظين على جهازه بس
(function () {
    var root = document.getElementById("game-root");
    if (!root || !window.QB_QUESTIONS) return;

    var KEY = "qb-player-v1", PER = 4, C = 276.46;
    var LV = [["easy", "سهل", "للصغار"], ["medium", "متوسط", "للجميع"], ["hard", "صعب", "للأبطال"]];
    var SOON = [["لعبة 3D", "مغامرة ثلاثية الأبعاد"]];
    var p = load(), pick = "boy", timer = null, run = null;
    var Q = window.QBG = { root: root, LV: LV, games: [], play: {}, acts: {}, cleanup: null };

    function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.name) return v; } catch (e) {} return null; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function stars(g, l) { return (p.stars[g] && p.stars[g][l]) || 0; }
    function total() { var t = 0; for (var g in p.stars) for (var l in p.stars[g]) t += p.stars[g][l]; return t; }
    function str(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }
    function setView(h) {
        clearTimeout(timer);
        if (Q.cleanup) { Q.cleanup(); Q.cleanup = null; }
        root.innerHTML = h;
        window.setTimeout(function () {
            Array.prototype.forEach.call(root.querySelectorAll(".gm-rf[data-to]"), function (c) { c.style.strokeDashoffset = c.getAttribute("data-to"); });
        }, 80);
    }
    Q.register = function (id, name, desc, fn) { Q.games.push([id, name, desc]); Q.play[id] = fn; };
    Q.esc = esc; Q.shuffle = shuffle; Q.str = str; Q.setView = setView; Q.player = function () { return p; };
    Q.later = function (f, ms) { timer = setTimeout(f, ms); };

    // الدايرة: بتتملي كل ما اللاعب يجمع نجوم
    function ring(frac, label, from, cls) {
        var start = from == null ? 1 : 1 - from;
        return '<svg class="gm-ring ' + (cls || "") + '" viewBox="0 0 100 100" aria-hidden="true"><circle class="gm-rb" cx="50" cy="50" r="44"/><circle class="gm-rf" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" style="stroke-dasharray:' + C + ';stroke-dashoffset:' + (C * start) + '" data-to="' + (C * (1 - frac)) + '"/><text class="gm-rt" x="50" y="63" text-anchor="middle">' + label + '</text></svg>';
    }

    function av(kind) {
        var face = '<circle cx="39" cy="58" r="3.5" fill="#222"/><circle cx="61" cy="58" r="3.5" fill="#222"/><path d="M40 70q10 9 20 0" stroke="#a5532f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="31" cy="66" r="4" fill="#f4a68a" opacity=".6"/><circle cx="69" cy="66" r="4" fill="#f4a68a" opacity=".6"/>';
        if (kind === "girl") return '<svg viewBox="0 0 100 100" role="img" aria-label="بنت"><path d="M50 12c-26 0-36 18-36 42 0 22 11 36 36 36s36-14 36-36c0-24-10-42-36-42z" fill="#2a8f7b"/><ellipse cx="50" cy="57" rx="25" ry="27" fill="#f6c9a0"/>' + face + '</svg>';
        return '<svg viewBox="0 0 100 100" role="img" aria-label="ولد"><circle cx="50" cy="58" r="30" fill="#f6c9a0"/><path d="M21 50a29 29 0 0 1 58 0z" fill="#fff" stroke="#c9b27a" stroke-width="2"/>' + face + '</svg>';
    }

    function setup() {
        pick = p ? p.avatar : "boy";
        setView('<div class="gm-card gm-setup"><h2 class="gm-h">' + (p ? "تعديل بياناتك" : "أهلًا بك في ألعاب قصة بطل") + '</h2><label for="gm-name">اكتب اسمك</label><input id="gm-name" maxlength="20" autocomplete="off" value="' + (p ? esc(p.name) : "") + '"><div class="gm-row"><button class="gm-av' + (pick === "boy" ? " gm-on" : "") + '" data-act="pick" data-v="boy" aria-label="ولد">' + av("boy") + '</button><button class="gm-av' + (pick === "girl" ? " gm-on" : "") + '" data-act="pick" data-v="girl" aria-label="بنت">' + av("girl") + '</button></div><div class="gm-row"><button class="gm-btn" data-act="start">' + (p ? "حفظ" : "ابدأ اللعب") + '</button>' + (p ? '<button class="gm-ghost" data-act="hub">رجوع</button>' : "") + '</div></div>');
    }

    function hub() {
        var t = total(), lv = Math.floor(t / PER) + 1, left = PER - (t % PER);
        var h = '<div class="gm-card gm-me">' + ring((t % PER) / PER, lv) + '<div class="gm-av">' + av(p.avatar) + '</div><div><b>أهلًا يا ' + esc(p.name) + '</b><span class="gm-sub" style="display:block;margin:0">المستوى ' + lv + ' · باقي ' + left + ' نجمة للمستوى الجاي</span></div><button class="gm-ghost" data-act="edit" style="margin-inline-start:auto">تعديل الاسم</button></div>';
        h += '<h2 class="gm-h">ألعاب المعرفة</h2><div class="gm-grid">';
        Q.games.forEach(function (g) { h += '<button class="gm-game" data-act="game" data-g="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[2] + '</span></button>'; });
        SOON.forEach(function (g) { h += '<div class="gm-game gm-soon"><b>' + g[0] + ' <small>(قريبًا)</small></b><span>' + g[1] + '</span></div>'; });
        setView(h + '</div>');
    }

    function levels(g) {
        var name = Q.games.filter(function (x) { return x[0] === g; })[0][1];
        var h = '<div class="gm-card"><h2 class="gm-h">' + name + '</h2><p class="gm-sub">اختار المستوى</p><div class="gm-grid">';
        LV.forEach(function (l, i) {
            var s = stars(g, l[0]);
            h += '<button class="gm-game gm-lv" data-act="play" data-g="' + g + '" data-l="' + l[0] + '">' + ring(s / 3, (i + 1)) + '<b>' + l[1] + '</b><span>' + l[2] + '</span><span class="gm-stars">' + str(s) + '</span></button>';
        });
        setView(h + '</div><div class="gm-row"><button class="gm-ghost" data-act="hub">رجوع للألعاب</button></div></div>');
    }

    // شاشة النتيجة: النجوم بتطلع واحدة واحدة والدايرة بتتملي
    function finish(g, l, n, text) {
        var before = total();
        p.stars[g] = p.stars[g] || {};
        if (n > (p.stars[g][l] || 0)) p.stars[g][l] = n;
        save();
        var after = total(), up = Math.floor(after / PER) > Math.floor(before / PER);
        var oldLv = Math.floor(before / PER) + 1, newLv = Math.floor(after / PER) + 1;
        var from = (before % PER) / PER, to = up ? 1 : (after % PER) / PER;
        var s = ""; for (var i = 0; i < 3; i++) s += '<i class="gm-pop' + (i < n ? " gm-lit" : "") + '" style="animation-delay:' + (i * .25 + .2) + 's">★</i>';
        setView('<div class="gm-card gm-setup"><h2 class="gm-h">' + (n >= 2 ? "أحسنت يا " + esc(p.name) + "!" : "محاولة حلوة يا " + esc(p.name)) + '</h2><div class="gm-big">' + s + '</div><p class="gm-sub">' + text + '</p><div class="gm-lvbox" id="gm-lvbox">' + ring(to, oldLv, from) + '<span id="gm-lvt" class="gm-sub">المستوى ' + oldLv + '</span></div><div class="gm-row"><button class="gm-btn" data-act="play" data-g="' + g + '" data-l="' + l + '">العب تاني</button><button class="gm-ghost" data-act="game" data-g="' + g + '">المستويات</button><button class="gm-ghost" data-act="hub">الألعاب</button></div></div>');
        if (up) timer = setTimeout(function () {
            var box = document.getElementById("gm-lvbox"); if (!box) return;
            box.innerHTML = ring((after % PER) / PER, newLv, 0, "gm-spin") + '<span class="gm-sub"><b>مستوى جديد!</b> المستوى ' + newLv + '</span>';
            setTimeout(function () { Array.prototype.forEach.call(root.querySelectorAll(".gm-rf[data-to]"), function (c) { c.style.strokeDashoffset = c.getAttribute("data-to"); }); }, 80);
        }, 1500);
    }
    Q.finish = finish;

    // ---------- لعبة الأسئلة ----------
    function quiz(l) { run = { i: 0, score: 0, l: l, pool: shuffle(QB_QUESTIONS[l]).slice(0, 8) }; question(); }
    function question() {
        var r = run, q = r.pool[r.i];
        r.opts = shuffle([q[1]].concat(q[2]));
        var h = '<div class="gm-card"><div class="gm-top"><span>السؤال ' + (r.i + 1) + ' من ' + r.pool.length + '</span><span>' + r.score + ' صح</span></div><div class="gm-bar"><i style="width:' + (r.i / r.pool.length * 100) + '%"></i></div><div class="gm-q">' + esc(q[0]) + '</div><div class="gm-opts">';
        r.opts.forEach(function (o, i) { h += '<button class="gm-opt" data-act="ans" data-i="' + i + '">' + esc(o) + '</button>'; });
        setView(h + '</div><div class="gm-msg" id="gm-msg" aria-live="polite"></div><div class="gm-row"><button class="gm-ghost" data-act="game" data-g="quiz">خروج</button></div></div>');
    }
    function answer(i) {
        var r = run, q = r.pool[r.i], ok = r.opts[i] === q[1];
        if (ok) r.score++;
        Array.prototype.forEach.call(root.querySelectorAll(".gm-opt"), function (b, k) {
            b.disabled = true;
            if (r.opts[k] === q[1]) b.classList.add("gm-ok"); else if (k === i) b.classList.add("gm-no");
        });
        document.getElementById("gm-msg").textContent = ok ? "إجابة صحيحة، بارك الله فيك!" : "الإجابة الصحيحة: " + q[1];
        timer = setTimeout(function () {
            r.i++;
            if (r.i < r.pool.length) question();
            else { var x = r.score / r.pool.length; finish("quiz", r.l, x >= .9 ? 3 : x >= .7 ? 2 : x >= .4 ? 1 : 0, "جاوبت " + r.score + " من " + r.pool.length); }
        }, ok ? 1100 : 2200);
    }

    // ---------- لعبة الذاكرة: طابق الصحابي بعلامته ----------
    var I = function (d) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var PAIRS = [
        ["بلال", "أول مؤذن في الإسلام", I('<path d="M20 44V20l4-8 4 8v24M15 44h18M21 28h6M24 12V6"/>')],
        ["خالد", "سيف الله المسلول", I('<path d="M38 10L18 30M18 30l-6 6M13 25l10 10M10 38l-4 4"/>')],
        ["عثمان", "وحّد المصاحف", I('<path d="M24 12c-5-4-11-4-16-2v26c5-2 11-2 16 2 5-4 11-4 16-2V10c-5-2-11-2-16 2zM24 12v26"/>')],
        ["عمر", "الفاروق، ميزان العدل", I('<path d="M24 8v32M14 40h20M10 16h28M10 16l-5 12h10zM38 16l-5 12h10z"/>')],
        ["سعد", "أول من رمى بسهم في سبيل الله", I('<path d="M8 40L38 10M38 10h-9M38 10v9M8 40l-2-6M8 40l6 2"/>')],
        ["أبو بكر", "صاحب النبي ﷺ في الغار", I('<path d="M6 40V28C6 16 14 8 24 8s18 8 18 20v12M16 40V30c0-5 3-8 8-8s8 3 8 8v10"/>')],
        ["حمزة", "أسد الله وأسد رسوله", I('<circle cx="24" cy="24" r="19" stroke-dasharray="4 4"/><circle cx="24" cy="25" r="9"/><path d="M20 23h.01M28 23h.01M22 29q2 2 4 0"/>')],
        ["علي", "حامل راية خيبر", I('<path d="M12 42V8M12 10h26l-6 8 6 8H12"/>')]
    ];
    function memory(l) {
        var n = { easy: 4, medium: 6, hard: 8 }[l], ch = shuffle(PAIRS).slice(0, n), cards = [];
        ch.forEach(function (x) { cards.push({ k: x[0], t: "n", f: x[0] }, { k: x[0], t: "s", f: x[2] }); });
        cards = shuffle(cards);
        run = { l: l, pairs: n, cards: cards, notes: {}, open: [], moves: 0, done: 0, lock: false };
        ch.forEach(function (x) { run.notes[x[0]] = x[0] + ": " + x[1]; });
        var h = '<div class="gm-card"><div class="gm-top"><span>الحركات: <b id="gm-mv">0</b></span><span>طابق الصحابي بعلامته</span></div><div class="gm-mem">';
        cards.forEach(function (c, i) { h += '<button class="gm-mc" data-act="flip" data-i="' + i + '" aria-label="كارت"><span class="gm-in"><span class="gm-bk"></span><span class="gm-fr' + (c.t === "n" ? " gm-nm" : "") + '">' + (c.t === "n" ? esc(c.f) : c.f) + '</span></span></button>'; });
        setView(h + '</div><div class="gm-msg" id="gm-msg" aria-live="polite"></div><div class="gm-row"><button class="gm-ghost" data-act="game" data-g="memory">خروج</button></div></div>');
    }
    function flip(i) {
        var r = run, all = root.querySelectorAll(".gm-mc"), b = all[i];
        if (r.lock || b.classList.contains("gm-up") || b.classList.contains("gm-done")) return;
        b.classList.add("gm-up"); r.open.push(i);
        if (r.open.length < 2) return;
        r.moves++; document.getElementById("gm-mv").textContent = r.moves;
        var a = r.open[0], c = r.open[1];
        r.open = []; r.lock = true;
        timer = setTimeout(function () {
            r.lock = false;
            if (r.cards[a].k === r.cards[c].k && r.cards[a].t !== r.cards[c].t) {
                all[a].classList.add("gm-done"); all[c].classList.add("gm-done"); r.done++;
                document.getElementById("gm-msg").textContent = r.notes[r.cards[a].k];
                if (r.done === r.pairs) timer = setTimeout(function () { finish("memory", r.l, r.moves <= r.pairs * 1.8 ? 3 : r.moves <= r.pairs * 2.8 ? 2 : 1, "خلّصتها في " + r.moves + " حركة"); }, 1300);
            } else { all[a].classList.remove("gm-up"); all[c].classList.remove("gm-up"); }
        }, 900);
    }
    Q.register("quiz", "مَن هو الصحابي؟", "أسئلة عن الصحابة والسيرة النبوية", quiz);
    Q.register("memory", "لعبة الذاكرة", "طابق كل صحابي بعلامته المشهورة", memory);

    root.addEventListener("click", function (e) {
        var t = e.target.closest("[data-act]"); if (!t) return;
        var a = t.getAttribute("data-act"), d = function (k) { return t.getAttribute("data-" + k); };
        if (a === "pick") { pick = d("v"); Array.prototype.forEach.call(root.querySelectorAll(".gm-av"), function (x) { x.classList.toggle("gm-on", x === t); }); }
        else if (a === "start") {
            var n = document.getElementById("gm-name").value.trim();
            if (!n) { document.getElementById("gm-name").focus(); return; }
            p = { name: n, avatar: pick, stars: p ? p.stars : {} }; save(); hub();
        }
        else if (a === "edit") setup();
        else if (a === "hub") hub();
        else if (a === "game") levels(d("g"));
        else if (a === "play") Q.play[d("g")](d("l"));
        else if (a === "ans") answer(+d("i"));
        else if (a === "flip") flip(+d("i"));
        else if (Q.acts[a]) Q.acts[a](d, t);
    });

    var started = false;
    function start() { if (started) return; started = true; if (p) { p.stars = p.stars || {}; hub(); } else setup(); }
    if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
