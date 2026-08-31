const loginForm = document.getElementById("loginForm");

const mensagemErro = document.getElementById("mensagemErro");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();

  const senha = document.getElementById("senha").value;

  mensagemErro.style.display = "none";
  mensagemErro.textContent = "";

  try {
    const resposta = await fetch("/api/login", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email,
        senha,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      mensagemErro.textContent = dados.erro || "E-mail ou senha incorretos.";

      mensagemErro.style.display = "block";

      return;
    }

    // Salva o usuário logado
    localStorage.setItem("usuario", JSON.stringify(dados.usuario));

    // ==============================
    // REDIRECIONAMENTO POR TIPO
    // ==============================

    if (dados.usuario.tipo === "admin") {
      window.location.href = "admin.html";
    } else if (dados.usuario.tipo === "tecnico") {
      window.location.href = "tecnico.html";
    } else {
      window.location.href = "dashboard.html";
    }
  } catch (erro) {
    console.error(erro);

    mensagemErro.textContent = "Não foi possível conectar ao servidor.";

    mensagemErro.style.display = "block";
  }
});
