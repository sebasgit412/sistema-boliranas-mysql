# 🎱 Sistema de Gestión de Boliranas

**Autor:** Sebastian Cano  
**Programa:** Análisis y Desarrollo de Software – SENA  

---

## 📋 Descripción del Proyecto

Sistema web desarrollado para la gestión de boliranas que permite:

- Registro de usuarios
- Control de tiempo por cada bolirana (Play / Stop)
- Registro de consumos
- Actualización automática de inventario
- Generación de reporte diario
- Exportación de inventario y reportes a Excel
- Integración con base de datos MySQL

---

## 🛠 Tecnologías Utilizadas

- Node.js
- Express
- MySQL
- JavaScript
- HTML5
- Bootstrap 5

---

## 📂 Estructura del Proyecto
sistema-boliranas-mysql/
│
├── backend/
│ ├── server.js
│ ├── package.json
│
├── frontend/
│ ├── index.html
│ ├── app.js
│
├── database/
│ └── boliranas_db.sql
│
└── README.md

---

## ⚙️ Instalación y Configuración

### 1️⃣ Clonar el repositorio

```bash
git clone https://github.com/sebasgit412/sistema-boliranas-mysql.git

2️⃣ Instalar dependencias

Ingresar a la carpeta backend:
cd backend
npm install

3️⃣ Configurar Base de Datos

Abrir MySQL Workbench.
Crear una base de datos llamada:
CREATE DATABASE boliranas_db;
Ir a: Server → Data Import
Importar el archivo:
database/boliranas_db.sql
Verificar las credenciales en server.js:
host: "localhost",
user: "root",
password: "TU_PASSWORD",
database: "boliranas_db"

4️⃣ Ejecutar el Servidor

Desde la carpeta backend:
nodemon server.js
o
node server.js
El sistema se ejecutará en:
http://localhost:3000

📊 Funcionalidades Principales
⏱ Cronómetro independiente por bolirana
🛒 Registro automático de consumos
📦 Descuento automático de inventario
📈 Generación de reporte diario
📥 Exportación a Excel
🧠 Conceptos Aplicados
CRUD completo
Conexión a base de datos MySQL
Arquitectura Cliente-Servidor
Control de versiones con Git
Exportación de datos

📌 Notas Importantes

No se incluye la carpeta node_modules.
Ejecutar npm install antes de iniciar el proyecto.
Verificar credenciales de MySQL antes de ejecutar.

🎓 Proyecto Académico

Proyecto desarrollado como evidencia académica para el SENA.