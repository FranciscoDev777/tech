const usuarioSalvo =
  localStorage.getItem("usuario");


if (!usuarioSalvo) {
  window.location.href =
    "index.html";
}


const usuario =
  JSON.parse(usuarioSalvo);


// ======================================
// PERMISSÃO
// ======================================

if (
  usuario.tipo !== "tecnico" &&
  usuario.tipo !== "admin"
) {
  window.location.href =
    "dashboard.html";
}


// ======================================
// NOME
// ======================================

document.getElementById(
  "nomeTopo"
).textContent =
  usuario.nome;


// ======================================
// ADMIN OU TÉCNICO
// ======================================

if (usuario.tipo === "admin") {

  document.getElementById(
    "tituloTopo"
  ).textContent =
    "Administração";


  document.getElementById(
    "tipoTopo"
  ).textContent =
    "Admin";


  document.getElementById(
    "tituloSidebar"
  ).textContent =
    "Administração";


  document.getElementById(
    "tituloPagina"
  ).textContent =
    "Gerenciar Chamados";


  document.getElementById(
    "subtituloPagina"
  ).textContent =
    "Acompanhe e gerencie os chamados do sistema.";


  document.getElementById(
    "linkAdminUsuarios"
  ).style.display =
    "block";

} else {

  document.getElementById(
    "tituloTopo"
  ).textContent =
    "Painel Técnico";


  document.getElementById(
    "tipoTopo"
  ).textContent =
    "Técnico";


  document.getElementById(
    "tituloSidebar"
  ).textContent =
    "Atendimento";


  document.getElementById(
    "tituloPagina"
  ).textContent =
    "Painel Técnico";


  document.getElementById(
    "subtituloPagina"
  ).textContent =
    "Consulte e gerencie os chamados.";

}


// ======================================
// ELEMENTOS
// ======================================

const tabela =
  document.getElementById(
    "tabelaChamados"
  );


const quantidadeChamados =
  document.getElementById(
    "quantidadeChamados"
  );


const busca =
  document.getElementById(
    "busca"
  );


const filtroStatus =
  document.getElementById(
    "filtroStatus"
  );


const filtroPrioridade =
  document.getElementById(
    "filtroPrioridade"
  );


let chamados = [];


// ======================================
// CARREGAR
// ======================================

async function carregarChamados() {

  try {

    const resposta =
      await fetch(
        "/api/chamados"
      );


    if (!resposta.ok) {
      throw new Error(
        "Erro ao carregar chamados."
      );
    }


    chamados =
      await resposta.json();


    atualizarCards();

    aplicarFiltros();

  } catch (erro) {

    console.error(erro);


    tabela.innerHTML = `

      <tr>

        <td colspan="7">
          Erro ao carregar chamados.
        </td>

      </tr>

    `;

  }

}


// ======================================
// CARDS
// ======================================

function atualizarCards() {

  const abertos =
    chamados.filter(
      chamado =>
        chamado.status === "Aberto"
    ).length;


  const andamento =
    chamados.filter(
      chamado =>
        chamado.status ===
        "Em andamento"
    ).length;


  const concluidos =
    chamados.filter(
      chamado =>
        chamado.status ===
        "Concluído"
    ).length;


  document.getElementById(
    "totalChamados"
  ).textContent =
    chamados.length;


  document.getElementById(
    "totalAbertos"
  ).textContent =
    abertos;


  document.getElementById(
    "totalAndamento"
  ).textContent =
    andamento;


  document.getElementById(
    "totalConcluidos"
  ).textContent =
    concluidos;

}


// ======================================
// EXIBIR
// ======================================

function exibirChamados(lista) {

  tabela.innerHTML =
    "";


  quantidadeChamados.textContent =
    `${lista.length} ${
      lista.length === 1
        ? "chamado"
        : "chamados"
    }`;


  if (lista.length === 0) {

    tabela.innerHTML = `

      <tr>

        <td colspan="7">
          Nenhum chamado encontrado.
        </td>

      </tr>

    `;

    return;

  }


  lista.forEach(chamado => {

    const linha =
      document.createElement(
        "tr"
      );


    linha.innerHTML = `

      <td>
        ${formatarNumero(chamado.id)}
      </td>


      <td>
        ${chamado.usuario_nome || "-"}
      </td>


      <td>
        ${chamado.titulo}
      </td>


      <td>
        ${chamado.categoria}
      </td>


      <td>

        <span
          class="
            prioridade
            ${classePrioridade(
              chamado.prioridade
            )}
          "
        >
          ${chamado.prioridade}
        </span>

      </td>


      <td>

        <select
          class="status-select"
          data-id="${chamado.id}"
        >

          <option
            value="Aberto"
            ${
              chamado.status ===
              "Aberto"
                ? "selected"
                : ""
            }
          >
            Aberto
          </option>


          <option
            value="Em andamento"
            ${
              chamado.status ===
              "Em andamento"
                ? "selected"
                : ""
            }
          >
            Em andamento
          </option>


          <option
            value="Concluído"
            ${
              chamado.status ===
              "Concluído"
                ? "selected"
                : ""
            }
          >
            Concluído
          </option>

        </select>

      </td>


      <td>

        <a
          href="detalhes-tecnico.html?id=${chamado.id}"
          class="btn-tecnico-detalhes"
        >
          Abrir
        </a>

      </td>

    `;


    tabela.appendChild(
      linha
    );

  });


  ativarStatus();

}


// ======================================
// ALTERAR STATUS
// ======================================

function ativarStatus() {

  const selects =
    document.querySelectorAll(
      ".status-select"
    );


  selects.forEach(select => {

    select.addEventListener(
      "change",
      async () => {

        const id =
          select.dataset.id;


        const status =
          select.value;


        try {

          const resposta =
            await fetch(
              `/api/chamados/${id}/status`,
              {

                method: "PUT",

                headers: {
                  "Content-Type":
                    "application/json"
                },

                body:
                  JSON.stringify({
                    status
                  })

              }
            );


          const dados =
            await resposta.json();


          if (!resposta.ok) {

            alert(
              dados.erro ||
              "Erro ao alterar status."
            );


            await carregarChamados();

            return;

          }


          const encontrado =
            chamados.find(
              chamado =>
                chamado.id == id
            );


          if (encontrado) {
            encontrado.status =
              status;
          }


          atualizarCards();

          aplicarFiltros();


        } catch (erro) {

          console.error(erro);


          alert(
            "Erro ao conectar ao servidor."
          );

        }

      }
    );

  });

}


// ======================================
// FILTROS
// ======================================

function aplicarFiltros() {

  const texto =
    busca.value
      .trim()
      .toLowerCase();


  const status =
    filtroStatus.value;


  const prioridade =
    filtroPrioridade.value;


  const filtrados =
    chamados.filter(chamado => {

      const conteudo = `
        ${chamado.titulo || ""}
        ${chamado.usuario_nome || ""}
        ${chamado.categoria || ""}
      `.toLowerCase();


      const buscaOk =
        conteudo.includes(texto);


      const statusOk =
        !status ||
        chamado.status === status;


      const prioridadeOk =
        !prioridade ||
        chamado.prioridade ===
        prioridade;


      return (
        buscaOk &&
        statusOk &&
        prioridadeOk
      );

    });


  exibirChamados(
    filtrados
  );

}


busca.addEventListener(
  "input",
  aplicarFiltros
);


filtroStatus.addEventListener(
  "change",
  aplicarFiltros
);


filtroPrioridade.addEventListener(
  "change",
  aplicarFiltros
);


// ======================================
// PRIORIDADE
// ======================================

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


// ======================================
// NÚMERO
// ======================================

function formatarNumero(id) {

  return (
    "#2026-" +
    String(id).padStart(
      4,
      "0"
    )
  );

}


// ======================================
// SAIR
// ======================================

function sair() {

  localStorage.removeItem(
    "usuario"
  );


  window.location.href =
    "index.html";

}


// ======================================
// INICIAR
// ======================================

carregarChamados();