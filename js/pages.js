/* ==========================================================================
   A ANTIGA CASA — MÓDULOS ESPECÍFICOS DE CADA PÁGINA
   Home: filtros Bento, modal, osciloscópio ping, radar & planta mutável
   Sobre: alternador Lenda/Real, cronologia, cards flip & boost particles
   Contato: copiar convite, credencial PNG em canvas, protocolo & acordeão
   ========================================================================== */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const AC = window.AntigaCasa || { notify: () => {}, AudioFX: { click() {}, decrypt() {}, boost() {} }, applyMode() {} };

  /* ------------------------------------------------------------------------
     HOME: Filtros do Bento Grid & Modal de Inspeção dos 7 Setores Originais
     ------------------------------------------------------------------------ */
  const MODULE_DOCS = {
    gritaria: {
      code: "AC-M01 // ÁUDIO & JOGOS",
      title: "Gritaria Sem Sentido em Jogos de Todos os Tipos",
      status: "FREQUÊNCIA ELEVADA",
      desc: "Aquele momento em que o plano tático dura exatamente três segundos e a call vira uma ópera caótica. De jogos competitivos até qualquer coisa aleatória que alguém instalou de madrugada.",
      tags: ["Calls abertas", "Multiplayer", "Caos saudável"]
    },
    teorias: {
      code: "AC-M02 // INVESTIGAÇÃO POP",
      title: "Teorias da Conspiração sobre Celebridades e Estrelas do Pop",
      status: "ARQUIVO SUSPEITO",
      desc: "Conexões impossíveis, coincidências questionáveis e análises dignas de um quadro com barbante vermelho. Nenhuma estrela do pop está a salvo do nosso departamento de investigação.",
      tags: ["Pop culture", "Lore improvável", "Debate sério (sqn)"]
    },
    ia: {
      code: "AC-M03 // PROTOTIPAGEM CAÓTICA",
      title: "Ideias Aleatórias que a IA Vai Roubar",
      status: "VAZAMENTO PROVÁVEL",
      desc: "Pensamentos tão específicos e aleatórios que, meses depois, você acaba vendo uma versão suspeitamente parecida em algum lugar da internet.",
      tags: ["Ideias livres", "Criatividade", "Futura patente"]
    },
    memes: {
      code: "AC-M04 // HUMOR LIMINAR",
      title: "Memes Sem Nexo, Completamente Nichados",
      status: "IMPOSSÍVEL EXPLICAR",
      desc: "Piadas internas que exigem pelo menos três contextos paralelos e zero lógica convencional. Se você entendeu de primeira, já faz parte do prédio.",
      tags: ["Humor nichado", "Sem nexo", "Cultura interna"]
    },
    madson: {
      code: "AC-M05 // ANOMALIA DE REDE",
      title: "Reclamações da Madson sobre o Ping & Ofensas da Madonna",
      status: "OSCILAÇÃO CRÍTICA",
      desc: "Um clássico atemporal do servidor: a telemetria de ping da Madson subindo em momentos decisivos enquanto ofensas gratuitas da Madonna ecoam sem aviso prévio.",
      tags: ["Ping 999ms", "Folclore local", "Respeito mútuo"]
    },
    prints: {
      code: "AC-M06 // EVIDÊNCIAS ÓRFÃS",
      title: "Prints Cuja Origem Ninguém Consegue Explicar",
      status: "PROVENIÊNCIA DESCONHECIDA",
      desc: "Capturas de tela sem data, sem contexto e sem autor assumido. Surgem no chat como portas que não estavam ali ontem.",
      tags: ["Mistério", "Print histórico", "Fora de contexto"]
    },
    galeria: {
      code: "AC-M07 // ARQUIVO VISUAL",
      title: "Galeria de Fanarts, Prints e Vídeos Favoritos",
      status: "COLEÇÃO ABERTA",
      desc: "Um espaço dedicado para guardar a criatividade, as artes, os clipes memoráveis e os melhores registros da comunidade ao longo das fases da Antiga Casa.",
      tags: ["Fanarts", "Clipes", "Memórias"]
    }
  };

  function initHomeBento() {
    const grid = $("#bento-grid");
    if (!grid) return;

    $$(".filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.filter;
        $$(".filter-btn").forEach(b => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        $$(".bento-card", grid).forEach(card => {
          const match = cat === "todos" || card.dataset.cat === cat;
          card.classList.toggle("is-hidden", !match);
        });
        AC.AudioFX.click();
      });
    });

    const modal = $("#module-modal");
    const close = () => modal && modal.classList.remove("is-open");
    if (modal) {
      $("[data-modal-close]", modal).addEventListener("click", close);
      modal.addEventListener("click", e => { if (e.target === modal) close(); });
    }

    $$(".bento-card", grid).forEach(card => {
      card.addEventListener("click", () => {
        const info = MODULE_DOCS[card.dataset.module];
        if (!info || !modal) return;
        $("#mod-code").textContent = info.code;
        $("#mod-status").textContent = info.status;
        $("#mod-title").textContent = info.title;
        $("#mod-desc").textContent = info.desc;
        $("#mod-tags").innerHTML = info.tags.map(t => `<span class="tag">${t}</span>`).join("");
        modal.classList.add("is-open");
        AC.AudioFX.decrypt();
      });
    });
  }

  // Osciloscópio de Ping (Card Madson)
  function initPingScope() {
    const canvas = $("#ping-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 320, h = 52;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pts = Array.from({ length: 48 }, () => 34);
    const msEl = $("#ping-readout");
    let frame = 0;

    function tick() {
      frame++;
      const spike = frame % 28 === 0 || (Math.random() < 0.08);
      const val = spike ? 4 + Math.random() * 14 : 30 + (Math.random() - 0.5) * 10;
      pts.shift(); pts.push(val);
      const ms = Math.round(spike ? 420 + Math.random() * 579 : 26 + Math.random() * 44);
      if (msEl && frame % 6 === 0) msEl.textContent = `PING: ${ms}ms`;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = spike || ms > 250 ? "#ff4e36" : "#e29a59";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      pts.forEach((y, i) => {
        const x = (i / (pts.length - 1)) * w;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      window.setTimeout(() => requestAnimationFrame(tick), 70);
    }
    tick();
  }

  // Radar Orbital (Card Teorias)
  function initRadar() {
    const canvas = $("#radar-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 300, h = 52;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let t = 0;
    function draw() {
      t += 0.04;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(145, 108, 88, 0.25)";
      for (let x = 20; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.strokeStyle = "#e03c28";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = h / 2 + Math.sin(x * 0.045 + t) * 14 * Math.cos(x * 0.011 - t * 0.4);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      requestAnimationFrame(draw);
    }
    draw();
  }

  // Simulador de Planta Baixa Mutável (Home)
  function initBlueprint() {
    const svg = $("#blueprint-svg");
    if (!svg) return;

    const ROOMS = [
      { id: "calls",   label: "CALL PRINCIPAL",  code: "SL-01", desc: "Ponto central da gritaria em jogos, risadas e madrugadas sem rumo.", chaos: 94, stability: 41 },
      { id: "memes",   label: "BUNKER MEMES",    code: "SL-02", desc: "Armazenamento de memes completamente nichados e piadas sem lógica.", chaos: 88, stability: 52 },
      { id: "teorias", label: "OBSERVATÓRIO",    code: "SL-03", desc: "Painel de teorias da conspiração sobre celebridades e estrelas do pop.", chaos: 76, stability: 29 },
      { id: "prints",  label: "ARQ. PRINTS",     code: "SL-04", desc: "Galpão subterrâneo de prints cuja origem ninguém consegue explicar.", chaos: 82, stability: 34 },
      { id: "madson",  label: "CORR. DO PING",   code: "SL-05", desc: "Corredor onde a latência muda de dimensão sempre que a Madson entra.", chaos: 97, stability: 18 },
      { id: "fanarts", label: "GALERIA VISUAL",  code: "SL-06", desc: "Exposição dinâmica de fanarts, prints marcantes e vídeos favoritos.", chaos: 54, stability: 84 }
    ];

    const LAYOUTS = [
      [
        [36, 36, 170, 96], [240, 28, 176, 86], [452, 42, 172, 108],
        [52, 178, 186, 104], [278, 160, 152, 118], [462, 188, 164, 96]
      ],
      [
        [30, 168, 168, 106], [228, 156, 178, 114], [446, 30, 180, 116],
        [56, 34, 192, 92], [278, 28, 140, 96], [454, 184, 166, 98]
      ],
      [
        [232, 98, 186, 114], [30, 32, 168, 96], [454, 34, 172, 94],
        [38, 176, 162, 104], [460, 176, 166, 104], [244, 24, 162, 54]
      ]
    ];

    let layoutIdx = 0;
    let selectedId = "calls";
    const roomsG = $("#bp-rooms", svg);
    const linksG = $("#bp-links", svg);

    function render() {
      const coords = LAYOUTS[layoutIdx];
      // Corredores dinâmicos conectando centros
      const centers = coords.map(([x, y, rw, rh]) => [x + rw / 2, y + rh / 2]);
      const links = [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5]];
      linksG.innerHTML = links.map(([a, b]) => {
        const [x1, y1] = centers[a];
        const [x2, y2] = centers[b];
        const mx = (x1 + x2) / 2;
        return `<path class="bp-link" d="M ${x1} ${y1} Q ${mx} ${y1} ${x2} ${y2}" />`;
      }).join("");

      if (!roomsG.childElementCount) {
        roomsG.innerHTML = ROOMS.map(r => `
          <g class="bp-room" data-room="${r.id}" tabindex="0" role="button" aria-label="${r.label}">
            <rect rx="6" ry="6" fill="rgba(27,23,18,0.88)" stroke="rgba(145,108,88,0.65)" stroke-width="1.2"></rect>
            <text class="bp-code" font-size="9" fill="#ff6242"></text>
            <text class="bp-lbl" font-size="11" font-weight="700" fill="#efe7db"></text>
          </g>
        `).join("");
        $$(".bp-room", roomsG).forEach(g => {
          const pick = () => { selectedId = g.dataset.room; updatePanel(); highlight(); AC.AudioFX.click(); };
          g.addEventListener("click", pick);
          g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
        });
      }

      ROOMS.forEach((r, idx) => {
        const [x, y, rw, rh] = coords[idx];
        const g = $(`.bp-room[data-room="${r.id}"]`, roomsG);
        const rect = $("rect", g);
        const codeT = $(".bp-code", g);
        const lblT = $(".bp-lbl", g);
        rect.setAttribute("x", x); rect.setAttribute("y", y);
        rect.setAttribute("width", rw); rect.setAttribute("height", rh);
        codeT.setAttribute("x", x + 12); codeT.setAttribute("y", y + 22);
        codeT.textContent = r.code;
        lblT.setAttribute("x", x + 12); lblT.setAttribute("y", y + rh - 14);
        lblT.textContent = r.label;
      });
      highlight();
      updatePanel();
    }

    function highlight() {
      $$(".bp-room", roomsG).forEach(g => g.classList.toggle("is-selected", g.dataset.room === selectedId));
    }

    function updatePanel() {
      const r = ROOMS.find(item => item.id === selectedId) || ROOMS[0];
      $("#bp-code-out").textContent = `${r.code} // CONFIGURAÇÃO #${layoutIdx + 1}`;
      $("#bp-title-out").textContent = r.label;
      $("#bp-desc-out").textContent = r.desc;
      $("#bp-chaos-val").textContent = `${r.chaos}%`;
      $("#bp-stab-val").textContent = `${r.stability}%`;
      $("#bp-chaos-bar").style.width = `${r.chaos}%`;
      $("#bp-stab-bar").style.width = `${r.stability}%`;
    }

    render();
    const btn = $("#bp-shift-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        layoutIdx = (layoutIdx + 1) % LAYOUTS.length;
        render();
        AC.AudioFX.decrypt();
        AC.notify(`Planta reconfigurada → Arquitetura #${layoutIdx + 1}.`);
      });
    }
  }

  // Slider de Índice de Realidade no Manifesto
  function initRealityDial() {
    const slider = $("#reality-slider");
    const out = $("#reality-msg");
    if (!slider || !out) return;
    const msgs = [
      "REALIDADE 100%: Tudo calmo... suspeito demais.",
      "DESVIO LEVE: Uma sala mudou de corredor quando ninguém olhou.",
      "ALERTA: Teorias sobre divas pop atingiram nível crítico.",
      "LIMINAR: Madson acabou de entrar e o ping dobrou.",
      "RUPTURA TOTAL: Você pertence à Antiga Casa."
    ];
    slider.addEventListener("input", () => {
      const v = Number(slider.value);
      const idx = Math.min(msgs.length - 1, Math.floor((v / 101) * msgs.length));
      out.textContent = msgs[idx];
      if (v >= 85 && document.documentElement.dataset.mode !== "shift") {
        AC.applyMode("shift", true);
      } else if (v < 40 && document.documentElement.dataset.mode === "shift") {
        AC.applyMode("estavel", true);
      }
    });
  }

  /* ------------------------------------------------------------------------
     SOBRE: Alternador Dramático/Real, Linha do Tempo & Partículas de Boost
     ------------------------------------------------------------------------ */
  function initSobrePage() {
    const tabs = $$(".story-tab");
    if (tabs.length) {
      const switchTo = key => {
        tabs.forEach(t => {
          const on = t.dataset.story === key;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", String(on));
        });
        $$(".story-panel").forEach(p => p.classList.toggle("is-active", p.dataset.panel === key));
        AC.AudioFX.click();
      };
      tabs.forEach(t => t.addEventListener("click", () => switchTo(t.dataset.story)));
      const jk = $("#btn-brincadeira");
      if (jk) {
        jk.addEventListener("click", () => {
          switchTo("real");
          AC.notify("Brincadeira, gente! Agora a origem real.");
        });
      }
    }

    // Progresso da espinha da linha do tempo
    const tl = $(".timeline");
    const prog = $(".timeline-progress");
    if (tl && prog) {
      const onScroll = () => {
        const r = tl.getBoundingClientRect();
        const vh = window.innerHeight;
        const pct = Math.max(0, Math.min(1, (vh * 0.65 - r.top) / Math.max(1, r.height)));
        prog.style.height = `${pct * 100}%`;
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Flip acessível por clique/toque
    $$(".flip-card").forEach(card => {
      card.addEventListener("click", () => {
        card.classList.toggle("is-flipped");
        AC.AudioFX.click();
      });
    });

    // Botão de Boost Moral + explosão de partículas em canvas
    const boostBtn = $("#btn-boost");
    const boostCount = $("#boost-count");
    if (boostBtn && boostCount) {
      let count = 0;
      try { count = Number(localStorage.getItem("ac_moral_boost") || 0); } catch {}
      const sync = () => {
        boostCount.textContent = count > 0
          ? `Você registrou ${count} boost${count > 1 ? "s" : ""} moral${count > 1 ? "is" : ""} neste navegador (mas no Discord conta de verdade!).`
          : "Nenhum boost moral registrado neste navegador ainda.";
      };
      sync();

      boostBtn.addEventListener("click", e => {
        count++;
        try { localStorage.setItem("ac_moral_boost", String(count)); } catch {}
        sync();
        AC.AudioFX.boost();
        burstParticles(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
        AC.notify("⚡ Boost moral registrado! Bora fortalecer o server.");
      });
    }
  }

  function burstParticles(ox, oy) {
    let cv = $("#boost-canvas");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = "boost-canvas";
      document.body.appendChild(cv);
    }
    const ctx = cv.getContext("2d");
    const w = (cv.width = window.innerWidth);
    const h = (cv.height = window.innerHeight);
    const colors = ["#e03c28", "#ff6242", "#e29a59", "#efe7db", "#5865f2"];
    const parts = Array.from({ length: 42 }, () => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 6.5;
      return {
        x: ox, y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2,
        size: 3 + Math.random() * 6,
        alpha: 1,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI
      };
    });
    function anim() {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.alpha -= 0.022; p.rot += 0.12;
        if (p.alpha <= 0) continue;
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
      if (alive) requestAnimationFrame(anim);
      else ctx.clearRect(0, 0, w, h);
    }
    anim();
  }

  /* ------------------------------------------------------------------------
     CONTATO: Copiar Convite, Gerador de Credencial PNG, Protocolo & FAQ
     ------------------------------------------------------------------------ */
  function initContatoPage() {
    // Copiar convite Discord
    const copyBtn = $("#btn-copy-invite");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const url = "https://discord.gg/vjNt4C3yyH";
        try {
          await navigator.clipboard.writeText(url);
          AC.notify("Link copiado: discord.gg/vjNt4C3yyH");
        } catch {
          AC.notify("Copie manualmente: https://discord.gg/vjNt4C3yyH");
        }
        AC.AudioFX.click();
      });
    }

    // Estúdio de Credencial Holográfica + exportação PNG via Canvas
    const nickIn = $("#id-nick");
    const roleIn = $("#id-role");
    const sectorIn = $("#id-sector");
    const dlBtn = $("#btn-download-badge");

    if (nickIn && roleIn && sectorIn) {
      const serial = `AC-${Math.floor(1000 + Math.random() * 8999)}`;
      const previewSerial = $("#prev-serial");
      if (previewSerial) previewSerial.textContent = serial;

      const update = () => {
        const nick = (nickIn.value || "SEU NICK").trim().slice(0, 22);
        const role = roleIn.value;
        const sector = sectorIn.value;
        $("#prev-nick").textContent = nick.toUpperCase();
        $("#prev-role").textContent = role;
        $("#prev-sector").textContent = sector;
      };
      nickIn.addEventListener("input", update);
      roleIn.addEventListener("change", update);
      sectorIn.addEventListener("change", update);
      update();

      if (dlBtn) {
        dlBtn.addEventListener("click", () => {
          const nick = (nickIn.value || "AGENTE ANÔNIMO").trim().slice(0, 22).toUpperCase();
          const role = roleIn.value;
          const sector = sectorIn.value;
          const cv = document.createElement("canvas");
          cv.width = 880; cv.height = 544;
          const ctx = cv.getContext("2d");

          // Fundo brutalista gradiente
          const bg = ctx.createLinearGradient(0, 0, 880, 544);
          bg.addColorStop(0, "#1d1410"); bg.addColorStop(0.55, "#0d0a08"); bg.addColorStop(1, "#3a1510");
          ctx.fillStyle = bg; ctx.fillRect(0, 0, 880, 544);

          // Brilhos radiais
          const r1 = ctx.createRadialGradient(760, 100, 10, 760, 100, 340);
          r1.addColorStop(0, "rgba(224,60,40,0.42)"); r1.addColorStop(1, "transparent");
          ctx.fillStyle = r1; ctx.fillRect(0, 0, 880, 544);

          const r2 = ctx.createRadialGradient(120, 480, 10, 120, 480, 320);
          r2.addColorStop(0, "rgba(88,101,242,0.34)"); r2.addColorStop(1, "transparent");
          ctx.fillStyle = r2; ctx.fillRect(0, 0, 880, 544);

          // Moldura & grade sutil
          ctx.strokeStyle = "rgba(239,231,219,0.22)";
          ctx.lineWidth = 2;
          ctx.strokeRect(24, 24, 832, 496);
          ctx.strokeStyle = "#e03c28";
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(24, 24); ctx.lineTo(260, 24); ctx.stroke();

          // Pirâmide invertida
          ctx.fillStyle = "rgba(224,60,40,0.2)";
          ctx.strokeStyle = "#ff6242";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(745, 250); ctx.lineTo(665, 118); ctx.lineTo(825, 118); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Textos
          ctx.fillStyle = "#e29a59";
          ctx.font = "600 18px monospace";
          ctx.fillText("A ANTIGA CASA // CREDENCIAL DE MEMBRO", 54, 78);

          ctx.fillStyle = "#9f8a78";
          ctx.font = "500 15px monospace";
          ctx.fillText(`REGISTRO: ${serial}`, 54, 108);

          ctx.fillStyle = "#efe7db";
          ctx.font = "800 54px sans-serif";
          ctx.fillText(nick, 54, 330);

          ctx.fillStyle = "#ff7355";
          ctx.font = "700 22px monospace";
          ctx.fillText(role.toUpperCase(), 54, 374);

          ctx.fillStyle = "#d5c6b5";
          ctx.font = "500 18px monospace";
          ctx.fillText(`SETOR: ${sector}`, 54, 412);

          // Linha divisória e rodapé
          ctx.strokeStyle = "rgba(239,231,219,0.25)";
          ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.moveTo(54, 450); ctx.lineTo(826, 450); ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = "#916c58";
          ctx.font = "500 16px monospace";
          ctx.fillText("discord.gg/vjNt4C3yyH  //  ACESSO LIVRE COM RESPEITO MÚTUO", 54, 488);

          const a = document.createElement("a");
          a.download = `credencial-antiga-casa-${nick.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "agente"}.png`;
          a.href = cv.toDataURL("image/png");
          a.click();
          AC.AudioFX.boost();
          AC.notify("Credencial PNG gerada e baixada!");
        });
      }
    }

    // Formulário de Protocolo (gera texto copiável para o Discord)
    const form = $("#protocol-form");
    const out = $("#protocol-output");
    const copyProtoBtn = $("#btn-copy-proto");
    let lastProto = "";

    if (form && out) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const nome = ($("#p-nome").value || "Anônimo").trim();
        const tipo = $("#p-tipo").value;
        const msg = ($("#p-msg").value || "").trim();
        if (!msg) {
          AC.notify("Escreva uma mensagem antes de gerar o protocolo.");
          return;
        }
        const id = `AC-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        lastProto = [
          `[PROTOCOLO ${id}]`,
          `ORIGEM: ${nome}`,
          `CATEGORIA: ${tipo}`,
          `DATA: ${new Date().toLocaleString("pt-BR")}`,
          `────────────────────────`,
          msg
        ].join("\n");
        out.textContent = lastProto;
        out.classList.add("is-visible");
        if (copyProtoBtn) copyProtoBtn.hidden = false;
        AC.AudioFX.decrypt();
        AC.notify(`Protocolo ${id} gerado! Copie e cole no Discord.`);
      });
      if (copyProtoBtn) {
        copyProtoBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(lastProto);
            AC.notify("Protocolo copiado para a área de transferência.");
          } catch {
            AC.notify("Selecione o texto acima para copiar manualmente.");
          }
        });
      }
    }

    // Acordeão FAQ
    $$(".acc-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".acc-item");
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
        AC.AudioFX.click();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHomeBento();
    initPingScope();
    initRadar();
    initBlueprint();
    initRealityDial();
    initSobrePage();
    initContatoPage();
  });
})();
