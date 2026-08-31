const usuarioSalvo = localStorage.getItem("usuario");

// VERIFICAR LOGIN

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

const usuario = JSON.parse(usuarioSalvo);

// NOME DO USUÁRIO

document.getElementById("nomeTopo").textContent = usuario.nome;

// ELEMENTOS

const chamadoForm = document.getElementById("chamadoForm");

const descricao = document.getElementById("descricao");

const contadorDescricao = document.getElementById("contadorDescricao");

const anexo = document.getElementById("anexo");

const nomeArquivo = document.getElementById("nomeArquivo");

const mensagemChamado = document.getElementById("mensagemChamado");

// =========================
// CONTADOR
// =========================

descricao.addEventListener("input", () => {
  contadorDescricao.textContent = descricao.value.length;
});

// =========================
// ARQUIVO
// =========================

anexo.addEventListener("change", () => {
  if (!anexo.files.length) {
    nomeArquivo.textContent = "";

    return;
  }

  const arquivo = anexo.files[0];

  const limite = 5 * 1024 * 1024;

  if (arquivo.size > limite) {
    mostrarMensagem("O arquivo deve possuir no máximo 5 MB.", "erro");

    anexo.value = "";

    nomeArquivo.textContent = "";

    return;
  }

  nomeArquivo.textContent = `Arquivo selecionado: ${arquivo.name}`;
});

// =========================
// ENVIAR CHAMADO
// =========================

chamadoForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const categoria = document.getElementById("categoria").value;

  const prioridade = document.getElementById("prioridade").value;

  const titulo = document.getElementById("titulo").value.trim();

  const textoDescricao = descricao.value.trim();

  if (!categoria || !prioridade || !titulo || !textoDescricao) {
    mostrarMensagem("Preencha todos os campos obrigatórios.", "erro");

    return;
  }

  let nomeDoAnexo = "";

  if (anexo.files.length) {
    nomeDoAnexo = anexo.files[0].name;
  }

  try {
    const resposta = await fetch("/api/chamados", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        usuario_id: usuario.id,

        categoria,

        prioridade,

        titulo,

        descricao: textoDescricao,

        anexo: nomeDoAnexo,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(dados.erro || "Erro ao abrir chamado.", "erro");

      return;
    }

    mostrarMensagem(
      `Chamado #2026-${String(dados.id).padStart(4, "0")} aberto com sucesso!`,
      "sucesso",
    );

    chamadoForm.reset();

    contadorDescricao.textContent = "0";

    nomeArquivo.textContent = "";

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1200);
  } catch (erro) {
    console.error(erro);

    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
});

// =========================
// MENSAGEM
// =========================

function mostrarMensagem(texto, tipo) {
  mensagemChamado.textContent = texto;

  mensagemChamado.className =
    tipo === "sucesso" ? "chamado-sucesso" : "chamado-erro";
}

// =========================
// LOGOUT
// =========================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href = "index.html";
}
