require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const nodemailer = require("nodemailer");

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

transporter.verify((error) => {
  if (error) {
    console.log("ERRO SMTP:");
    console.log(error);
  } else {
    console.log("SMTP conectado com sucesso");
  }
});

app.get("/", (req, res) => {
  res.send("API MVF funcionando");
});

app.post("/enviar-candidatura", upload.single("arquivo"), async (req, res) => {
  try {
    const { nome, email, telefone } = req.body;
    const arquivo = req.file;

    if (!nome || !email || !telefone || !arquivo) {
      return res.status(400).json({
        message: "Preencha todos os campos e anexe o currículo.",
      });
    }

    const info = await transporter.sendMail({
      from: `"MVF Trabalhe Conosco" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      replyTo: email,
      subject: `Candidato: ${nome}`,
      html: `
        <h2>Novo candidato recebido pelo site</h2>
        <p><strong>Nome:</strong> ${nome}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <p><strong>Telefone:</strong> ${telefone}</p>
      `,
      attachments: [
        {
          filename: arquivo.originalname,
          content: arquivo.buffer,
        },
      ],
    });

    console.log("E-mail enviado:", info.messageId);
    console.log("Resposta SMTP:", info.response);

    return res.status(200).json({
      message: "Candidatura enviada com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao enviar candidatura:", error);

    return res.status(500).json({
      message: "Erro ao enviar candidatura.",
    });
  }
});

app.post("/enviar-agregado", upload.single("arquivo"), async (req, res) => {
  try {
    const { nome, email, telefone } = req.body;
    const arquivo = req.file;

    if (!nome || !email || !telefone || !arquivo) {
      return res.status(400).json({
        message: "Preencha todos os campos e anexe o documento do veículo.",
      });
    }

    const info = await transporter.sendMail({
      from: `"MVF Agregados" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      replyTo: email,
      subject: `Agregado: ${nome}`,
      html: `
        <h2>Novo cadastro de agregado recebido pelo site</h2>
        <p><strong>Nome:</strong> ${nome}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <p><strong>Telefone:</strong> ${telefone}</p>
      `,
      attachments: [
        {
          filename: arquivo.originalname,
          content: arquivo.buffer,
        },
      ],
    });

    console.log("E-mail enviado:", info.messageId);
    console.log("Resposta SMTP:", info.response);

    return res.status(200).json({
      message: "Cadastro de agregado enviado com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao enviar agregado:", error);

    return res.status(500).json({
      message: "Erro ao enviar cadastro de agregado.",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});