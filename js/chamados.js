const usuarioSalvo = localStorage.getItem("usuario");

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

const usuario = JSON.parse(usuarioSalvo);

document.getElementById("nomeTopo").textContent = usuario.nome;

const listaChamados = document.getElementById("listaChamados");

const quantidadeChamados = document.getElementById("quantidadeChamados");

const busca = document.getElementById("busca");

const statusFiltro = document.getElementById("statusFiltro");

const prioridadeFiltro = document.getElementById("prioridadeFiltro");

let chamados = [];

// =========================
// CARREGAR CHAMADOS
// =========================

async function carregarChamados() {
  try {
    const resposta = await fetch(`/api/chamados/usuario/${usuario.id}`);

    if (!resposta.ok) {
      throw new Error("Erro ao buscar chamados.");
    }

    chamados = await resposta.json();

    exibirChamados(chamados);
  } catch (erro) {
    console.error(erro);

    listaChamados.innerHTML = `

      <tr>
        <td colspan="7">
          Erro ao carregar chamados.
        </td>
      </tr>

    `;
  }
}

// =========================
// EXIBIR CHAMADOS
// =========================

function exibirChamados(lista) {
  listaChamados.innerHTML = "";

  quantidadeChamados.textContent = `${lista.length} ${
    lista.length === 1 ? "chamado" : "chamados"
  }`;

  if (lista.length === 0) {
    listaChamados.innerHTML = `

      <tr>
        <td colspan="7">
          Nenhum chamado encontrado.
        </td>
      </tr>

    `;

    return;
  }

  lista.forEach((chamado) => {
    const linha = document.createElement("tr");

    linha.innerHTML = `

        <td>
          ${formatarNumero(chamado.id)}
        </td>

        <td>
          ${chamado.titulo}
        </td>

        <td>
          ${chamado.categoria}
        </td>

        <td>

          <span class="
            prioridade
            ${classePrioridade(chamado.prioridade)}
          ">

            ${chamado.prioridade}

          </span>

        </td>

        <td>

          <span class="
            status-badge
            ${classeStatus(chamado.status)}
          ">

            ${chamado.status}

          </span>

        </td>

        <td>
          ${formatarData(chamado.data_abertura)}
        </td>

        <td>

          <a
            class="btn-detalhes"
            href="detalhes-chamado.html?id=${chamado.id}"
          >
            Ver detalhes
          </a>

        </td>

      `;

    listaChamados.appendChild(linha);
  });
}

// =========================
// FILTROS
// =========================

function aplicarFiltros() {
  const textoBusca = busca.value.toLowerCase().trim();

  const statusSelecionado = statusFiltro.value;

  const prioridadeSelecionada = prioridadeFiltro.value;

  const filtrados = chamados.filter((chamado) => {
    const titulo = chamado.titulo.toLowerCase();

    const correspondeBusca = titulo.includes(textoBusca);

    const correspondeStatus =
      !statusSelecionado || chamado.status === statusSelecionado;

    const correspondePrioridade =
      !prioridadeSelecionada || chamado.prioridade === prioridadeSelecionada;

    return correspondeBusca && correspondeStatus && correspondePrioridade;
  });

  exibirChamados(filtrados);
}

busca.addEventListener("input", aplicarFiltros);

statusFiltro.addEventListener("change", aplicarFiltros);

prioridadeFiltro.addEventListener("change", aplicarFiltros);

// =========================
// FORMATAR NÚMERO
// =========================

function formatarNumero(id) {
  return "#2026-" + String(id).padStart(4, "0");
}

// =========================
// DATA
// =========================

function formatarData(data) {
  if (!data) {
    return "-";
  }

  const dataFormatada = new Date(data.replace(" ", "T") + "Z");

  return dataFormatada.toLocaleDateString("pt-BR");
}

// =========================
// PRIORIDADE
// =========================

function classePrioridade(prioridade) {
  if (prioridade === "Baixa") {
    return "prioridade-baixa";
  }

  if (prioridade === "Média") {
    return "prioridade-media";
  }

  if (prioridade === "Alta") {
    return "prioridade-alta";
  }

  if (prioridade === "Urgente") {
    return "prioridade-urgente";
  }

  return "";
}

// =========================
// STATUS
// =========================

function classeStatus(status) {
  if (status === "Aberto") {
    return "badge-aberto";
  }

  if (status === "Em andamento") {
    return "badge-andamento";
  }

  if (status === "Concluído") {
    return "badge-concluido";
  }

  return "";
}

// =========================
// SAIR
// =========================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href = "index.html";
}

// INICIAR

carregarChamados();
