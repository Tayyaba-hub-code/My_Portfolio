/* Tayyaba Rehmat portfolio v4
   1. Theme toggle        5. Pose-analysis hero animation
   2. Scroll progress     6. Interactive terminal
   3. Reveal + counters   7. Command palette
   4. Typed role line     8. Copy email + toast
*/
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var EMAIL = 'tayyabarehmat19@gmail.com';

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- 1. Theme ---------- */
  var modeText = $('#mode-text'), modeIc = $('#mode-ic');
  function applyTheme(t, save) {
    root.setAttribute('data-theme', t);
    modeText.textContent = t === 'dark' ? 'Dark' : 'Light';
    modeIc.textContent = t === 'dark' ? '☾' : '☀';
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0a0c10' : '#f4f2ec');
    if (save) { try { localStorage.setItem('tr-theme', t); } catch (e) {} }
    if (pose) pose.refreshColors();
  }
  function toggleTheme() {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  }
  $('#mode-toggle').addEventListener('click', toggleTheme);

  /* ---------- 2. Scroll progress + active nav ---------- */
  var bar = $('#progress');
  var navLinks = $$('.links a');
  var secs = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
      var y = window.scrollY + 140, cur = -1;
      secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
      navLinks.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Reveal + counters ---------- */
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = +el.getAttribute('data-dec') || 0, suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    var t0 = performance.now(), dur = 1400;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  // stagger siblings
  $$('.grid, .skills, .stats').forEach(function (g) {
    $$('.reveal', g).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.08) + 's'); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('[data-count]', en.target).forEach(countUp);
        if (en.target.hasAttribute('data-count')) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Card spotlight follows the cursor
  $$('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- 4. Typed role line ---------- */
  var typed = $('#typed');
  var roles = ['Full-Stack Developer', 'AI & ML Builder', 'Computer Vision Tinkerer', 'Final-Year CS Student'];
  if (reduce) {
    typed.textContent = roles[0];
  } else {
    var ri = 0, ci = 0, del = false;
    (function tick() {
      var word = roles[ri], wait = del ? 35 : 70;
      ci += del ? -1 : 1;
      typed.textContent = word.slice(0, ci);
      if (!del && ci === word.length) { del = true; wait = 1700; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  }

  /* ---------- 5. Pose-analysis hero animation ---------- */
  /* A side-on batter driven by four hand-set poses. Joint angles are
     measured live from the skeleton, the same idea my Virtual Coach uses. */
  var pose = (function () {
    var canvas = $('#pose');
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var elPhase = $('#phase'), elElbow = $('#r-elbow'), elKnee = $('#r-knee'), elLean = $('#r-lean'), elProg = $('#r-prog');

    // joints: h head, n neck, s shoulder, e elbow, w wrist (hands), p hip,
    // kf/af front knee/ankle, kb/ab back knee/ankle. bat = angle in degrees (0 = right, 90 = down)
    var POSES = {
      stance:   { h: [46, 18], n: [47, 28], s: [47, 32], e: [55, 43], w: [60, 53], p: [47, 58], kf: [52, 74], af: [56, 92], kb: [43, 75], ab: [39, 92], bat: 66 },
      backlift: { h: [45, 18], n: [46, 28], s: [46, 32], e: [42, 43], w: [38, 34], p: [46, 58], kf: [53, 74], af: [59, 92], kb: [42, 75], ab: [37, 92], bat: -104 },
      impact:   { h: [55, 19], n: [53, 29], s: [52, 33], e: [63, 42], w: [71, 49], p: [47, 58], kf: [59, 73], af: [66, 92], kb: [43, 76], ab: [36, 92], bat: 78 },
      follow:   { h: [52, 18], n: [51, 28], s: [50, 32], e: [60, 32], w: [64, 24], p: [47, 58], kf: [57, 73], af: [63, 92], kb: [44, 76], ab: [37, 91], bat: -38 }
    };
    var KEYS = ['h', 'n', 's', 'e', 'w', 'p', 'kf', 'af', 'kb', 'ab'];
    // timeline in ms: [time, pose, label, easing]
    var TL = [
      [0, 'stance', 'STANCE'],
      [1300, 'stance', 'STANCE'],
      [2300, 'backlift', 'BACKLIFT', 'io'],
      [2800, 'backlift', 'BACKLIFT'],
      [3150, 'impact', 'IMPACT', 'in'],
      [4000, 'follow', 'FOLLOW-THROUGH', 'out'],
      [4900, 'follow', 'FOLLOW-THROUGH'],
      [6000, 'stance', 'STANCE', 'io']
    ];
    var LOOP = TL[TL.length - 1][0];
    var BAT_LEN = 34;

    var W = 600, H = 520, dpr = 1, colors = {};
    var trail = [];
    var running = true, visible = true, last = 0, lastHud = 0;

    function refreshColors() {
      var cs = getComputedStyle(root);
      colors = {
        bone: cs.getPropertyValue('--bone').trim() || '#e8edf5',
        acc: cs.getPropertyValue('--acc').trim() || '#5eead4',
        hot: cs.getPropertyValue('--hot').trim() || '#fbbf24',
        mut: cs.getPropertyValue('--mut').trim() || '#98a2b3',
        grid: cs.getPropertyValue('--grid').trim() || 'rgba(255,255,255,.05)',
        line: cs.getPropertyValue('--line-hi').trim() || 'rgba(255,255,255,.2)'
      };
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(280, r.width); H = Math.max(240, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var ease = {
      io: function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
      in: function (t) { return t * t * t; },
      out: function (t) { return 1 - Math.pow(1 - t, 3); },
      lin: function (t) { return t; }
    };

    function sample(t) {
      var i = 0;
      while (i < TL.length - 2 && t >= TL[i + 1][0]) i++;
      var a = TL[i], b = TL[i + 1];
      var k = (t - a[0]) / (b[0] - a[0]);
      var e = (ease[b[3] || 'lin'])(Math.max(0, Math.min(1, k)));
      var pa = POSES[a[1]], pb = POSES[b[1]], out = {};
      KEYS.forEach(function (j) { out[j] = [pa[j][0] + (pb[j][0] - pa[j][0]) * e, pa[j][1] + (pb[j][1] - pa[j][1]) * e]; });
      out.bat = pa.bat + (pb.bat - pa.bat) * e;
      // the label flips as soon as we are moving toward a new phase
      out.label = k > 0.35 || a[2] === b[2] ? b[2] : a[2];
      return out;
    }

    function angleAt(a, b, c) {
      var v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
      var d = v1[0] * v2[0] + v1[1] * v2[1];
      var m = Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]) || 1;
      return Math.acos(Math.max(-1, Math.min(1, d / m))) * 180 / Math.PI;
    }

    function draw(t) {
      var P = sample(t);
      var sc = H / 112, ox = W / 2 - 50 * sc, oy = H * 0.03;
      var X = function (p) { return ox + p[0] * sc; }, Y = function (p) { return oy + p[1] * sc; };
      var pt = function (p) { return [X(p), Y(p)]; };

      ctx.clearRect(0, 0, W, H);

      // ground
      var gy = oy + 93 * sc;
      ctx.strokeStyle = colors.line; ctx.lineWidth = 1; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(W * 0.06, gy); ctx.lineTo(W * 0.94, gy); ctx.stroke(); ctx.setLineDash([]);
      var g = ctx.createRadialGradient(W / 2, gy, 4, W / 2, gy, W * 0.4);
      g.addColorStop(0, colors.acc); g.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.12; ctx.fillStyle = g; ctx.fillRect(0, gy - 6, W, 40); ctx.globalAlpha = 1;

      // bat
      var wr = pt(P.w), ang = P.bat * Math.PI / 180;
      var tip = [wr[0] + Math.cos(ang) * BAT_LEN * sc, wr[1] + Math.sin(ang) * BAT_LEN * sc];
      trail.push({ x: tip[0], y: tip[1], t: t, k: 0 });
      if (trail.length > 40) trail.shift();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 1; i < trail.length; i++) {
        var a = trail[i - 1], b = trail[i];
        var age = (t - b.t + LOOP) % LOOP;
        if (age > 380 || b.t < a.t) continue;
        ctx.globalAlpha = (1 - age / 380) * 0.8;
        ctx.strokeStyle = colors.hot; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.hot; ctx.lineWidth = 7 * sc / 4.6;
      ctx.beginPath(); ctx.moveTo(wr[0], wr[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();

      // bones
      var bones = [['n', 's'], ['s', 'e'], ['e', 'w'], ['n', 'p'], ['p', 'kf'], ['kf', 'af'], ['p', 'kb'], ['kb', 'ab'], ['h', 'n']];
      ctx.strokeStyle = colors.bone; ctx.lineWidth = 3.2;
      bones.forEach(function (bn) {
        var u = pt(P[bn[0]]), v = pt(P[bn[1]]);
        ctx.beginPath(); ctx.moveTo(u[0], u[1]); ctx.lineTo(v[0], v[1]); ctx.stroke();
      });
      // head
      var hh = pt(P.h);
      ctx.beginPath(); ctx.arc(hh[0], hh[1], 5.2 * sc, 0, Math.PI * 2); ctx.stroke();
      // joints
      KEYS.forEach(function (k) {
        if (k === 'h') return;
        var q = pt(P[k]);
        ctx.fillStyle = colors.acc;
        ctx.beginPath(); ctx.arc(q[0], q[1], 3.6, 0, Math.PI * 2); ctx.fill();
      });

      // angle arcs + labels
      var elbow = angleAt(P.s, P.e, P.w), knee = angleAt(P.p, P.kf, P.af);
      function arc(A, B, C, r, label, side) {
        var b = pt(B), a = pt(A), c = pt(C);
        var a1 = Math.atan2(a[1] - b[1], a[0] - b[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
        var d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
        ctx.strokeStyle = colors.acc; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b[0], b[1], r, a1, a2, d < 0); ctx.stroke();
        var mid = a1 + d / 2, lx = b[0] + Math.cos(mid) * (r + 14) * side, ly = b[1] + Math.sin(mid) * (r + 14);
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillStyle = colors.acc; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var tx = Math.round(lx), ty = Math.round(ly);
        ctx.fillText(label, tx, ty);
      }
      arc(P.s, P.e, P.w, 22, Math.round(elbow) + '°', 1);
      arc(P.p, P.kf, P.af, 22, Math.round(knee) + '°', 1);

      // HUD text: phase
      var lean = Math.abs(Math.atan2(P.n[0] - P.p[0], P.p[1] - P.n[1]) * 180 / Math.PI);
      var hud = t - lastHud > 90;
      if (hud) {
        lastHud = t;
        elElbow.textContent = Math.round(elbow) + '°';
        elKnee.textContent = Math.round(knee) + '°';
        elLean.textContent = Math.round(lean) + '°';
        elProg.style.width = (t / LOOP * 100).toFixed(1) + '%';
        if (elPhase.textContent !== P.label) elPhase.textContent = P.label;
        elPhase.classList.toggle('hit', P.label === 'IMPACT');
      }
    }

    function frame(now) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (!visible || document.hidden) { last = 0; return; }
      var t = now % LOOP;
      draw(t);
    }

    function init() {
      refreshColors(); resize();
      if (reduce) { draw(3200); return; }
      requestAnimationFrame(frame);
    }

    if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); if (reduce) draw(3200); }).observe(canvas);
    else window.addEventListener('resize', function () { resize(); if (reduce) draw(3200); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);

    init();
    return { refreshColors: function () { refreshColors(); if (reduce) draw(3200); } };
  })();

  /* ---------- 6. Interactive terminal ---------- */
  var out = $('#term-out'), form = $('#term-form'), input = $('#term-input');
  var history = [], hIdx = 0;

  function line(html, cls) {
    var p = document.createElement('p');
    if (cls) p.className = cls;
    p.innerHTML = html;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  }
  var CMDS = {
    help: function () {
      line('Available commands:', 'dim');
      line('  <span class="ok">about</span>        who I am');
      line('  <span class="ok">projects</span>     things I have built');
      line('  <span class="ok">building</span>     what I am working on now');
      line('  <span class="ok">skills</span>       my toolkit');
      line('  <span class="ok">experience</span>   education &amp; leadership');
      line('  <span class="ok">contact</span>      how to reach me');
      line('  <span class="ok">resume</span>       download my CV');
      line('  <span class="ok">theme</span>        switch light / dark');
      line('  <span class="ok">clear</span>        clear the screen');
    },
    about: function () {
      line('Tayyaba Rehmat · Full-Stack &amp; AI Developer', 'hi');
      line('BS Computer Science, 7th semester, UCP Lahore (CGPA 3.37).');
      line('Head of Executive at the Welfare Society. NAVTTAC certified in Full-Stack JavaScript.');
    },
    whoami: function () { CMDS.about(); },
    projects: function () {
      line('1. Campus Notes      MERN + Gemini API study platform', 'ok');
      line('2. DiagnoCare        symptom-based disease prediction with ML + OCR', 'ok');
      line('3. Digit Recognition neural network for handwritten digits', 'ok');
      line('4. AI Chatbot        LLM-powered conversational assistant', 'ok');
      line('5. Pinterest Gallery responsive masonry image gallery', 'ok');
      line('Type <span class="warn">building</span> to see my final year project.', 'dim');
    },
    building: function () {
      line('Virtual Coach: AI cricket posture analysis (final year project)', 'warn');
      line('[██████░░░░] pose pipeline + mobile app in progress');
      line('Stack: React Native · FastAPI · YOLOv8 · MediaPipe · LSTM', 'dim');
    },
    skills: function () {
      line('frontend  <span class="dim">React, React Native, JavaScript, HTML5, CSS3</span>');
      line('backend   <span class="dim">Node.js, Express, FastAPI, Flask, REST, JWT</span>');
      line('data      <span class="dim">MongoDB Atlas, PostgreSQL, Cloudinary</span>');
      line('ai / ml   <span class="dim">Python, TensorFlow, Keras, Scikit-Learn, YOLOv8, MediaPipe, Gemini API</span>');
    },
    experience: function () {
      line('Head of Executive        Welfare Society, UCP        <span class="ok">present</span>');
      line('Director of Creatives    Welfare Society, UCP        <span class="dim">previous</span>');
      line('BS Computer Science      University of Central Punjab <span class="dim">7th semester</span>');
      line('Full-Stack JS Certified  NAVTTAC                    <span class="dim">completed</span>');
    },
    contact: function () {
      line('email     <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>');
      line('linkedin  <a href="https://www.linkedin.com/in/tayyaba-rehmat-59113832b" target="_blank" rel="noopener">tayyaba-rehmat-59113832b</a>');
      line('github    <a href="https://github.com/Tayyaba-hub-code" target="_blank" rel="noopener">Tayyaba-hub-code</a>');
    },
    resume: function () {
      line('Downloading resume…', 'ok');
      $('#resume-btn').click();
    },
    theme: function () { toggleTheme(); line('Theme switched to ' + root.getAttribute('data-theme') + '.', 'ok'); },
    clear: function () { out.innerHTML = ''; },
    sudo: function (args) {
      if (/hire/i.test(args)) {
        line('[sudo] permission granted. Excellent decision.', 'ok');
        line('Send an email to <a href="mailto:' + EMAIL + '">' + EMAIL + '</a> and let\'s talk.');
      } else { line('tayyaba is not in the sudoers file. This incident will be reported.', 'warn'); }
    }
  };
  function run(raw) {
    var cmd = raw.trim();
    line('<span class="dim">$</span> <span class="cmd">' + cmd.replace(/</g, '&lt;') + '</span>');
    if (!cmd) return;
    var parts = cmd.split(/\s+/), name = parts[0].toLowerCase();
    if (CMDS[name]) CMDS[name](parts.slice(1).join(' '));
    else line('command not found: ' + name.replace(/</g, '&lt;') + '. Type <span class="ok">help</span>.', 'warn');
  }
  line('Welcome to my portfolio terminal.', 'ok');
  line('Type <span class="warn">help</span> to see what you can ask me.', 'dim');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value;
    if (v.trim()) { history.push(v); }
    hIdx = history.length;
    run(v);
    input.value = '';
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) { hIdx--; input.value = history[hIdx]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; } else { hIdx = history.length; input.value = ''; } }
    else if (e.key === 'Tab') {
      e.preventDefault();
      var v = input.value.toLowerCase();
      if (!v) return;
      var m = Object.keys(CMDS).filter(function (k) { return k.indexOf(v) === 0; });
      if (m.length === 1) input.value = m[0];
    }
  });
  $$('.term-hint button').forEach(function (b) {
    b.addEventListener('click', function () { run(b.getAttribute('data-cmd')); });
  });
  $('#term').addEventListener('click', function (e) {
    if (!e.target.closest('a, button') && !window.getSelection().toString()) input.focus({ preventScroll: true });
  });

  /* ---------- 7. Command palette ---------- */
  var pal = $('#palette'), palIn = $('#pal-input'), palList = $('#pal-list'), sel = 0, shown = [];
  function go(id) { var el = $(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  function copyEmail() {
    function ok() { toast('Email copied'); var b = $('#copy-email'); b.textContent = 'Copied'; b.classList.add('done'); setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('done'); }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(ok, fallback);
    else fallback();
    function fallback() {
      var r = document.createRange(); r.selectNodeContents($('#email'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand('copy'); ok(); } catch (e) { toast('Press Ctrl+C to copy'); }
    }
  }
  var ACTIONS = [
    { t: 'Go to About', k: 'section', f: function () { go('#about'); } },
    { t: 'Go to Projects', k: 'section', f: function () { go('#projects'); } },
    { t: 'Go to Virtual Coach (final year project)', k: 'section', f: function () { go('#building'); } },
    { t: 'Go to Education & leadership', k: 'section', f: function () { go('#experience'); } },
    { t: 'Go to Toolkit', k: 'section', f: function () { go('#skills'); } },
    { t: 'Go to Contact', k: 'section', f: function () { go('#contact'); } },
    { t: 'Open the terminal', k: 'action', f: function () { go('#term'); setTimeout(function () { input.focus({ preventScroll: true }); }, 600); } },
    { t: 'Toggle light / dark theme', k: 'action', f: toggleTheme },
    { t: 'Download resume (PDF)', k: 'action', f: function () { $('#resume-btn').click(); } },
    { t: 'Copy email address', k: 'action', f: copyEmail },
    { t: 'Open GitHub', k: 'link', f: function () { window.open('https://github.com/Tayyaba-hub-code', '_blank', 'noopener'); } },
    { t: 'Open LinkedIn', k: 'link', f: function () { window.open('https://www.linkedin.com/in/tayyaba-rehmat-59113832b', '_blank', 'noopener'); } }
  ];
  function renderPal() {
    var q = palIn.value.trim().toLowerCase();
    shown = ACTIONS.filter(function (a) { return !q || a.t.toLowerCase().indexOf(q) > -1; });
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    palList.innerHTML = '';
    if (!shown.length) { var li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Nothing found'; palList.appendChild(li); return; }
    shown.forEach(function (a, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
      li.innerHTML = '<span></span><small>' + a.k + '</small>';
      li.firstChild.textContent = a.t;
      li.addEventListener('click', function () { choose(i); });
      li.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
      palList.appendChild(li);
    });
  }
  function mark() {
    $$('li', palList).forEach(function (li, i) { li.setAttribute('aria-selected', i === sel ? 'true' : 'false'); if (i === sel) li.scrollIntoView({ block: 'nearest' }); });
  }
  var lastFocus = null;
  function openPal() { lastFocus = document.activeElement; pal.hidden = false; palIn.value = ''; sel = 0; renderPal(); palIn.focus(); }
  function closePal() { pal.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  function choose(i) { var a = shown[i]; if (!a) return; closePal(); setTimeout(a.f, 30); }
  palIn.addEventListener('input', function () { sel = 0; renderPal(); });
  palIn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(sel); }
  });
  pal.addEventListener('mousedown', function (e) { if (e.target === pal) closePal(); });
  $('#open-palette').addEventListener('click', openPal);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === 'Escape' && !pal.hidden) closePal();
  });
  // Show the right shortcut label for Mac
  if (/Mac|iPhone|iPad/.test(navigator.platform)) { var kb = $('#open-palette kbd'); if (kb) kb.textContent = '⌘ K'; }

  /* ---------- 8. Copy email button ---------- */
  $('#copy-email').addEventListener('click', copyEmail);

  // sync toggle label with the theme set in <head>
  applyTheme(root.getAttribute('data-theme') || 'dark', false);
})();
