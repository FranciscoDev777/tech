const usuarioSalvo = localStorage.getItem("usuario");

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

const usuario = JSON.parse(usuarioSalvo);

if (usuario.tipo !== "admin") {
  window.location.href = "dashboard.html";
}

document.getElementById("nomeTopo").textContent = usuario.nome;


// ======================================
// ELEMENTOS
// ======================================

const tabelaUsuarios = document.getElementById("tabelaUsuarios");
const quantidadeUsuarios = document.getElementById("quantidadeUsuarios");

const buscaUsuario = document.getElementById("buscaUsuario");
const filtroTipo = document.getElementById("filtroTipo");

let usuarios = [];


// ======================================
// CARREGAR USUÁRIOS
// ======================================

async function carregarUsuarios() {
  try {
    const resposta = await fetch("/api/usuarios");

    if (!resposta.ok) {
      throw new Error("Erro ao carregar usuários.");
    }

    usuarios = await resposta.json();

    atualizarCards();
    aplicarFiltros();
  } catch (erro) {
    console.error(erro);

    tabelaUsuarios.innerHTML = `
      <tr>
        <td colspan="6">
          Erro ao carregar usuários.
        </td>
      </tr>
    `;
  }
}


// ======================================
// CARDS
// ======================================

function atualizarCards() {
  const comuns = usuarios.filter(
    item => item.tipo === "usuario"
  ).length;

  const tecnicos = usuarios.filter(
    item => item.tipo === "tecnico"
  ).length;

  const admins = usuarios.filter(
    item => item.tipo === "admin"
  ).length;

  document.getElementById("totalUsuarios").textContent =
    usuarios.length;

  document.getElementById("usuariosComuns").textContent =
    comuns;

  document.getElementById("totalTecnicos").textContent =
    tecnicos;

  document.getElementById("totalAdmins").textContent =
    admins;
}


// ======================================
// MOSTRAR USUÁRIOS
// ======================================

function exibirUsuarios(lista) {
  tabelaUsuarios.innerHTML = "";

  quantidadeUsuarios.textContent =
    `${lista.length} ${lista.length === 1 ? "usuário" : "usuários"}`;

  if (lista.length === 0) {
    tabelaUsuarios.innerHTML = `
      <tr>
        <td colspan="6">
          Nenhum usuário encontrado.
        </td>
      </tr>
    `;

    return;
  }

  lista.forEach(item => {
    const linha = document.createElement("tr");

    let acao;

    if (item.tipo === "admin") {
      acao = `
        <strong>
          Administrador
        </strong>
      `;
    } else {
      acao = `
        <select
          class="tipo-select"
          data-id="${item.id}"
        >

          <option
            value="usuario"
            ${item.tipo === "usuario" ? "selected" : ""}
          >
            Usuário
          </option>

          <option
            value="tecnico"
            ${item.tipo === "tecnico" ? "selected" : ""}
          >
            Técnico
          </option>

        </select>
      `;
    }

    linha.innerHTML = `
      <td>${item.id}</td>

      <td>${item.nome}</td>

      <td>${item.email}</td>

      <td>
        ${item.departamento || "-"}
      </td>

      <td>
        ${formatarTipo(item.tipo)}
      </td>

      <td>
        ${acao}
      </td>
    `;

    tabelaUsuarios.appendChild(linha);
  });

  ativarAlteracaoTipo();
}


// ======================================
// FORMATAR TIPO
// ======================================

function formatarTipo(tipo) {
  if (tipo === "admin") {
    return "Administrador";
  }

  if (tipo === "tecnico") {
    return "Técnico";
  }

  return "Usuário";
}


// ======================================
// ALTERAR USUÁRIO / TÉCNICO
// ======================================

function ativarAlteracaoTipo() {
  const selects = document.querySelectorAll(".tipo-select");

  selects.forEach(select => {
    select.addEventListener("change", async () => {
      const id = select.dataset.id;

      const novoTipo = select.value;

      try {
        const resposta = await fetch(
          `/api/usuarios/${id}/tipo`,
          {
            method: "PUT",

            headers: {
              "Content-Type": "application/json",
            },

            body: JSON.stringify({
              tipo: novoTipo,
            }),
          }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
          alert(
            dados.erro ||
            "Erro ao alterar tipo."
          );

          await carregarUsuarios();

          return;
        }

        await carregarUsuarios();
      } catch (erro) {
        console.error(erro);

        alert(
          "Erro ao conectar ao servidor."
        );

        await carregarUsuarios();
      }
    });
  });
}


// ======================================
// FILTROS
// ======================================

function aplicarFiltros() {
  const texto = buscaUsuario
    .value
    .trim()
    .toLowerCase();

  const tipo = filtroTipo.value;

  const filtrados = usuarios.filter(item => {
    const conteudo = `
      ${item.nome || ""}
      ${item.email || ""}
      ${item.departamento || ""}
    `.toLowerCase();

    const buscaOk =
      conteudo.includes(texto);

    const tipoOk =
      !tipo ||
      item.tipo === tipo;

    return buscaOk && tipoOk;
  });

  exibirUsuarios(filtrados);
}


buscaUsuario.addEventListener(
  "input",
  aplicarFiltros
);

filtroTipo.addEventListener(
  "change",
  aplicarFiltros
);


// ======================================
// MODAL ADICIONAR TÉCNICO
// ======================================

const btnNovoTecnico =
  document.getElementById("btnNovoTecnico");

const modalTecnico =
  document.getElementById("modalTecnico");

const fecharModalTecnico =
  document.getElementById("fecharModalTecnico");

const cancelarTecnico =
  document.getElementById("cancelarTecnico");

const formTecnico =
  document.getElementById("formTecnico");

const mensagemTecnico =
  document.getElementById("mensagemTecnico");


function abrirModalTecnico() {
  modalTecnico.classList.add("ativo");

  mensagemTecnico.textContent = "";
}


function fecharModal() {
  modalTecnico.classList.remove("ativo");

  formTecnico.reset();

  document.getElementById(
    "tecnicoDepartamento"
  ).value = "TI";

  mensagemTecnico.textContent = "";

  mensagemTecnico.className =
    "mensagem-perfil";
}


btnNovoTecnico.addEventListener(
  "click",
  abrirModalTecnico
);


fecharModalTecnico.addEventListener(
  "click",
  fecharModal
);


cancelarTecnico.addEventListener(
  "click",
  fecharModal
);


modalTecnico.addEventListener(
  "click",
  event => {
    if (event.target === modalTecnico) {
      fecharModal();
    }
  }
);


// ======================================
// CADASTRAR TÉCNICO
// ======================================

formTecnico.addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const nome = document
      .getElementById("tecnicoNome")
      .value
      .trim();

    const email = document
      .getElementById("tecnicoEmail")
      .value
      .trim();

    const telefone = document
      .getElementById("tecnicoTelefone")
      .value
      .trim();

    const departamento = document
      .getElementById("tecnicoDepartamento")
      .value
      .trim();

    const senha = document
      .getElementById("tecnicoSenha")
      .value;

    if (!nome || !email || !senha) {
      mostrarMensagemTecnico(
        "Preencha nome, e-mail e senha.",
        "erro"
      );

      return;
    }

    if (senha.length < 4) {
      mostrarMensagemTecnico(
        "A senha precisa ter pelo menos 4 caracteres.",
        "erro"
      );

      return;
    }

    try {
      const resposta = await fetch(
        "/api/tecnicos",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            nome,
            email,
            telefone,
            departamento,
            senha,
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        mostrarMensagemTecnico(
          dados.erro ||
          "Erro ao cadastrar técnico.",
          "erro"
        );

        return;
      }

      mostrarMensagemTecnico(
        "Técnico cadastrado com sucesso!",
        "sucesso"
      );

      await carregarUsuarios();

      setTimeout(() => {
        fecharModal();
      }, 1000);
    } catch (erro) {
      console.error(erro);

      mostrarMensagemTecnico(
        "Erro ao conectar ao servidor.",
        "erro"
      );
    }
  }
);


function mostrarMensagemTecnico(texto, tipo) {
  mensagemTecnico.textContent = texto;

  if (tipo === "sucesso") {
    mensagemTecnico.className =
      "mensagem-perfil perfil-mensagem-sucesso";
  } else {
    mensagemTecnico.className =
      "mensagem-perfil perfil-mensagem-erro";
  }
}


// ======================================
// SAIR
// ======================================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href =
    "index.html";
}


// ======================================
// INICIAR
// ======================================

carregarUsuarios();