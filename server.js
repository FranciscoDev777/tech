const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcrypt");
const multer = require("multer");

const app = express();

const PORT = 3000;

const SALT_ROUNDS = 10;

// ======================================
// PASTA DE UPLOAD
// ======================================

const pastaUploads = path.join(__dirname, "uploads", "perfis");

if (!fs.existsSync(pastaUploads)) {
  fs.mkdirSync(pastaUploads, { recursive: true });
}

// ======================================
// CONFIGURAÇÃO MULTER
// ======================================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, pastaUploads);
  },

  filename: function (req, file, cb) {
    const extensao = path.extname(file.originalname).toLowerCase();

    const nomeArquivo = `perfil-${Date.now()}-${Math.round(
      Math.random() * 1e9,
    )}${extensao}`;

    cb(null, nomeArquivo);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 2 * 1024 * 1024,
  },

  fileFilter: function (req, file, cb) {
    const permitidos = ["image/jpeg", "image/png", "image/webp"];

    if (!permitidos.includes(file.mimetype)) {
      return cb(new Error("Formato inválido. Use JPG, PNG ou WEBP."));
    }

    cb(null, true);
  },
});

// ======================================
// MIDDLEWARES
// ======================================

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

app.use(express.static(__dirname));

// ======================================
// BANCO
// ======================================

const caminhoBanco = path.join(__dirname, "techservices.db");

const db = new sqlite3.Database(caminhoBanco, (erro) => {
  if (erro) {
    console.error("Erro ao conectar ao banco:", erro.message);
  } else {
    console.log("Banco de dados conectado!");
  }
});

// ======================================
// FUNÇÕES SQLITE
// ======================================

function dbRun(sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, parametros, function (erro) {
      if (erro) {
        reject(erro);
      } else {
        resolve(this);
      }
    });
  });
}

function dbGet(sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, parametros, (erro, resultado) => {
      if (erro) {
        reject(erro);
      } else {
        resolve(resultado);
      }
    });
  });
}

function dbAll(sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (erro, resultados) => {
      if (erro) {
        reject(erro);
      } else {
        resolve(resultados);
      }
    });
  });
}

// ======================================
// HASH
// ======================================

function senhaJaEstaEmHash(senha) {
  if (!senha) {
    return false;
  }

  return (
    senha.startsWith("$2a$") ||
    senha.startsWith("$2b$") ||
    senha.startsWith("$2y$")
  );
}

// ======================================
// CRIAR TABELAS
// ======================================

async function criarTabelas() {
  await dbRun(`
    CREATE TABLE IF NOT EXISTS usuarios (

      id INTEGER PRIMARY KEY AUTOINCREMENT,

      nome TEXT NOT NULL,

      email TEXT NOT NULL UNIQUE,

      senha TEXT NOT NULL,

      telefone TEXT DEFAULT '',

      departamento TEXT DEFAULT '',

      tipo TEXT DEFAULT 'usuario',

      foto_perfil TEXT DEFAULT '',

      data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP

    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS chamados (

      id INTEGER PRIMARY KEY AUTOINCREMENT,

      usuario_id INTEGER NOT NULL,

      categoria TEXT NOT NULL,

      prioridade TEXT NOT NULL,

      titulo TEXT NOT NULL,

      descricao TEXT NOT NULL,

      anexo TEXT DEFAULT '',

      status TEXT DEFAULT 'Aberto',

      data_abertura DATETIME DEFAULT CURRENT_TIMESTAMP,

      data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (usuario_id)
      REFERENCES usuarios(id)

    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS mensagens_chamado (

      id INTEGER PRIMARY KEY AUTOINCREMENT,

      chamado_id INTEGER NOT NULL,

      usuario_id INTEGER,

      autor TEXT NOT NULL,

      mensagem TEXT NOT NULL,

      data_mensagem DATETIME DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (chamado_id)
      REFERENCES chamados(id),

      FOREIGN KEY (usuario_id)
      REFERENCES usuarios(id)

    )
  `);

  // adiciona a coluna em bancos antigos

  const colunas = await dbAll(`PRAGMA table_info(usuarios)`);

  const temFoto = colunas.some((coluna) => coluna.name === "foto_perfil");

  if (!temFoto) {
    await dbRun(`
      ALTER TABLE usuarios
      ADD COLUMN foto_perfil TEXT DEFAULT ''
    `);

    console.log("Coluna foto_perfil adicionada.");
  }
}

// ======================================
// CONTAS PADRÃO
// ======================================

async function criarOuAtualizarTecnico() {
  const email = "tecnico@techservices.com";

  const usuario = await dbGet(
    `
      SELECT *
      FROM usuarios
      WHERE email = ?
      `,
    [email],
  );

  if (!usuario) {
    const senhaHash = await bcrypt.hash("1234", SALT_ROUNDS);

    await dbRun(
      `
      INSERT INTO usuarios
      (
        nome,
        email,
        senha,
        telefone,
        departamento,
        tipo
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      ["Técnico TechServices", email, senhaHash, "", "TI", "tecnico"],
    );
  } else {
    await dbRun(
      `
      UPDATE usuarios
      SET
        nome = ?,
        departamento = ?,
        tipo = ?
      WHERE email = ?
      `,
      ["Técnico TechServices", "TI", "tecnico", email],
    );
  }
}

async function criarOuAtualizarAdmin() {
  const email = "admin@techservices.com";

  const usuario = await dbGet(
    `
      SELECT *
      FROM usuarios
      WHERE email = ?
      `,
    [email],
  );

  if (!usuario) {
    const senhaHash = await bcrypt.hash("1234", SALT_ROUNDS);

    await dbRun(
      `
      INSERT INTO usuarios
      (
        nome,
        email,
        senha,
        telefone,
        departamento,
        tipo
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        "Administrador TechServices",
        email,
        senhaHash,
        "",
        "Administração",
        "admin",
      ],
    );
  } else {
    await dbRun(
      `
      UPDATE usuarios
      SET
        nome = ?,
        departamento = ?,
        tipo = ?
      WHERE email = ?
      `,
      ["Administrador TechServices", "Administração", "admin", email],
    );
  }
}

// ======================================
// MIGRAR SENHAS
// ======================================

async function migrarSenhasAntigas() {
  const usuarios = await dbAll(
    `
      SELECT
        id,
        senha
      FROM usuarios
      `,
  );

  for (const usuario of usuarios) {
    if (!senhaJaEstaEmHash(usuario.senha)) {
      const hash = await bcrypt.hash(usuario.senha, SALT_ROUNDS);

      await dbRun(
        `
        UPDATE usuarios
        SET senha = ?
        WHERE id = ?
        `,
        [hash, usuario.id],
      );
    }
  }
}

// ======================================
// INICIALIZAÇÃO
// ======================================

async function inicializarBanco() {
  await criarTabelas();

  await criarOuAtualizarTecnico();

  await criarOuAtualizarAdmin();

  await migrarSenhasAntigas();
}

// ======================================
// API
// ======================================

app.get("/api", (req, res) => {
  res.json({
    mensagem: "API TechServices funcionando!",
  });
});

// ======================================
// CADASTRAR USUÁRIO
// ======================================

app.post("/api/usuarios", async (req, res) => {
  try {
    const { nome, email, senha, telefone, departamento } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        erro: "Nome, e-mail e senha são obrigatórios.",
      });
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

    const resultado = await dbRun(
      `
          INSERT INTO usuarios
          (
            nome,
            email,
            senha,
            telefone,
            departamento,
            tipo
          )
          VALUES (?, ?, ?, ?, ?, ?)
          `,
      [nome, email, senhaHash, telefone || "", departamento || "", "usuario"],
    );

    res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      id: resultado.lastID,
    });
  } catch (erro) {
    if (erro.message.includes("UNIQUE")) {
      return res.status(400).json({
        erro: "Este e-mail já está cadastrado.",
      });
    }

    console.error(erro);

    res.status(500).json({
      erro: "Erro ao cadastrar usuário.",
    });
  }
});

// ======================================
// LOGIN
// ======================================

app.post("/api/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    const usuario = await dbGet(
      `
          SELECT *
          FROM usuarios
          WHERE email = ?
          `,
      [email],
    );

    if (!usuario) {
      return res.status(401).json({
        erro: "E-mail ou senha incorretos.",
      });
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(401).json({
        erro: "E-mail ou senha incorretos.",
      });
    }

    res.json({
      mensagem: "Login realizado com sucesso!",

      usuario: {
        id: usuario.id,

        nome: usuario.nome,

        email: usuario.email,

        telefone: usuario.telefone,

        departamento: usuario.departamento,

        tipo: usuario.tipo,

        foto_perfil: usuario.foto_perfil || "",
      },
    });
  } catch (erro) {
    console.error(erro);

    res.status(500).json({
      erro: "Erro ao realizar login.",
    });
  }
});

// ======================================
// LISTAR USUÁRIOS
// ======================================

app.get("/api/usuarios", async (req, res) => {
  try {
    const usuarios = await dbAll(
      `
          SELECT
            id,
            nome,
            email,
            telefone,
            departamento,
            tipo,
            foto_perfil,
            data_cadastro
          FROM usuarios
          ORDER BY nome ASC
          `,
    );

    res.json(usuarios);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao listar usuários.",
    });
  }
});

// ======================================
// BUSCAR USUÁRIO
// ======================================

app.get("/api/usuarios/:id", async (req, res) => {
  try {
    const usuario = await dbGet(
      `
          SELECT
            id,
            nome,
            email,
            telefone,
            departamento,
            tipo,
            foto_perfil,
            data_cadastro
          FROM usuarios
          WHERE id = ?
          `,
      [req.params.id],
    );

    if (!usuario) {
      return res.status(404).json({
        erro: "Usuário não encontrado.",
      });
    }

    res.json(usuario);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar usuário.",
    });
  }
});

// ======================================
// FOTO DE PERFIL
// ======================================

app.post("/api/usuarios/:id/foto", upload.single("foto"), async (req, res) => {
  try {
    const id = req.params.id;

    if (!req.file) {
      return res.status(400).json({
        erro: "Selecione uma imagem.",
      });
    }

    const usuario = await dbGet(
      `
          SELECT *
          FROM usuarios
          WHERE id = ?
          `,
      [id],
    );

    if (!usuario) {
      return res.status(404).json({
        erro: "Usuário não encontrado.",
      });
    }

    // apagar foto antiga

    if (usuario.foto_perfil) {
      const caminhoAntigo = path.join(__dirname, usuario.foto_perfil);

      if (fs.existsSync(caminhoAntigo)) {
        fs.unlinkSync(caminhoAntigo);
      }
    }

    const caminhoFoto = `uploads/perfis/${req.file.filename}`;

    await dbRun(
      `
        UPDATE usuarios
        SET foto_perfil = ?
        WHERE id = ?
        `,
      [caminhoFoto, id],
    );

    res.json({
      mensagem: "Foto atualizada com sucesso!",

      foto_perfil: caminhoFoto,
    });
  } catch (erro) {
    console.error(erro);

    res.status(500).json({
      erro: "Erro ao salvar foto.",
    });
  }
});

// ======================================
// ATUALIZAR PERFIL
// ======================================

app.put("/api/usuarios/:id", async (req, res) => {
  try {
    const { nome, email, telefone, departamento } = req.body;

    await dbRun(
      `
        UPDATE usuarios
        SET
          nome = ?,
          email = ?,
          telefone = ?,
          departamento = ?
        WHERE id = ?
        `,
      [nome, email, telefone || "", departamento || "", req.params.id],
    );

    res.json({
      mensagem: "Perfil atualizado com sucesso!",
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao atualizar perfil.",
    });
  }
});

// ======================================
// ALTERAR SENHA
// ======================================

app.put("/api/usuarios/:id/senha", async (req, res) => {
  try {
    const { senhaAtual, novaSenha } = req.body;

    const usuario = await dbGet(
      `
          SELECT *
          FROM usuarios
          WHERE id = ?
          `,
      [req.params.id],
    );

    if (!usuario) {
      return res.status(404).json({
        erro: "Usuário não encontrado.",
      });
    }

    const correta = await bcrypt.compare(senhaAtual, usuario.senha);

    if (!correta) {
      return res.status(400).json({
        erro: "Senha atual incorreta.",
      });
    }

    const hash = await bcrypt.hash(novaSenha, SALT_ROUNDS);

    await dbRun(
      `
        UPDATE usuarios
        SET senha = ?
        WHERE id = ?
        `,
      [hash, req.params.id],
    );

    res.json({
      mensagem: "Senha alterada com sucesso!",
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao alterar senha.",
    });
  }
});

// ======================================
// ALTERAR TIPO
// ======================================

app.put("/api/usuarios/:id/tipo", async (req, res) => {
  const { tipo } = req.body;

  if (tipo !== "usuario" && tipo !== "tecnico") {
    return res.status(400).json({
      erro: "Tipo inválido.",
    });
  }

  try {
    const usuario = await dbGet(
      `
          SELECT *
          FROM usuarios
          WHERE id = ?
          `,
      [req.params.id],
    );

    if (usuario.tipo === "admin") {
      return res.status(400).json({
        erro: "O administrador não pode ser alterado.",
      });
    }

    await dbRun(
      `
        UPDATE usuarios
        SET tipo = ?
        WHERE id = ?
        `,
      [tipo, req.params.id],
    );

    res.json({
      mensagem: "Tipo alterado com sucesso!",
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao alterar tipo.",
    });
  }
});

// ======================================
// CADASTRAR TÉCNICO
// ======================================

app.post("/api/tecnicos", async (req, res) => {
  try {
    const { nome, email, senha, telefone, departamento } = req.body;

    const hash = await bcrypt.hash(senha, SALT_ROUNDS);

    const resultado = await dbRun(
      `
          INSERT INTO usuarios
          (
            nome,
            email,
            senha,
            telefone,
            departamento,
            tipo
          )
          VALUES (?, ?, ?, ?, ?, ?)
          `,
      [nome, email, hash, telefone || "", departamento || "TI", "tecnico"],
    );

    res.status(201).json({
      mensagem: "Técnico cadastrado com sucesso!",

      id: resultado.lastID,
    });
  } catch (erro) {
    if (erro.message.includes("UNIQUE")) {
      return res.status(400).json({
        erro: "Este e-mail já está cadastrado.",
      });
    }

    res.status(500).json({
      erro: "Erro ao cadastrar técnico.",
    });
  }
});

// ======================================
// CRIAR CHAMADO
// ======================================

app.post("/api/chamados", async (req, res) => {
  try {
    const { usuario_id, categoria, prioridade, titulo, descricao, anexo } =
      req.body;

    const resultado = await dbRun(
      `
          INSERT INTO chamados
          (
            usuario_id,
            categoria,
            prioridade,
            titulo,
            descricao,
            anexo
          )
          VALUES (?, ?, ?, ?, ?, ?)
          `,
      [usuario_id, categoria, prioridade, titulo, descricao, anexo || ""],
    );

    res.status(201).json({
      mensagem: "Chamado aberto com sucesso!",
      id: resultado.lastID,
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao abrir chamado.",
    });
  }
});

// ======================================
// LISTAR CHAMADOS
// ======================================

app.get("/api/chamados", async (req, res) => {
  try {
    const chamados = await dbAll(
      `
          SELECT

            chamados.*,

            usuarios.nome
              AS usuario_nome,

            usuarios.email
              AS usuario_email,

            usuarios.foto_perfil
              AS usuario_foto

          FROM chamados

          LEFT JOIN usuarios
          ON usuarios.id =
             chamados.usuario_id

          ORDER BY
            chamados.id DESC
          `,
    );

    res.json(chamados);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao listar chamados.",
    });
  }
});

// ======================================
// CHAMADOS DO USUÁRIO
// ======================================

app.get("/api/chamados/usuario/:usuarioId", async (req, res) => {
  try {
    const chamados = await dbAll(
      `
          SELECT *
          FROM chamados
          WHERE usuario_id = ?
          ORDER BY id DESC
          `,
      [req.params.usuarioId],
    );

    res.json(chamados);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao carregar chamados.",
    });
  }
});

// ======================================
// BUSCAR CHAMADO
// ======================================

app.get("/api/chamados/:id", async (req, res) => {
  try {
    const chamado = await dbGet(
      `
          SELECT

            chamados.*,

            usuarios.nome
              AS usuario_nome,

            usuarios.email
              AS usuario_email,

            usuarios.foto_perfil
              AS usuario_foto

          FROM chamados

          LEFT JOIN usuarios
          ON usuarios.id =
             chamados.usuario_id

          WHERE chamados.id = ?
          `,
      [req.params.id],
    );

    if (!chamado) {
      return res.status(404).json({
        erro: "Chamado não encontrado.",
      });
    }

    res.json(chamado);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao carregar chamado.",
    });
  }
});

// ======================================
// ALTERAR STATUS
// ======================================

app.put("/api/chamados/:id/status", async (req, res) => {
  const permitidos = ["Aberto", "Em andamento", "Concluído"];

  const { status } = req.body;

  if (!permitidos.includes(status)) {
    return res.status(400).json({
      erro: "Status inválido.",
    });
  }

  try {
    await dbRun(
      `
        UPDATE chamados
        SET
          status = ?,
          data_atualizacao =
            CURRENT_TIMESTAMP
        WHERE id = ?
        `,
      [status, req.params.id],
    );

    res.json({
      mensagem: "Status atualizado com sucesso!",
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao alterar status.",
    });
  }
});

// ======================================
// MENSAGENS
// ======================================

app.get("/api/chamados/:id/mensagens", async (req, res) => {
  try {
    const mensagens = await dbAll(
      `
          SELECT *
          FROM mensagens_chamado
          WHERE chamado_id = ?
          ORDER BY id ASC
          `,
      [req.params.id],
    );

    res.json(mensagens);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao carregar mensagens.",
    });
  }
});

app.post("/api/chamados/:id/mensagens", async (req, res) => {
  try {
    const { usuario_id, autor, mensagem } = req.body;

    const resultado = await dbRun(
      `
          INSERT INTO mensagens_chamado
          (
            chamado_id,
            usuario_id,
            autor,
            mensagem
          )
          VALUES (?, ?, ?, ?)
          `,
      [req.params.id, usuario_id || null, autor, mensagem],
    );

    await dbRun(
      `
        UPDATE chamados
        SET data_atualizacao =
            CURRENT_TIMESTAMP
        WHERE id = ?
        `,
      [req.params.id],
    );

    res.status(201).json({
      mensagem: "Mensagem enviada com sucesso!",
      id: resultado.lastID,
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao enviar mensagem.",
    });
  }
});

// ======================================
// DASHBOARD
// ======================================

app.get("/api/dashboard/:usuarioId", async (req, res) => {
  try {
    const dados = await dbGet(
      `
          SELECT

            COUNT(*) AS total,

            SUM(
              CASE
                WHEN status = 'Aberto'
                THEN 1
                ELSE 0
              END
            ) AS abertos,

            SUM(
              CASE
                WHEN status = 'Em andamento'
                THEN 1
                ELSE 0
              END
            ) AS andamento,

            SUM(
              CASE
                WHEN status = 'Concluído'
                THEN 1
                ELSE 0
              END
            ) AS concluidos

          FROM chamados

          WHERE usuario_id = ?
          `,
      [req.params.usuarioId],
    );

    res.json({
      total: dados.total || 0,

      abertos: dados.abertos || 0,

      andamento: dados.andamento || 0,

      concluidos: dados.concluidos || 0,
    });
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao carregar dashboard.",
    });
  }
});

// ======================================
// INICIAL
// ======================================

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ======================================
// ERRO DO MULTER
// ======================================

app.use((erro, req, res, next) => {
  if (erro instanceof multer.MulterError) {
    if (erro.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        erro: "A imagem deve ter no máximo 2 MB.",
      });
    }
  }

  if (erro) {
    return res.status(400).json({
      erro: erro.message || "Erro no upload.",
    });
  }

  next();
});

// ======================================
// SERVIDOR
// ======================================

async function iniciar() {
  try {
    await inicializarBanco();

    app.listen(PORT, () => {
      console.log("");

      console.log("==============================");

      console.log("TechServices iniciado!");

      console.log(`http://localhost:${PORT}`);

      console.log("Bcrypt ativo");

      console.log("Upload de foto ativo");

      console.log("==============================");
    });
  } catch (erro) {
    console.error("Erro ao iniciar:", erro);
  }
}

iniciar();
