/* ==========================================================================
   A ANTIGA CASA — ENGINE GLOBAL
   Canvas 3D brutalista, retículo, áudio procedural, SHIFT, cipher & terminal
   ========================================================================== */
(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const SECTORS = [
    "SETOR 01 // CONVERGÊNCIA",
    "SETOR 04 // PEDREIRA LIMINAR",
    "SETOR 07 // SALA SEM PORTA",
    "SETOR 09 // ECO DO PING",
    "SETOR 12 // ARQUIVO EXECUTIVO",
    "SETOR ?? // DESLOCAMENTO ATIVO"
  ];

  // Utilitário Toast global
  function notify(msg, duration = 3000) {
    let stack = $(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    window.setTimeout(() => {
      el.classList.add("is-out");
      el.addEventListener("animationend", () => el.remove(), { once: true });
    }, duration);
  }

  // Motor Web Audio procedural (zero arquivos externos)
  const AudioFX = (() => {
    let ctx = null;
    let droneGain = null;
    let active = false;

    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    }

    function tone(freq, dur = 0.08, type = "triangle", vol = 0.06, slideTo = null) {
      if (!active) return;
      const ac = ensure();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur + 0.02);
    }

    function startDrone() {
      const ac = ensure();
      if (!ac || droneGain) return;
      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 140;
      const master = ac.createGain();
      master.gain.value = 0.0001;
      master.gain.linearRampToValueAtTime(0.055, ac.currentTime + 0.9);
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      o1.type = "sawtooth";
      o2.type = "sine";
      o1.frequency.value = 48;
      o2.frequency.value = 72.3;
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 46;
      lfo.connect(lfoGain).connect(filter.frequency);
      o1.connect(filter);
      o2.connect(filter);
      filter.connect(master).connect(ac.destination);
      o1.start(); o2.start(); lfo.start();
      droneGain = master;
    }

    function stopDrone() {
      if (!droneGain || !ctx) return;
      const g = droneGain;
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
      droneGain = null;
    }

    function toggle() {
      active = !active;
      if (active) {
        const ac = ensure();
        if (ac && ac.state === "suspended") ac.resume();
        startDrone();
        tone(320, 0.12, "sine", 0.08, 640);
        notify("Áudio ambiente ativado (Web Audio sintetizado).");
      } else {
        stopDrone();
        notify("Áudio ambiente desativado.");
      }
      $$("[data-audio-toggle]").forEach(btn => {
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        const lbl = $(".audio-label", btn);
        if (lbl) lbl.textContent = active ? "Som: ON" : "Som: OFF";
      });
      return active;
    }

    return {
      toggle,
      isOn: () => active,
      click: () => tone(240, 0.055, "square", 0.025, 110),
      decrypt: () => tone(620 + Math.random() * 260, 0.04, "sine", 0.022),
      shift: () => tone(190, 0.36, "sawtooth", 0.05, 58),
      boost: () => {
        tone(330, 0.14, "triangle", 0.06, 660);
        setTimeout(() => tone(523, 0.2, "triangle", 0.05, 1046), 110);
      }
    };
  })();

  // Controle de modo de realidade (ESTÁVEL vs SHIFT)
  function applyMode(mode, silent = false) {
    const isShift = mode === "shift";
    document.documentElement.dataset.mode = isShift ? "shift" : "estavel";
    try { sessionStorage.setItem("ac_mode", isShift ? "shift" : "estavel"); } catch {}
    $$("[data-shift-toggle]").forEach(btn => {
      btn.classList.toggle("is-active", isShift);
      btn.setAttribute("aria-pressed", String(isShift));
      const lbl = $(".shift-label", btn);
      if (lbl) lbl.textContent = isShift ? "SHIFT: ATIVO" : "Modo: Estável";
    });
    const secEl = $("[data-sector-readout]");
    if (secEl) {
      secEl.textContent = isShift ? "SETOR ?? // ANOMALIA DETECTADA" : SECTORS[0];
    }
    const statEl = $("[data-reality-state]");
    if (statEl) {
      statEl.textContent = isShift ? "INSTÁVEL" : "ESTÁVEL";
      statEl.classList.toggle("is-hot", isShift);
    }
    if (!silent) {
      AudioFX.shift();
      notify(isShift ? "⚠ Ressonância detectada: arquitetura em deslocamento." : "Estabilidade espacial restaurada.");
    }
  }

  // ========================================================================
  // CANVAS 3D BRUTALISTA: Pirâmide invertida + Monólitos flutuantes + Ondas
  // ========================================================================
  function initCanvas() {
    const canvas = $("#architectural-canvas");
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mx = 0, my = 0, tmx = 0, tmy = 0;
    let scrollY = window.scrollY;
    let rafId = null;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });
    window.addEventListener("pointermove", e => {
      tmx = (e.clientX / w - 0.5) * 2;
      tmy = (e.clientY / h - 0.5) * 2;
    }, { passive: true });

    // Vértices da Pirâmide Invertida (símbolo central da Antiga Casa)
    const pyramidVerts = [
      [0, 1.35, 0],     // ápice apontado para baixo
      [-1, -0.75, -1],
      [1, -0.75, -1],
      [1, -0.75, 1],
      [-1, -0.75, 1]
    ];
    const pyramidEdges = [[0,1],[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,1]];
    const pyramidFaces = [[0,1,2],[0,2,3],[0,3,4],[0,4,1]];

    // Cubo unitário para monólitos flutuantes
    const cubeVerts = [
      [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
      [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]
    ];
    const cubeEdges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

    const monoliths = Array.from({ length: 7 }, (_, i) => ({
      x: (i % 2 === 0 ? -1 : 1) * (240 + Math.random() * 280),
      y: -180 + Math.random() * 360,
      z: 320 + Math.random() * 380,
      sx: 18 + Math.random() * 36,
      sy: 26 + Math.random() * 72,
      sz: 18 + Math.random() * 34,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      vrx: (Math.random() - 0.5) * 0.004,
      vry: (Math.random() - 0.5) * 0.005,
      phase: Math.random() * Math.PI * 2
    }));

    const dust = Array.from({ length: 58 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.3 + Math.random() * 0.9,
      r: 0.8 + Math.random() * 1.9,
      vy: -(0.00012 + Math.random() * 0.00028)
    }));

    const ripples = [];
    window.addEventListener("pointerdown", e => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 4, alpha: 0.72 });
      if (ripples.length > 5) ripples.shift();
    });

    function rotate(v, rx, ry) {
      let [x, y, z] = v;
      const cy = Math.cos(ry), sy = Math.sin(ry);
      let nx = x * cy - z * sy;
      let nz = x * sy + z * cy;
      x = nx; z = nz;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      let ny = y * cx - z * sx;
      nz = y * sx + z * cx;
      return [x, ny, nz];
    }

    function project(p, cx, cy, scale, fov = 560) {
      const z = Math.max(80, fov + p[2]);
      const k = fov / z;
      return [cx + p[0] * scale * k, cy + p[1] * scale * k, k];
    }

    let t = 0;
    function frame() {
      const shift = document.documentElement.dataset.mode === "shift";
      t += shift ? 0.018 : 0.0065;
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;

      ctx.clearRect(0, 0, w, h);

      // Neblina carmesim radial reativa ao ponteiro
      const gx = w * 0.52 + mx * 70;
      const gy = h * 0.38 + my * 45;
      const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(w, h) * 0.56);
      grad.addColorStop(0, shift ? "rgba(255, 45, 45, 0.2)" : "rgba(102, 37, 27, 0.16)");
      grad.addColorStop(0.55, "rgba(39, 24, 19, 0.05)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Poeira mineral flutuante
      for (const p of dust) {
        p.y += p.vy * (shift ? 2.6 : 1);
        if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
        const px = p.x * w + mx * 18 * p.z;
        const py = p.y * h + (scrollY * -0.06 * p.z) % h;
        const ry = ((py % h) + h) % h;
        ctx.fillStyle = shift
          ? `rgba(255, 110, 82, ${0.18 * p.z})`
          : `rgba(235, 210, 185, ${0.15 * p.z})`;
        ctx.beginPath();
        ctx.arc(px, ry, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Monólitos brutalistas em perspectiva
      const cx = w * 0.5 - mx * 28;
      const cy = h * 0.44 - my * 18 - Math.min(scrollY * 0.08, 120);
      for (const m of monoliths) {
        m.rx += m.vrx * (shift ? 3.2 : 1);
        m.ry += m.vry * (shift ? 3.2 : 1);
        const bob = Math.sin(t * 2 + m.phase) * 14;
        const pts = cubeVerts.map(v => {
          const scaled = [v[0] * m.sx, v[1] * m.sy, v[2] * m.sz];
          const rot = rotate(scaled, m.rx, m.ry);
          return project([rot[0] + m.x, rot[1] + m.y + bob, rot[2] + m.z], cx, cy, 1);
        });
        ctx.strokeStyle = shift ? "rgba(255, 82, 58, 0.24)" : "rgba(145, 108, 88, 0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const [a, b] of cubeEdges) {
          ctx.moveTo(pts[a][0], pts[a][1]);
          ctx.lineTo(pts[b][0], pts[b][1]);
        }
        ctx.stroke();
      }

      // Pirâmide invertida central (símbolo do Conselho / Antiga Casa)
      const pSize = Math.min(w, h) * 0.17;
      const pcx = w * 0.5 + mx * 20;
      const pcy = h * 0.34 + Math.sin(t * 1.4) * 9 - Math.min(scrollY * 0.12, 160);
      const pPts = pyramidVerts.map(v => {
        const r = rotate(v, 0.24 + my * 0.18, t * 0.85 + mx * 0.55);
        return project(r, pcx, pcy, pSize);
      });

      for (const [a, b, c] of pyramidFaces) {
        const shade = (pPts[a][2] + pPts[b][2] + pPts[c][2]) / 3;
        ctx.fillStyle = shift
          ? `rgba(180, 26, 26, ${0.14 * shade})`
          : `rgba(22, 14, 12, ${0.34 * shade})`;
        ctx.beginPath();
        ctx.moveTo(pPts[a][0], pPts[a][1]);
        ctx.lineTo(pPts[b][0], pPts[b][1]);
        ctx.lineTo(pPts[c][0], pPts[c][1]);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = shift ? "rgba(255, 74, 52, 0.72)" : "rgba(224, 60, 40, 0.36)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (const [a, b] of pyramidEdges) {
        ctx.moveTo(pPts[a][0], pPts[a][1]);
        ctx.lineTo(pPts[b][0], pPts[b][1]);
      }
      ctx.stroke();

      // Ondas de choque ao clicar
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 4.5;
        rp.alpha *= 0.94;
        ctx.strokeStyle = shift
          ? `rgba(255, 80, 60, ${rp.alpha})`
          : `rgba(226, 154, 89, ${rp.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        if (rp.alpha < 0.02) ripples.splice(i, 1);
      }

      rafId = requestAnimationFrame(frame);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      else if (!document.hidden && !rafId) { rafId = requestAnimationFrame(frame); }
    });
    rafId = requestAnimationFrame(frame);
  }

  // Cursor retículo com coordenadas ao vivo
  function initCursor() {
    if (!finePointer || reducedMotion) return;
    const cursor = document.createElement("div");
    cursor.className = "reticle-cursor";
    cursor.innerHTML = `<div class="reticle-ring"></div><span class="reticle-dot"></span><span class="reticle-coords">X:0000 Y:0000</span>`;
    document.body.appendChild(cursor);
    document.body.classList.add("has-custom-cursor");
    const coords = $(".reticle-coords", cursor);
    let x = -100, y = -100, tx = -100, ty = -100;

    window.addEventListener("pointermove", e => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add("is-visible");
      coords.textContent = `X:${String(Math.round(tx)).padStart(4,"0")} Y:${String(Math.round(ty)).padStart(4,"0")}`;
      const hit = e.target.closest("a, button, [role='button'], input, textarea, select, .redacted, .bp-room rect, .monolith-visual");
      cursor.classList.toggle("is-hover", Boolean(hit));
    }, { passive: true });
    window.addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    window.addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));

    (function loop() {
      x += (tx - x) * 0.24;
      y += (ty - y) * 0.24;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    })();
  }

  // Efeito Cipher / Decodificação de caracteres
  const GLYPHS = "█▓▒░#@$%&*+=01XYZ";
  function scramble(el, finalText, speed = 26) {
    if (reducedMotion) { el.textContent = finalText; return; }
    let iter = 0;
    const id = window.setInterval(() => {
      el.textContent = finalText.split("").map((ch, idx) => {
        if (ch === " ") return " ";
        if (idx < iter) return finalText[idx];
        return GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }).join("");
      iter += Math.max(0.45, finalText.length / 22);
      if (iter >= finalText.length) {
        el.textContent = finalText;
        window.clearInterval(id);
      }
    }, speed);
  }

  // Cartões 3D Tilt + spotlight radial
  function initTilt() {
    if (!finePointer || reducedMotion) return;
    $$(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        const rx = (0.5 - py) * 7.5;
        const ry = (px - 0.5) * 9;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(2px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Blocos censurados interativos (.redacted)
  function initRedactions() {
    $$(".redacted").forEach(el => {
      const real = el.textContent;
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("title", "Clique ou passe o mouse para desclassificar");
      const reveal = () => {
        if (el.classList.contains("is-revealed")) return;
        el.classList.add("is-revealed");
        AudioFX.decrypt();
        scramble(el, real, 24);
      };
      el.addEventListener("click", reveal);
      el.addEventListener("mouseenter", reveal);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });
    });
  }

  // Reveal de rolagem + barra superior + parallax do banner
  function initScrollFX() {
    const bar = $(".scroll-progress");
    const rail = $(".side-rail-text");
    const parallaxBanners = $$("[data-parallax]");
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, window.scrollY / max);
      if (bar) bar.style.transform = `scaleX(${pct})`;
      if (rail) rail.textContent = `PROF // ${Math.round(pct * 100)}% // AC-SYS`;
      if (!reducedMotion) {
        parallaxBanners.forEach(img => {
          img.style.transform = `scale(1.06) translateY(${Math.min(window.scrollY * 0.08, 36)}px)`;
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        if (en.target.dataset.scramble && !en.target.dataset.scrambled) {
          en.target.dataset.scrambled = "1";
          scramble(en.target, en.target.dataset.scramble, 22);
        }
        io.unobserve(en.target);
      });
    }, { threshold: 0.14 });
    $$(".reveal, [data-scramble]").forEach(el => io.observe(el));
  }

  // Relógio local BR na barra HUD
  function initClock() {
    const el = $("[data-clock]");
    if (!el) return;
    const tick = () => {
      const now = new Date();
      el.textContent = now.toLocaleTimeString("pt-BR", { hour12: false });
    };
    tick();
    window.setInterval(tick, 1000);
  }

  // Navegação mobile e cortina de transição
  function initNavigation() {
    const burger = $(".nav-burger");
    const drawer = $(".mobile-drawer");
    if (burger && drawer) {
      burger.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        burger.setAttribute("aria-expanded", String(open));
        AudioFX.click();
      });
    }

    const curtain = $(".transition-curtain");
    $$("a[href]").forEach(link => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || link.target === "_blank") return;
      link.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (drawer) drawer.classList.remove("is-open");
        if (curtain && !reducedMotion) {
          e.preventDefault();
          AudioFX.click();
          curtain.classList.add("is-active");
          window.setTimeout(() => { window.location.href = href; }, 340);
        }
      });
    });
  }

  // Terminal Interativo Interno (Ctrl+K ou botão [>_])
  function initTerminal() {
    let backdrop = $("#ac-terminal");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "ac-terminal";
      backdrop.className = "modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "Terminal interno da Antiga Casa");
      backdrop.innerHTML = `
        <div class="terminal-box">
          <div class="terminal-bar">
            <span class="terminal-dots"><span></span><span></span><span></span></span>
            <span>TERMINAL // A ANTIGA CASA [AC-OS 2.6]</span>
            <button type="button" class="modal-close" style="position:static;width:26px;height:26px;" data-term-close aria-label="Fechar terminal">×</button>
          </div>
          <div class="terminal-output" id="term-out"></div>
          <div class="terminal-input-row">
            <span class="terminal-prompt">agente@antiga-casa:~$</span>
            <input type="text" class="terminal-input" id="term-in" autocomplete="off" spellcheck="false" placeholder="Digite 'help' para listar comandos...">
          </div>
          <div class="terminal-hints">
            ${["help","sobre","salas","madson","revolta","discord","shift","audio","status","clear"].map(c => `<button type="button" class="term-chip" data-term-run="${c}">${c}</button>`).join("")}
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }

    const out = $("#term-out", backdrop);
    const input = $("#term-in", backdrop);
    const history = [];
    let hIdx = 0;

    function print(text, cls = "") {
      const p = document.createElement("p");
      p.className = `term-line ${cls}`;
      p.textContent = text;
      out.appendChild(p);
      out.scrollTop = out.scrollHeight;
    }

    function open() {
      backdrop.classList.add("is-open");
      if (!out.childElementCount) {
        print("╔════════════════════════════════════════════════════╗", "term-dim");
        print("║  A ANTIGA CASA // INTERFACE DE ARQUIVO & RESONÂNCIA ║", "term-ok");
        print("╚════════════════════════════════════════════════════╝", "term-dim");
        print("Digite 'help' ou clique em um comando rápido abaixo.\n", "term-dim");
      }
      window.setTimeout(() => input.focus(), 80);
      AudioFX.click();
    }

    function close() { backdrop.classList.remove("is-open"); }

    const COMMANDS = {
      help: () => [
        "COMANDOS DISPONÍVEIS:",
        "  sobre      -> Origem real da Antiga Casa",
        "  salas      -> Setores dinâmicos ativos",
        "  lore       -> A lenda da Era Voice-Mineteriana",
        "  madson     -> Diagnóstico do ping (classificado)",
        "  madonna    -> Nota sobre ofensas gratuitas",
        "  revolta    -> Registro do dia da Grande Revolta",
        "  control    -> Referência arquitetônica (Control / Alan Wake)",
        "  discord    -> Link direto do servidor",
        "  shift      -> Alternar modo Estável / Anomalia",
        "  audio      -> Ligar/desligar síntese sonora ambiente",
        "  status     -> Telemetria local do navegador",
        "  whoami     -> Sua identificação provisória",
        "  clear      -> Limpar terminal"
      ].join("\n"),
      sobre: () => "O servidor A Antiga Casa surgiu da necessidade de um espaço com menos regras de convivência e menos bullying. Aqui a gente pinta, borda, joga, fofoca, dorme na call, posta memes, discute… até come junto.",
      salas: () => "SETORES MAPEADOS:\n• Sala de Calls (Gritaria em jogos)\n• Observatório de Teorias Pop\n• Núcleo IA (ideias suspeitas)\n• Bunker de Memes Nichados\n• Corredor da Madson (ping oscilante)\n• Depósito de Prints Sem Origem\n• Galeria de Fanarts & Momentos",
      lore: () => "Há muitos invernos, durante a Era da Tirania Voice-Mineteriana, quando o Windows 10 ainda era lançamento... Brincadeira, gente! Leia tudo em sobre.html.",
      madson: () => "ALERTA DE PING: 29ms → 142ms → 887ms → 999+ms.\nCausa oficial: [INFORMAÇÃO REDIGIDA]. Madson já está reclamando.",
      madonna: () => "REGISTRO DE ÁUDIO: ofensas gratuitas da Madonna catalogadas em frequência desconhecida. Recomenda-se bom humor e respeito mútuo.",
      revolta: () => "ARQUIVO HISTÓRICO: 'O Dia da Grande Revolta' — evento fundador. Os pioneiros desse dia ainda caminham pelos corredores da Antiga Casa.",
      control: () => "Inspiração oficial: o edifício 'A Antiga Casa' de Control (mesmo universo de Alan Wake) — um lugar vivo que muda, cresce e se adapta aos seus membros.",
      discord: () => "PORTAL ABERTO: https://discord.gg/vjNt4C3yyH\nDica: vê se dá boost no server, hein?",
      shift: () => {
        const next = document.documentElement.dataset.mode === "shift" ? "estavel" : "shift";
        applyMode(next);
        return `Modo alterado para: ${next.toUpperCase()}.`;
      },
      audio: () => `Áudio sintetizado agora está ${AudioFX.toggle() ? "LIGADO" : "DESLIGADO"}.`,
      status: () => `Navegador: ${navigator.platform || "Desconhecido"}\nResolução: ${window.innerWidth}x${window.innerHeight}\nModo: ${(document.documentElement.dataset.mode || "estavel").toUpperCase()}\nÁudio: ${AudioFX.isOn() ? "ON" : "OFF"}\nCriador do site: Breno Matheus`,
      whoami: () => "Visitante classificado como: AGENTE CANDIDATO // Acesso livre concedido.",
      boost: () => { AudioFX.boost(); return "⚡ E vê se dá boost no server, hein? (Link: https://discord.gg/vjNt4C3yyH)"; }
    };

    function run(raw) {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      history.push(cmd);
      hIdx = history.length;
      print(`> ${raw}`, "term-cmd");
      if (cmd === "clear") { out.innerHTML = ""; return; }
      if (COMMANDS[cmd]) {
        print(COMMANDS[cmd](), cmd === "madson" || cmd === "shift" ? "term-err" : "term-ok");
      } else {
        print(`Comando '${cmd}' não reconhecido. Digite 'help'.`, "term-err");
      }
      AudioFX.decrypt();
    }

    input.addEventListener("keydown", e => {
      if (e.key === "Enter") { run(input.value); input.value = ""; }
      else if (e.key === "ArrowUp" && history.length) {
        hIdx = Math.max(0, hIdx - 1);
        input.value = history[hIdx] || "";
        e.preventDefault();
      } else if (e.key === "ArrowDown" && history.length) {
        hIdx = Math.min(history.length, hIdx + 1);
        input.value = history[hIdx] || "";
        e.preventDefault();
      }
    });
    $$("[data-term-run]", backdrop).forEach(btn => {
      btn.addEventListener("click", () => { run(btn.dataset.termRun); input.focus(); });
    });
    $("[data-term-close]", backdrop).addEventListener("click", close);
    backdrop.addEventListener("click", e => { if (e.target === backdrop) close(); });
    $$("[data-terminal-open]").forEach(btn => btn.addEventListener("click", open));
    window.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        backdrop.classList.contains("is-open") ? close() : open();
      } else if (e.key === "Escape") {
        close();
        $$(".modal-backdrop.is-open").forEach(m => m.classList.remove("is-open"));
      }
    });
  }

  // Preloader rápido (1x por sessão)
  function initPreloader() {
    const pre = $(".preloader");
    if (!pre) return;
    let seen = false;
    try { seen = sessionStorage.getItem("ac_booted") === "1"; } catch {}
    if (seen || reducedMotion) {
      pre.classList.add("is-done");
      return;
    }
    try { sessionStorage.setItem("ac_booted", "1"); } catch {}
    window.setTimeout(() => pre.classList.add("is-done"), 760);
  }

  // Inicialização global
  document.addEventListener("DOMContentLoaded", () => {
    let savedMode = "estavel";
    try { savedMode = sessionStorage.getItem("ac_mode") || "estavel"; } catch {}
    applyMode(savedMode, true);

    $$("[data-shift-toggle]").forEach(btn => {
      const toggleShift = () => {
        const next = document.documentElement.dataset.mode === "shift" ? "estavel" : "shift";
        applyMode(next);
      };
      btn.addEventListener("click", toggleShift);
      if (btn.tagName !== "BUTTON") {
        btn.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleShift(); }
        });
      }
    });
    $$("[data-audio-toggle]").forEach(btn => btn.addEventListener("click", AudioFX.toggle));

    initPreloader();
    initCanvas();
    initCursor();
    initTilt();
    initRedactions();
    initScrollFX();
    initClock();
    initNavigation();
    initTerminal();
  });

  // API mínima compartilhada para js/pages.js
  window.AntigaCasa = { notify, AudioFX, applyMode, scramble };
})();
