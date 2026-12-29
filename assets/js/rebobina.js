// Demonstração do Rebobina. O jogo é inventado e depende só do tempo: rever um trecho é desenhar os mesmos segundos.
(() => {
  const TRECHO = 12, PASSO = 1.55, CHAO = 350;
  const sorte = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const caixa = (k) => ({ t: k * PASSO + sorte(k) * .4, grande: k % 4 === 3 });
  const tela = (c) => c.getContext("2d");

  function desenhar(ctx, t, L, A) {
    ctx.save();
    ctx.scale(L / 960, A / 440);
    ctx.fillStyle = "#ffc4d9"; ctx.fillRect(0, 0, 960, 440);
    ctx.fillStyle = "#ffcb3d"; ctx.beginPath(); ctx.arc(720, 130, 62, 0, 7); ctx.fill();
    [["#e58fb0", 26, 230, 120], ["#a3195b", 70, 290, 90]].forEach(([cor, vel, y, alto], camada) => {
      ctx.fillStyle = cor;
      const larg = 210, x0 = (t * vel) % larg, n0 = Math.floor(t * vel / larg);
      for (let i = -1; i < 6; i++) {
        const h = alto * (.55 + sorte(n0 + i + camada * 50) * .7), x = i * larg - x0;
        ctx.beginPath(); ctx.moveTo(x - 60, CHAO); ctx.lineTo(x + 105, y - h + 60); ctx.lineTo(x + 270, CHAO); ctx.fill();
      }
    });
    ctx.fillStyle = "#4a0b34"; ctx.fillRect(0, CHAO, 960, 90);
    ctx.fillStyle = "#6d3353";
    for (let i = 0; i < 9; i++) ctx.fillRect(((i * 130 - t * 330) % 1170 + 1170) % 1170 - 130, CHAO + 26, 62, 9);

    const X = 250, V = 330, k0 = Math.max(1, Math.floor(t / PASSO) - 2);
    let alto = 0, giro = 0;
    for (let k = k0; k < k0 + 6; k++) {
      const c = caixa(k), dt = t - c.t, dur = c.grande ? 1.05 : .8, max = c.grande ? 190 : 120;
      const u = dt / dur + .5;
      if (u > 0 && u < 1 && 4 * u * (1 - u) * max > alto) { alto = 4 * u * (1 - u) * max; giro = c.grande ? u * Math.PI * 2 : 0; }
      const x = X - dt * V, w = c.grande ? 74 : 50, h = c.grande ? 104 : 52;
      ctx.fillStyle = c.grande ? "#c8322b" : "#6446c8"; ctx.fillRect(x - w / 2, CHAO - h, w, h);
      ctx.fillStyle = "rgb(255 255 255 / .28)"; ctx.fillRect(x - w / 2 + 8, CHAO - h + 8, w - 16, 9);
      if (dt < 0) { ctx.fillStyle = "#1c7550"; ctx.beginPath(); ctx.arc(x, CHAO - max - 38, 15, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(x - 3, CHAO - max - 46, 6, 16); }
    }
    ctx.save();
    ctx.translate(X, CHAO - 34 - alto); ctx.rotate(giro);
    ctx.fillStyle = "#fff"; ctx.fillRect(-24, -34, 48, 50);
    ctx.fillStyle = "#4a0b34"; ctx.fillRect(4, -24, 7, 11); ctx.fillRect(15, -24, 7, 11);
    ctx.fillStyle = "#c8322b"; ctx.fillRect(-24, -7, 48, 8);
    const p = alto ? 7 : Math.sin(t * 17) * 9;
    ctx.fillStyle = "#fff"; ctx.fillRect(-18 + p, 16, 13, 18); ctx.fillRect(5 - p, 16, 13, 18);
    ctx.restore();
    let pontos = Math.max(0, Math.floor(t / PASSO));
    if (pontos && caixa(pontos).t > t) pontos--;
    ctx.fillStyle = "#4a0b34"; ctx.font = "800 34px Onest, sans-serif"; ctx.fillText(String(pontos * 10), 28, 50);
    ctx.restore();
  }

  document.querySelectorAll(".rb").forEach((raiz) => {
    const $ = (s) => raiz.querySelector(s);
    const jogo = $(".rb-jogo canvas"), fita = $(".rb-trecho canvas"), clipe = $(".rb-tela canvas"), aviso = $("[role=status]");
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 31, antes = 0, rodando = !calmo, visivel = false, salvo = null, pos = 0, tocando = false, brilho = 0, quadro = 0, contagem = 0;

    // Cada quadro da fita é desenhado uma vez e só anda para o lado.
    const guardados = new Map();
    const miniatura = (s) => {
      if (!guardados.has(s)) {
        const c = document.createElement("canvas"); c.width = 200; c.height = 92;
        desenhar(tela(c), s, 200, 92); guardados.set(s, c);
        for (const k of guardados.keys()) if (k < s - TRECHO * 2) guardados.delete(k);
      }
      return guardados.get(s);
    };
    function pintarFita() {
      const ctx = tela(fita), W = fita.width, H = fita.height, l = W / TRECHO * 2;
      ctx.fillStyle = "#471532"; ctx.fillRect(0, 0, W, H);
      for (let s = Math.floor(t / 2) * 2; s > t - TRECHO - 2; s -= 2) {
        const x = W - (t - s) / TRECHO * W;
        ctx.globalAlpha = Math.min(1, Math.max(.12, (x + l) / (l * 1.6)));
        ctx.drawImage(miniatura(s), x + 3, 0, l - 6, H);
      }
      ctx.globalAlpha = 1;
      if (brilho > 0) { ctx.fillStyle = `rgb(255 203 61 / ${brilho * .85})`; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = "#c8322b"; ctx.fillRect(W - 8, 0, 8, H);
    }
    function pintarClipe() {
      if (salvo === null) return;
      desenhar(tela(clipe), salvo - TRECHO + pos, clipe.width, clipe.height);
      $(".rb-barra i").style.transform = `scaleX(${pos / TRECHO})`;
    }
    function pintar() { desenhar(tela(jogo), t, jogo.width, jogo.height); pintarFita(); pintarClipe(); }
    function passo(agora) {
      const d = Math.min(.05, (agora - antes) / 1000 || 0); antes = agora;
      if (rodando) t += d;
      if (tocando) { pos += d; if (pos >= TRECHO) { pos = TRECHO; tocando = false; aviso.textContent = raiz.dataset.fim; $(".rb-rever").hidden = false; } }
      brilho = Math.max(0, brilho - d * 2.2);
      pintar();
      quadro = visivel && (rodando || tocando || brilho > 0) ? requestAnimationFrame(passo) : 0;
    }
    const seguir = () => { if (!quadro && visivel) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
    function salvar() {
      const h = new Date(), n2 = (n) => String(n).padStart(2, "0");
      const nome = `jogo_${h.getFullYear()}-${n2(h.getMonth() + 1)}-${n2(h.getDate())}_${n2(h.getHours())}-${n2(h.getMinutes())}-${n2(h.getSeconds())}.mp4`;
      salvo = t; pos = 0; tocando = true; brilho = 1; contagem++;
      raiz.classList.add("rb-cheio"); $(".rb-nome").textContent = nome; $(".rb-rever").hidden = true;
      aviso.textContent = raiz.dataset.salvo.replace("{n}", nome);
      const b = $(".rb-f8"), vez = contagem; b.classList.add("apertada"); setTimeout(() => vez === contagem && b.classList.remove("apertada"), 180);
      seguir();
    }
    const botao = $(".rb-pausa");
    const rotulo = () => { botao.textContent = rodando ? raiz.dataset.pausar : raiz.dataset.rodar; };
    botao.addEventListener("click", () => { rodando = !rodando; rotulo(); seguir(); });
    $(".rb-f8").addEventListener("click", salvar);
    $(".rb-rever").addEventListener("click", () => { pos = 0; tocando = true; $(".rb-rever").hidden = true; seguir(); });
    addEventListener("keydown", (e) => { if (e.key === "F8" && !e.repeat && visivel) { e.preventDefault(); salvar(); } });
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; seguir(); }).observe(raiz);
    rotulo(); pintar();
    document.fonts?.ready.then(pintar);
  });
})();
