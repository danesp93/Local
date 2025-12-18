const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5501;

app.use(cors());
app.use(express.json());

const clients = [];

// 🔹 Conexión SSE
app.get("/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  clients.push(res);
  console.log("🟢 Cliente conectado SSE. Total:", clients.length);

  req.on("close", () => {
    const idx = clients.indexOf(res);
    if (idx !== -1) clients.splice(idx, 1);
    console.log("🔴 Cliente desconectado. Total:", clients.length);
  });
});

// 🔹 POST /status — recibe datos desde n8n
app.post("/status", (req, res) => {
  const body = req.body;
  console.log("📨 Evento recibido de n8n:", body);

  const evento = {
    estado: body.estado ?? "ok",
    paso: body.paso ?? "Desconocido",
    conteo: Number(body.conteo) || 0,
    mensaje: body.mensaje ?? null,
    Xml: body.Xml ?? "No hay"
  };


  clients.forEach(client => client.write(`data: ${JSON.stringify(evento)}\n\n`));
  res.status(200).json({ mensaje: "OK" });
});

// 🔹 POST /reset — reinicia contadores
app.post("/reset", (req, res) => {
  const eventoReset = { estado: "reset", paso: "Reinicio", conteo: 0 };
  clients.forEach(c => c.write(`data: ${JSON.stringify(eventoReset)}\n\n`));
  console.log("🔄 Reset emitido al HTML.");
  res.json({ mensaje: "Reset enviado" });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor SSE escuchando en http://localhost:${PORT}`);
});
