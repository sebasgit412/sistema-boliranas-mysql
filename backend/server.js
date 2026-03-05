// ======================================================
//  SERVIDOR BACKEND - BOLIRANA SYSTEM
//  Autor: Sebastian Cano
// ======================================================

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ======================================================
// 🔹 CONEXIÓN A MYSQL
// ======================================================

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Sebas#1569",
  database: "bolirana_db"
});

db.connect(err => {
  if (err) {
    console.error("❌ Error conectando a MySQL:", err);
    return;
  }
  console.log("✅ Conectado a MySQL correctamente");
});

// ======================================================
// 🔹 REGISTRO USUARIO
// ======================================================

app.post("/register", (req, res) => {
  const { doc, pass, name, lastname } = req.body;

  const sql = "INSERT INTO users (doc, pass, name, lastname) VALUES (?, ?, ?, ?)";

  db.query(sql, [doc, pass, name, lastname], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "El usuario ya está registrado" });
      }
      console.error(err);
      return res.status(500).json({ message: "Error al registrar usuario" });
    }
    res.json({ message: "Usuario registrado correctamente" });
  });
});

// ======================================================
// 🔹 LOGIN USUARIO
// ======================================================

app.post("/login", (req, res) => {
  const { doc, pass } = req.body;

  const sql = "SELECT * FROM users WHERE doc = ? AND pass = ?";

  db.query(sql, [doc, pass], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error en el servidor" });
    }

    if (results.length > 0) {
      res.json({
        success: true,
        user: {
          id: results[0].id,
          name: results[0].name,
          lastname: results[0].lastname,
          doc: results[0].doc
        }
      });
    } else {
      res.json({ success: false, message: "Credenciales incorrectas" });
    }
  });
});

// ======================================================
// 🔹 INVENTARIO - AGREGAR O ACTUALIZAR PRODUCTO
// ======================================================

app.post("/inventory", (req, res) => {
  const { ref, qty, val } = req.body;

  if (!ref || qty == null || val == null) {
    return res.status(400).json({ message: "Datos incompletos" });
  }

  // Primero verificamos si el producto ya existe
  const checkSql = "SELECT * FROM inventory WHERE ref = ?";

  db.query(checkSql, [ref], (err, results) => {
    if (err) {
      console.error("Error al consultar inventario:", err);
      return res.status(500).json({ message: "Error al consultar inventario" });
    }

    if (results.length > 0) {
      // Producto existe → actualizamos solo la cantidad
      const newQty = qty; // qty recibido ya es la cantidad actualizada desde app.js
      const updateSql = "UPDATE inventory SET qty = ? WHERE ref = ?";
      db.query(updateSql, [newQty, ref], (err2, result2) => {
        if (err2) {
          console.error("Error actualizando inventario:", err2);
          return res.status(500).json({ message: "Error al actualizar producto" });
        }
        res.json({ message: "Cantidad de producto actualizada correctamente" });
      });
    } else {
      // Producto nuevo → insertamos
      const insertSql = "INSERT INTO inventory (ref, qty, val) VALUES (?, ?, ?)";
      db.query(insertSql, [ref, qty, val], (err3, result3) => {
        if (err3) {
          console.error("Error al guardar inventario:", err3);
          return res.status(500).json({ message: "Error al guardar producto" });
        }
        res.json({ message: "Producto guardado correctamente" });
      });
    }
  });
});

// ======================================================
// 🔹 INVENTARIO - OBTENER PRODUCTOS + TOTAL POR PRODUCTO
// ======================================================

app.get("/inventory", (req, res) => {
  const sql = `
    SELECT 
      id,
      ref,
      qty,
      val,
      (qty * val) AS totalProducto
    FROM inventory
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error al consultar inventario:", err);
      return res.status(500).json({ message: "Error al consultar inventario" });
    }
    res.json(results);
  });
});

// ======================================================
// 🔹 HISTORIAL - GUARDAR REPORTE DIARIO
// ======================================================

app.post("/history", (req, res) => {
  const { fecha, bolirana, tiempo, total, observaciones } = req.body;

  const sql = `
    INSERT INTO history (fecha, bolirana, tiempo, total, observaciones)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [fecha, bolirana, tiempo, total, observaciones], (err, result) => {
    if (err) {
      console.error("Error al guardar historial:", err);
      return res.status(500).json({ message: "Error al guardar historial" });
    }

    res.json({ message: "Reporte guardado correctamente" });
  });
});

// ======================================================
// 🔹 HISTORIAL - CONSULTAR REPORTES
// ======================================================

app.get("/history", (req, res) => {
  const sql = `
    SELECT 
      id,
      fecha,
      bolirana,
      tiempo,
      total,
      observaciones
    FROM history
    ORDER BY fecha DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error al consultar historial:", err);
      return res.status(500).json({ message: "Error al consultar historial" });
    }

    res.json(results);
  });
});

// ======================================================
// 🔹 RUTA DE PRUEBA
// ======================================================

app.get("/", (req, res) => {
  res.send("🚀 Servidor funcionando correctamente");
});

// ======================================================
// 🔹 INICIAR SERVIDOR
// ======================================================

app.listen(3000, () => {
  console.log("🚀 Servidor corriendo en http://localhost:3000");
});