const cadastroForm = document.getElementById("cadastroForm");

const mensagemCadastro = document.getElementById("mensagemCadastro");

cadastroForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nome = document.getElementById("nome").value.trim();

  const email = document.getElementById("email").value.trim();

  const telefone = document.getElementById("telefone").value.trim();

  const departamento = document.getElementById("departamento").value.trim();

  const senha = document.getElementById("senha").value;

  const confirmarSenha = document.getElementById("confirmarSenha").value;

  mensagemCadastro.className = "";
  mensagemCadastro.style.display = "none";

  if (senha.length < 4) {
    mostrarMensagem("A senha deve possuir pelo menos 4 caracteres.", "erro");

    return;
  }

  if (senha !== confirmarSenha) {
    mostrarMensagem("As senhas não são iguais.", "erro");

    return;
  }

  try {
    const resposta = await fetch("/api/usuarios", {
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
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(dados.erro || "Erro ao cadastrar usuário.", "erro");

      return;
    }

    mostrarMensagem("Conta criada com sucesso! Redirecionando...", "sucesso");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);
  } catch (erro) {
    console.error(erro);

    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
});

function mostrarMensagem(mensagem, tipo) {
  mensagemCadastro.textContent = mensagem;

  mensagemCadastro.className =
    tipo === "sucesso" ? "mensagem-sucesso" : "mensagem-erro";
}
