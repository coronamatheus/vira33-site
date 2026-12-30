document.addEventListener("DOMContentLoaded", function () {
  var ENDPOINT = "https://formspree.io/f/xvkanwko";
  var EMAIL = "contato@vira33.com.br";
  document.querySelectorAll("[data-ano]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  document.documentElement.classList.add("js");

  var toggle = document.querySelector(".nav-toggle"), menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var aberto = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) { menu.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  var form = document.getElementById("form-contato");
  if (!form) return;

  // No celular, esconde o botão flutuante do WhatsApp enquanto o formulário está visível.
  var wpp = document.querySelector(".wpp");
  if (wpp && "IntersectionObserver" in window) {
    new IntersectionObserver(function (itens) {
      wpp.classList.toggle("is-hidden", itens[itens.length - 1].isIntersecting);
    }).observe(form);
  }

  if (location.hash === "#lista-de-espera") form.querySelector('input[value="lista-de-espera"]').checked = true;
  var status = document.getElementById("form-status");
  function mostrar(msg, tipo) { status.textContent = msg; status.className = "form-status show " + tipo; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll(".field").forEach(function (f) {
      var c = f.querySelector("input, select");
      var v = c.checkValidity();
      f.classList.toggle("invalid", !v);
      c.setAttribute("aria-invalid", v ? "false" : "true");
      if (!v) ok = false;
    });
    if (!ok) { mostrar("Revise os campos destacados e tente novamente.", "err"); return; }
    var d = Object.fromEntries(new FormData(form).entries());
    if (d.website) return;
    delete d.website;
    d.consentimento = true;
    d.consentimento_em = new Date().toISOString();

    if (!ENDPOINT) {
      var corpo = "Nome: " + d.nome + "\nEscritório: " + d.escritorio + "\nE-mail: " + d.email +
        "\nWhatsApp: " + d.whatsapp + "\nClientes: " + d.clientes + "\nPedido: " + d.tipo +
        "\nConsentimento: sim, em " + d.consentimento_em;
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Contato pelo site Vira33") +
        "&body=" + encodeURIComponent(corpo);
      mostrar("Abrimos o seu programa de e-mail com a mensagem pronta. Envie para concluir.", "ok");
      return;
    }
    var botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error(); form.reset(); mostrar("Recebemos seu contato. Retornaremos em breve.", "ok"); })
      .catch(function () { mostrar("Não foi possível enviar agora. Escreva para " + EMAIL + ".", "err"); })
      .finally(function () { botao.disabled = false; });
  });
});
