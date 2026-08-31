const usuarioSalvo = localStorage.getItem("usuario");

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

const usuario = JSON.parse(usuarioSalvo);

document.getElementById("nomeTopo").textContent = usuario.nome;

// =========================
// ABRIR E FECHAR FAQ
// =========================

const perguntas = document.querySelectorAll(".faq-pergunta");

perguntas.forEach((pergunta) => {
  pergunta.addEventListener("click", () => {
    const item = pergunta.parentElement;

    item.classList.toggle("ativo");
  });
});

// =========================
// BUSCA
// =========================

const buscaFaq = document.getElementById("buscaFaq");

const itensFaq = document.querySelectorAll(".faq-item");

buscaFaq.addEventListener("input", () => {
  const texto = buscaFaq.value.toLowerCase().trim();

  itensFaq.forEach((item) => {
    const conteudo = item.textContent.toLowerCase();

    if (conteudo.includes(texto)) {
      item.style.display = "block";
    } else {
      item.style.display = "none";
    }
  });
});

// =========================
// SAIR
// =========================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href = "index.html";
}
