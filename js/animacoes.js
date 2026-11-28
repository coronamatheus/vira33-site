(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anim");

  function iniciar() {
    // barra de progresso e sombra do cabeçalho
    var barra = document.createElement("div");
    barra.className = "progresso";
    barra.setAttribute("aria-hidden", "true");
    document.body.appendChild(barra);
    var topo = document.querySelector(".site-header"), pendente = false;
    function rolar() {
      var total = document.documentElement.scrollHeight - innerHeight;
      barra.style.transform = "scaleX(" + (total > 0 ? scrollY / total : 0) + ")";
      if (topo) topo.classList.toggle("rolou", scrollY > 8);
      pendente = false;
    }
    addEventListener("scroll", function () { if (!pendente) { pendente = true; requestAnimationFrame(rolar); } }, { passive: true });
    rolar();

    var h1 = document.querySelector(".hero h1");
    if (h1) h1.innerHTML = h1.innerHTML.replace("vira serviço", '<span class="marca-texto">vira serviço</span>');

    // números do painel contam até o valor
    document.querySelectorAll(".kpi b").forEach(function (el) {
      var alvo = parseInt(el.textContent, 10), inicio = null;
      if (!alvo) return;
      el.textContent = "0";
      setTimeout(function () {
        requestAnimationFrame(function passo(t) {
          inicio = inicio || t;
          var p = Math.min((t - inicio) / 1100, 1);
          el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(passo);
        });
      }, 500);
      setTimeout(function () { el.textContent = alvo; }, 2200);   // garantia se a aba estiver em segundo plano
    });

    // blocos aparecem ao entrar na tela, em sequência dentro do mesmo grupo
    var alvos = document.querySelectorAll(".section-head, .card, .step, .plan, .split > *, .chips li, .callout, .cta-final .container > *, .contact-grid > *");
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        obs.unobserve(el);
        el.classList.add("rv-in");
        if (el.parentElement.classList.contains("steps")) el.parentElement.classList.add("visto");
        // devolve o elemento ao estado normal para o efeito de mouse funcionar
        setTimeout(function () { el.classList.remove("rv", "rv-in"); el.style.removeProperty("--atraso"); }, 1100);
      });
    }, { threshold: 0.12 });
    alvos.forEach(function (el) {
      var irmaos = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty("--atraso", (irmaos % 4) * 0.09 + "s");
      el.classList.add("rv");
      obs.observe(el);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
