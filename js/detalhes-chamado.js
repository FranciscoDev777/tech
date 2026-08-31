const usuarioSalvo =
  localStorage.getItem("usuario");


if (!usuarioSalvo) {

  window.location.href =
    "index.html";

}


const usuario =
  JSON.parse(usuarioSalvo);


document.getElementById(
  "nomeTopo"
).textContent = usuario.nome;


// =========================
// PEGAR ID DA URL
// =========================

const parametros =
  new URLSearchParams(
    window.location.search
  );


const chamadoId =
  parametros.get("id");


if (!chamadoId) {

  window.location.href =
    "chamados.html";

}


// =========================
// ELEMENTOS
// =========================

const tituloChamado =
  document.getElementById(
    "tituloChamado"
  );


const numeroChamado =
  document.getElementById(
    "numeroChamado"
  );


const categoriaChamado =
  document.getElementById(
    "categoriaChamado"
  );


const prioridadeChamado =
  document.getElementById(
    "prioridadeChamado"
  );


const statusChamado =
  document.getElementById(
    "statusChamado"
  );


const statusLateral =
  document.getElementById(
    "statusLateral"
  );


const descricaoChamado =
  document.getElementById(
    "descricaoChamado"
  );


const dataAbertura =
  document.getElementById(
    "dataAbertura"
  );


const dataAtualizacao =
  document.getElementById(
    "dataAtualizacao"
  );


const anexoContainer =
  document.getElementById(
    "anexoContainer"
  );


const anexoChamado =
  document.getElementById(
    "anexoChamado"
  );


const nomeSolicitante =
  document.getElementById(
    "nomeSolicitante"
  );


const emailSolicitante =
  document.getElementById(
    "emailSolicitante"
  );


const avatarLetra =
  document.getElementById(
    "avatarLetra"
  );


const listaMensagens =
  document.getElementById(
    "listaMensagens"
  );


const mensagemForm =
  document.getElementById(
    "mensagemForm"
  );


const mensagemInput =
  document.getElementById(
    "mensagem"
  );


const mensagemResposta =
  document.getElementById(
    "mensagemResposta"
  );


// =========================
// CARREGAR CHAMADO
// =========================

async function carregarChamado() {

  try {

    const resposta =
      await fetch(
        `/api/chamados/${chamadoId}`
      );


    if (!resposta.ok) {

      throw new Error(
        "Chamado não encontrado."
      );

    }


    const chamado =
      await resposta.json();


    // segurança simples:
    // impede outro usuário de abrir chamado alheio

    if (
      chamado.usuario_id !==
      usuario.id
    ) {

      alert(
        "Você não pode acessar este chamado."
      );


      window.location.href =
        "chamados.html";

      return;

    }


    tituloChamado.textContent =
      chamado.titulo;


    numeroChamado.textContent =
      `${formatarNumero(chamado.id)} • ${
        chamado.categoria
      }`;


    categoriaChamado.textContent =
      chamado.categoria;


    prioridadeChamado.textContent =
      chamado.prioridade;


    statusChamado.textContent =
      chamado.status;


    statusLateral.textContent =
      chamado.status;


    aplicarClasseStatus(
      statusChamado,
      chamado.status
    );


    descricaoChamado.textContent =
      chamado.descricao;


    dataAbertura.textContent =
      formatarData(
        chamado.data_abertura
      );


    dataAtualizacao.textContent =
      formatarData(
        chamado.data_atualizacao
      );


    nomeSolicitante.textContent =
      chamado.usuario_nome;


    emailSolicitante.textContent =
      chamado.usuario_email;


    avatarLetra.textContent =
      chamado.usuario_nome
        .charAt(0)
        .toUpperCase();


    if (
      chamado.anexo &&
      chamado.anexo.trim() !== ""
    ) {

      anexoContainer.style.display =
        "block";


      anexoChamado.textContent =
        chamado.anexo;

    }


  } catch (erro) {

    console.error(erro);


    tituloChamado.textContent =
      "Erro ao carregar chamado";

  }

}


// =========================
// CARREGAR MENSAGENS
// =========================

async function carregarMensagens() {

  try {

    const resposta =
      await fetch(
        `/api/chamados/${chamadoId}/mensagens`
      );


    if (!resposta.ok) {

      throw new Error(
        "Erro ao buscar mensagens."
      );

    }


    const mensagens =
      await resposta.json();


    listaMensagens.innerHTML =
      "";


    if (
      mensagens.length === 0
    ) {

      listaMensagens.innerHTML = `

        <p class="mensagem-vazia">
          Nenhuma mensagem adicionada ainda.
        </p>

      `;


      return;

    }


    mensagens.forEach(
      mensagem => {

        const item =
          document.createElement(
            "div"
          );


        item.className =
          "mensagem-item";


        item.innerHTML = `

          <div class="mensagem-item-topo">

            <strong>
              ${mensagem.autor}
            </strong>

            <span>
              ${formatarData(
                mensagem.data_mensagem
              )}
            </span>

          </div>

          <p>
            ${mensagem.mensagem}
          </p>

        `;


        listaMensagens.appendChild(
          item
        );

      }
    );


  } catch (erro) {

    console.error(erro);


    listaMensagens.innerHTML = `

      <p class="mensagem-vazia">
        Erro ao carregar mensagens.
      </p>

    `;

  }

}


// =========================
// ENVIAR MENSAGEM
// =========================

mensagemForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();


    const texto =
      mensagemInput
        .value
        .trim();


    if (!texto) {
      return;
    }


    mensagemResposta.textContent =
      "";


    try {

      const resposta =
        await fetch(
          `/api/chamados/${chamadoId}/mensagens`,
          {

            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({

              usuario_id:
                usuario.id,

              autor:
                usuario.nome,

              mensagem:
                texto

            })

          }
        );


      const dados =
        await resposta.json();


      if (!resposta.ok) {

        mensagemResposta.textContent =
          dados.erro ||
          "Erro ao enviar.";

        return;

      }


      mensagemInput.value = "";


      mensagemResposta.textContent =
        "Mensagem enviada!";


      carregarMensagens();


  } catch (erro) {

    console.error(erro);


    mensagemResposta.textContent =
      "Erro ao conectar ao servidor.";

  }

});


// =========================
// NÚMERO
// =========================

function formatarNumero(id) {

  return (
    "#2026-" +
    String(id).padStart(4, "0")
  );

}


// =========================
// DATA
// =========================

function formatarData(data) {

  if (!data) {

    return "-";

  }


  const dataFormatada =
    new Date(
      data.replace(
        " ",
        "T"
      ) + "Z"
    );


  return dataFormatada
    .toLocaleString(
      "pt-BR",
      {

        day: "2-digit",
        month: "2-digit",
        year: "numeric",

        hour: "2-digit",
        minute: "2-digit"

      }
    );

}


// =========================
// STATUS
// =========================

function aplicarClasseStatus(
  elemento,
  status
) {

  elemento.className =
    "status-badge";


  if (
    status === "Aberto"
  ) {

    elemento.classList.add(
      "badge-aberto"
    );

  }


  if (
    status === "Em andamento"
  ) {

    elemento.classList.add(
      "badge-andamento"
    );

  }


  if (
    status === "Concluído"
  ) {

    elemento.classList.add(
      "badge-concluido"
    );

  }

}


// =========================
// SAIR
// =========================

function sair() {

  localStorage.removeItem(
    "usuario"
  );


  window.location.href =
    "index.html";

}


// =========================
// INICIAR
// =========================

carregarChamado();

carregarMensagens();