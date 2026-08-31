const usuarioSalvo = localStorage.getItem("usuario");

// =========================
// VERIFICAR LOGIN
// =========================

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

const usuario = JSON.parse(usuarioSalvo);

// =========================
// MOSTRAR USUÁRIO
// =========================

const nomeTopo = document.getElementById("nomeTopo");

if (nomeTopo) {
  nomeTopo.textContent = usuario.nome;
}

// =========================
// CARREGAR DASHBOARD
// =========================

async function carregarDashboard() {
  try {
    const resposta = await fetch(`/api/dashboard/${usuario.id}`);

    if (!resposta.ok) {
      throw new Error("Erro ao carregar dashboard");
    }

    const dados = await resposta.json();

    document.getElementById("totalChamados").textContent = dados.total;

    document.getElementById("totalAbertos").textContent = dados.abertos;

    document.getElementById("totalAndamento").textContent = dados.andamento;

    document.getElementById("totalConcluidos").textContent = dados.concluidos;
  } catch (erro) {
    console.error(erro);
  }
}

// =========================
// CHAMADOS RECENTES
// =========================

async function carregarChamados() {
  const tabela = document.getElementById("tabelaChamados");

  try {
    const resposta = await fetch(`/api/chamados/usuario/${usuario.id}`);

    const chamados = await resposta.json();

    tabela.innerHTML = "";

    if (chamados.length === 0) {
      tabela.innerHTML = `
        <tr>
          <td colspan="6">
            Nenhum chamado encontrado.
          </td>
        </tr>
      `;

      return;
    }

    const chamadosRecentes = chamados.slice(0, 5);

    chamadosRecentes.forEach((chamado) => {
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
            ${chamado.prioridade}
          </td>

          <td>
            <span class="
              status
              ${classeStatus(chamado.status)}
            ">
              ${chamado.status}
            </span>
          </td>

          <td>
            ${formatarData(chamado.data_atualizacao)}
          </td>

        `;

      linha.style.cursor = "pointer";

      linha.addEventListener("click", () => {
        window.location.href = `detalhes-chamado.html?id=${chamado.id}`;
      });

      tabela.appendChild(linha);
    });
  } catch (erro) {
    console.error(erro);

    tabela.innerHTML = `
      <tr>
        <td colspan="6">
          Erro ao carregar chamados.
        </td>
      </tr>
    `;
  }
}

// =========================
// FORMATAR NÚMERO
// =========================

function formatarNumero(id) {
  const numero = String(id).padStart(4, "0");

  return `#2026-${numero}`;
}

// =========================
// FORMATAR DATA
// =========================

function formatarData(data) {
  if (!data) {
    return "-";
  }

  const dataFormatada = new Date(data.replace(" ", "T") + "Z");

  return dataFormatada.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// =========================
// CLASSE DO STATUS
// =========================

function classeStatus(status) {
  if (status === "Aberto") {
    return "status-aberto";
  }

  if (status === "Em andamento") {
    return "status-andamento";
  }

  if (status === "Concluído") {
    return "status-concluido";
  }

  return "";
}

// =========================
// LOGOUT
// =========================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href = "index.html";
}

// =========================
// INICIAR
// =========================

carregarDashboard();

carregarChamados();
