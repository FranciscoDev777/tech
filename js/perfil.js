const usuarioSalvo = localStorage.getItem("usuario");

if (!usuarioSalvo) {
  window.location.href = "index.html";
}

let usuario = JSON.parse(usuarioSalvo);

// ======================================
// ELEMENTOS DO PERFIL
// ======================================

const nomeTopo = document.getElementById("nomeTopo");

const tipoTopo = document.getElementById("tipoTopo");

const fotoTopo = document.getElementById("fotoTopo");

const letraTopo = document.getElementById("letraTopo");

const nomeInput = document.getElementById("nome");

const emailInput = document.getElementById("email");

const telefoneInput = document.getElementById("telefone");

const departamentoInput = document.getElementById("departamento");

const perfilForm = document.getElementById("perfilForm");

const senhaForm = document.getElementById("senhaForm");

const mensagemPerfil = document.getElementById("mensagemPerfil");

const mensagemSenha = document.getElementById("mensagemSenha");

const avatarPerfil = document.getElementById("avatarPerfil");

const fotoPerfil = document.getElementById("fotoPerfil");

const nomeResumo = document.getElementById("nomeResumo");

const emailResumo = document.getElementById("emailResumo");

const departamentoResumo = document.getElementById("departamentoResumo");

const tipoResumo = document.getElementById("tipoResumo");

// ======================================
// ELEMENTOS DA FOTO
// ======================================

const inputFotoPerfil = document.getElementById("inputFotoPerfil");

const btnSalvarFoto = document.getElementById("btnSalvarFoto");

const mensagemFoto = document.getElementById("mensagemFoto");

const previewNovaFoto = document.getElementById("previewNovaFoto");

// ======================================
// CARREGAR PERFIL
// ======================================

async function carregarPerfil() {
  try {
    const resposta = await fetch(`/api/usuarios/${usuario.id}`);

    if (!resposta.ok) {
      throw new Error("Erro ao carregar perfil");
    }

    const dados = await resposta.json();

    usuario = {
      ...usuario,
      ...dados,
    };

    localStorage.setItem("usuario", JSON.stringify(usuario));

    atualizarTela();
  } catch (erro) {
    console.error(erro);
  }
}

// ======================================
// ATUALIZAR TELA
// ======================================

function atualizarTela() {
  const nome = usuario.nome || "Usuário";

  // TOPO

  nomeTopo.textContent = nome;

  tipoTopo.textContent = formatarTipo(usuario.tipo);

  // FORMULÁRIO

  nomeInput.value = usuario.nome || "";

  emailInput.value = usuario.email || "";

  telefoneInput.value = usuario.telefone || "";

  departamentoInput.value = usuario.departamento || "";

  // RESUMO

  nomeResumo.textContent = nome;

  emailResumo.textContent = usuario.email || "-";

  departamentoResumo.textContent = usuario.departamento || "Não informado";

  tipoResumo.textContent = formatarTipo(usuario.tipo);

  // FOTO

  atualizarFoto();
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
// MOSTRAR FOTO
// ======================================

function atualizarFoto() {
  const nome = usuario.nome || "Usuário";

  const letra = nome.charAt(0).toUpperCase();

  if (usuario.foto_perfil && usuario.foto_perfil.trim() !== "") {
    const caminhoFoto = "/" + usuario.foto_perfil;

    // FOTO GRANDE

    fotoPerfil.src = caminhoFoto;

    fotoPerfil.style.display = "block";

    avatarPerfil.style.display = "none";

    // FOTO DO TOPO

    fotoTopo.src = caminhoFoto;

    fotoTopo.style.display = "block";

    letraTopo.style.display = "none";
  } else {
    // AVATAR GRANDE

    fotoPerfil.style.display = "none";

    avatarPerfil.style.display = "flex";

    avatarPerfil.textContent = letra;

    // AVATAR TOPO

    fotoTopo.style.display = "none";

    letraTopo.style.display = "flex";

    letraTopo.textContent = letra;
  }
}

// ======================================
// PREVIEW DA FOTO
// ======================================

inputFotoPerfil.addEventListener("change", () => {
  const arquivo = inputFotoPerfil.files[0];

  previewNovaFoto.innerHTML = "";

  if (!arquivo) {
    return;
  }

  if (arquivo.size > 2 * 1024 * 1024) {
    mensagemFoto.textContent = "A imagem deve ter no máximo 2 MB.";

    mensagemFoto.style.color = "#b91c1c";

    inputFotoPerfil.value = "";

    return;
  }

  const url = URL.createObjectURL(arquivo);

  previewNovaFoto.innerHTML = `

      <img
        src="${url}"
        alt="Prévia da nova foto"
      >

    `;

  mensagemFoto.textContent = "";
});

// ======================================
// SALVAR FOTO
// ======================================

btnSalvarFoto.addEventListener("click", async () => {
  const arquivo = inputFotoPerfil.files[0];

  mensagemFoto.textContent = "";

  if (!arquivo) {
    mensagemFoto.textContent = "Escolha uma imagem primeiro.";

    mensagemFoto.style.color = "#b91c1c";

    return;
  }

  const formData = new FormData();

  formData.append("foto", arquivo);

  btnSalvarFoto.disabled = true;

  btnSalvarFoto.textContent = "Salvando...";

  try {
    const resposta = await fetch(`/api/usuarios/${usuario.id}/foto`, {
      method: "POST",

      body: formData,
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mensagemFoto.textContent = dados.erro || "Erro ao salvar foto.";

      mensagemFoto.style.color = "#b91c1c";

      return;
    }

    usuario.foto_perfil = dados.foto_perfil;

    localStorage.setItem("usuario", JSON.stringify(usuario));

    atualizarFoto();

    mensagemFoto.textContent = "Foto atualizada com sucesso!";

    mensagemFoto.style.color = "#15803d";

    inputFotoPerfil.value = "";

    previewNovaFoto.innerHTML = "";
  } catch (erro) {
    console.error(erro);

    mensagemFoto.textContent = "Erro ao enviar a imagem.";

    mensagemFoto.style.color = "#b91c1c";
  } finally {
    btnSalvarFoto.disabled = false;

    btnSalvarFoto.textContent = "Salvar foto";
  }
});

// ======================================
// SALVAR PERFIL
// ======================================

perfilForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nome = nomeInput.value.trim();

  const email = emailInput.value.trim();

  const telefone = telefoneInput.value.trim();

  const departamento = departamentoInput.value.trim();

  if (!nome || !email) {
    mostrarMensagemPerfil("Nome e e-mail são obrigatórios.", "erro");

    return;
  }

  try {
    const resposta = await fetch(`/api/usuarios/${usuario.id}`, {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        nome,
        email,
        telefone,
        departamento,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagemPerfil(dados.erro || "Erro ao atualizar perfil.", "erro");

      return;
    }

    usuario.nome = nome;

    usuario.email = email;

    usuario.telefone = telefone;

    usuario.departamento = departamento;

    localStorage.setItem("usuario", JSON.stringify(usuario));

    atualizarTela();

    mostrarMensagemPerfil("Perfil atualizado com sucesso!", "sucesso");
  } catch (erro) {
    console.error(erro);

    mostrarMensagemPerfil("Erro ao conectar ao servidor.", "erro");
  }
});

// ======================================
// ALTERAR SENHA
// ======================================

senhaForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const senhaAtual = document.getElementById("senhaAtual").value;

  const novaSenha = document.getElementById("novaSenha").value;

  const confirmarNovaSenha =
    document.getElementById("confirmarNovaSenha").value;

  if (novaSenha.length < 4) {
    mostrarMensagemSenha(
      "A nova senha deve ter pelo menos 4 caracteres.",
      "erro",
    );

    return;
  }

  if (novaSenha !== confirmarNovaSenha) {
    mostrarMensagemSenha("As novas senhas não são iguais.", "erro");

    return;
  }

  try {
    const resposta = await fetch(`/api/usuarios/${usuario.id}/senha`, {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        senhaAtual,
        novaSenha,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagemSenha(dados.erro || "Erro ao alterar senha.", "erro");

      return;
    }

    mostrarMensagemSenha("Senha alterada com sucesso!", "sucesso");

    senhaForm.reset();
  } catch (erro) {
    console.error(erro);

    mostrarMensagemSenha("Erro ao conectar ao servidor.", "erro");
  }
});

// ======================================
// MENSAGENS
// ======================================

function mostrarMensagemPerfil(texto, tipo) {
  mensagemPerfil.textContent = texto;

  mensagemPerfil.className =
    tipo === "sucesso"
      ? "mensagem-perfil perfil-mensagem-sucesso"
      : "mensagem-perfil perfil-mensagem-erro";
}

function mostrarMensagemSenha(texto, tipo) {
  mensagemSenha.textContent = texto;

  mensagemSenha.className =
    tipo === "sucesso"
      ? "mensagem-perfil perfil-mensagem-sucesso"
      : "mensagem-perfil perfil-mensagem-erro";
}

// ======================================
// LOGOUT
// ======================================

function sair() {
  localStorage.removeItem("usuario");

  window.location.href = "index.html";
}

// ======================================
// INICIAR
// ======================================

carregarPerfil();
