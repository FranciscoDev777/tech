alert("detalhes-tecnico.js carregou");

const usuarioSalvo = localStorage.getItem("usuario");

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

const usuario = JSON.parse(usuarioSalvo);

// ======================================
// PERMISSÃO
// ======================================

if (usuario.tipo !== "tecnico" && usuario.tipo !== "admin") {
  window.location.href = "dashboard.html";
}

// ======================================
// CONFIGURAR TOPO
// ======================================

const nomeTopo = document.getElementById("nomeTopo");

if (nomeTopo) {
  nomeTopo.textContent = usuario.nome || "Usuário";
}

const tituloTopo = document.getElementById("tituloTopo");
const tipoTopo = document.getElementById("tipoTopo");
const tituloSidebar = document.getElementById("tituloSidebar");
const linkUsuariosAdmin = document.getElementById("linkUsuariosAdmin");

if (usuario.tipo === "admin") {
  if (tituloTopo) {
    tituloTopo.textContent = "Administração";
  }

  if (tipoTopo) {
    tipoTopo.textContent = "Admin";
  }

  if (tituloSidebar) {
    tituloSidebar.textContent = "Administração";
  }

  if (linkUsuariosAdmin) {
    linkUsuariosAdmin.style.display = "block";
  }
} else {
  if (tituloTopo) {
    tituloTopo.textContent = "Painel Técnico";
  }

  if (tipoTopo) {
    tipoTopo.textContent = "Suporte";
  }

  if (tituloSidebar) {
    tituloSidebar.textContent = "Atendimento";
  }

  if (linkUsuariosAdmin) {
    linkUsuariosAdmin.style.display = "none";
  }
}

// ======================================
// PEGAR ID DO CHAMADO
// ======================================

const parametros = new URLSearchParams(window.location.search);

const chamadoId = parametros.get("id");

console.log("ID do chamado:", chamadoId);

if (!chamadoId) {
  alert("ID do chamado não encontrado.");

  window.location.href = "tecnico.html";
}

// ======================================
// ELEMENTOS
// ======================================

const tituloChamado = document.getElementById("tituloChamado");

const numeroChamado = document.getElementById("numeroChamado");

const usuarioChamado = document.getElementById("usuarioChamado");

const emailChamado = document.getElementById("emailChamado");

const categoriaChamado = document.getElementById("categoriaChamado");

const prioridadeChamado = document.getElementById("prioridadeChamado");

const statusChamado = document.getElementById("statusChamado");

const dataAbertura = document.getElementById("dataAbertura");

const dataAtualizacao = document.getElementById("dataAtualizacao");

const descricaoChamado = document.getElementById("descricaoChamado");

const anexoContainer = document.getElementById("anexoContainer");

const anexoChamado = document.getElementById("anexoChamado");

const nomeSolicitante = document.getElementById("nomeSolicitante");

const emailSolicitante = document.getElementById("emailSolicitante");

const avatarLetra = document.getElementById("avatarLetra");

const alterarStatus = document.getElementById("alterarStatus");

const btnSalvarStatus = document.getElementById("btnSalvarStatus");

const mensagemStatus = document.getElementById("mensagemStatus");

const listaMensagens = document.getElementById("listaMensagens");

const mensagemForm = document.getElementById("mensagemForm");

const mensagemInput = document.getElementById("mensagem");

const mensagemResposta = document.getElementById("mensagemResposta");

// ======================================
// CARREGAR CHAMADO
// ======================================

async function carregarChamado() {
  try {
    console.log("Buscando:", `/api/chamados/${chamadoId}`);

    const resposta = await fetch(`/api/chamados/${chamadoId}`);

    console.log("Status resposta chamado:", resposta.status);

    const chamado = await resposta.json();

    console.log("Chamado recebido:", chamado);

    if (!resposta.ok) {
      throw new Error(chamado.erro || "Erro ao carregar chamado.");
    }

    if (tituloChamado) {
      tituloChamado.textContent = chamado.titulo || "Sem título";
    }

    if (numeroChamado) {
      numeroChamado.textContent = formatarNumero(chamado.id);
    }

    if (usuarioChamado) {
      usuarioChamado.textContent = chamado.usuario_nome || "-";
    }

    if (emailChamado) {
      emailChamado.textContent = chamado.usuario_email || "-";
    }

    if (categoriaChamado) {
      categoriaChamado.textContent = chamado.categoria || "-";
    }

    if (prioridadeChamado) {
      prioridadeChamado.textContent = chamado.prioridade || "-";
    }

    if (statusChamado) {
      statusChamado.textContent = chamado.status || "Aberto";

      aplicarClasseStatus(statusChamado, chamado.status);
    }

    if (alterarStatus) {
      alterarStatus.value = chamado.status || "Aberto";
    }

    if (descricaoChamado) {
      descricaoChamado.textContent = chamado.descricao || "-";
    }

    if (dataAbertura) {
      dataAbertura.textContent = formatarData(chamado.data_abertura);
    }

    if (dataAtualizacao) {
      dataAtualizacao.textContent = formatarData(chamado.data_atualizacao);
    }

    if (nomeSolicitante) {
      nomeSolicitante.textContent = chamado.usuario_nome || "Usuário";
    }

    if (emailSolicitante) {
      emailSolicitante.textContent = chamado.usuario_email || "-";
    }

    if (avatarLetra) {
      const nome = chamado.usuario_nome || "U";

      avatarLetra.textContent = nome.charAt(0).toUpperCase();
    }

    if (chamado.anexo && chamado.anexo.trim() !== "") {
      if (anexoContainer) {
        anexoContainer.style.display = "block";
      }

      if (anexoChamado) {
        anexoChamado.textContent = chamado.anexo;
      }
    } else {
      if (anexoContainer) {
        anexoContainer.style.display = "none";
      }
    }
  } catch (erro) {
    console.error("ERRO AO CARREGAR CHAMADO:", erro);

    if (tituloChamado) {
      tituloChamado.textContent = "Erro ao carregar chamado";
    }

    if (numeroChamado) {
      numeroChamado.textContent = erro.message;
    }
  }
}

// ======================================
// CARREGAR MENSAGENS
// ======================================

async function carregarMensagens() {
  try {
    const resposta = await fetch(`/api/chamados/${chamadoId}/mensagens`);

    const mensagens = await resposta.json();

    console.log("Mensagens:", mensagens);

    if (!resposta.ok) {
      throw new Error("Erro ao carregar mensagens.");
    }

    if (!listaMensagens) {
      return;
    }

    listaMensagens.innerHTML = "";

    if (mensagens.length === 0) {
      listaMensagens.innerHTML = `
        <p class="mensagem-vazia">
          Nenhuma mensagem adicionada ainda.
        </p>
      `;

      return;
    }

    mensagens.forEach((mensagem) => {
      const item = document.createElement("div");

      item.className = "mensagem-item";

      item.innerHTML = `
          <div class="mensagem-item-topo">

            <strong>
              ${mensagem.autor || "Usuário"}
            </strong>

            <span>
              ${formatarData(mensagem.data_mensagem)}
            </span>

          </div>

          <p>
            ${mensagem.mensagem || ""}
          </p>
        `;

      listaMensagens.appendChild(item);
    });
  } catch (erro) {
    console.error("ERRO NAS MENSAGENS:", erro);

    if (listaMensagens) {
      listaMensagens.innerHTML = `
        <p class="mensagem-vazia">
          Erro ao carregar mensagens.
        </p>
      `;
    }
  }
}

// ======================================
// ALTERAR STATUS
// ======================================

if (btnSalvarStatus && alterarStatus) {
  btnSalvarStatus.addEventListener("click", async () => {
    const novoStatus = alterarStatus.value;

    if (mensagemStatus) {
      mensagemStatus.textContent = "";
    }

    try {
      const resposta = await fetch(`/api/chamados/${chamadoId}/status`, {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          status: novoStatus,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        if (mensagemStatus) {
          mensagemStatus.style.color = "#b91c1c";

          mensagemStatus.textContent = dados.erro || "Erro ao alterar status.";
        }

        return;
      }

      if (mensagemStatus) {
        mensagemStatus.style.color = "#15803d";

        mensagemStatus.textContent = "Status atualizado!";
      }

      await carregarChamado();
    } catch (erro) {
      console.error(erro);

      if (mensagemStatus) {
        mensagemStatus.style.color = "#b91c1c";

        mensagemStatus.textContent = "Erro ao conectar ao servidor.";
      }
    }
  });
}

// ======================================
// ENVIAR RESPOSTA
// ======================================

if (mensagemForm && mensagemInput) {
  mensagemForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const texto = mensagemInput.value.trim();

    if (!texto) {
      return;
    }

    try {
      const resposta = await fetch(`/api/chamados/${chamadoId}/mensagens`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          usuario_id: usuario.id,

          autor: usuario.nome,

          mensagem: texto,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        if (mensagemResposta) {
          mensagemResposta.style.color = "#b91c1c";

          mensagemResposta.textContent =
            dados.erro || "Erro ao enviar mensagem.";
        }

        return;
      }

      mensagemInput.value = "";

      if (mensagemResposta) {
        mensagemResposta.style.color = "#15803d";

        mensagemResposta.textContent = "Resposta enviada!";
      }

      await carregarMensagens();
    } catch (erro) {
      console.error(erro);

      if (mensagemResposta) {
        mensagemResposta.style.color = "#b91c1c";

        mensagemResposta.textContent = "Erro ao conectar ao servidor.";
      }
    }
  });
}

// ======================================
// CLASSE STATUS
// ======================================

function aplicarClasseStatus(elemento, status) {
  if (!elemento) {
    return;
  }

  elemento.className = "status-badge";

  if (status === "Aberto") {
    elemento.classList.add("badge-aberto");
  }

  if (status === "Em andamento") {
    elemento.classList.add("badge-andamento");
  }

  if (status === "Concluído") {
    elemento.classList.add("badge-concluido");
  }
}

// ======================================
// FORMATAR NÚMERO
// ======================================

function formatarNumero(id) {
  return "#2026-" + String(id).padStart(4, "0");
}

// ======================================
// FORMATAR DATA
// ======================================

function formatarData(data) {
  if (!data) {
    return "-";
  }

  try {
    const dataFormatada = new Date(data.replace(" ", "T") + "Z");

    return dataFormatada.toLocaleString("pt-BR", {
      day: "2-digit",

      month: "2-digit",

      year: "numeric",

      hour: "2-digit",

      minute: "2-digit",
    });
  } catch (erro) {
    return data;
  }
}

// ======================================
// SAIR
// ======================================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href = "index.html";
}

// ======================================
// INICIAR
// ======================================

console.log("Detalhes iniciado.");

carregarChamado();

carregarMensagens();
