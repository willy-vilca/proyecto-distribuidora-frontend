// server.js
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import pkg from "pg"; 
const { Client } = pkg;

const app = express();
app.use(cors());
app.use(bodyParser.json());

// 🔹 Configura tu conexión a Supabase PostgreSQL
const client = new Client({
  host: "aws-1-sa-east-1.pooler.supabase.com",
  port: 5432,
  user: "postgres.kfrwmklssjkkubsknepv",
  password: "distribuidora",
  database: "postgres"
});
await client.connect();

// 🔹 Endpoint del chatbot
app.post("/chat", async (req, res) => {
  const { prompt } = req.body;
  const lowerPrompt = (prompt || "").trim().toLowerCase();
  const saludos = ["hola", "buenas", "hey", "holi", "qué tal", "buenos días", "buenas tardes", "buenas noches"];

  try {
    let respuesta = "";

    // 👇 Si no escribió nada
    if (!lowerPrompt) {
      return res.json({
        answer: "🙌 Bienvenido al chatbot de la distribuidora San Martin. Escríbenos un producto que quieras buscar."
      });
    }


    // 👇 Detectar saludos
    if (saludos.some(s => lowerPrompt.includes(s))) {
      return res.json({
        answer: "👋 ¡Hola! Bienvenido a la distribuidora San Martin. ¿Qué producto deseas buscar hoy?"
      });
    }

    // 🔹 Buscar productos en BD
    const result = await client.query(
      "SELECT nombre, precio FROM productos WHERE nombre ILIKE $1 LIMIT 3",
      [`%${prompt}%`]
    );

    if (result.rows.length > 0) {
      respuesta = "Encontré estos productos:\n" + 
        result.rows.map(r => `${r.nombre} - $${r.precio}`).join("\n");
    } else {
      respuesta = "😅 No encontré productos con ese nombre. ¿Quieres que te sugiera algo parecido?";
    }

    res.json({ answer: respuesta });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// 🔹 Inicia el servidor
app.listen(3000, () => console.log("✅ Servidor corriendo en http://localhost:3000"));
