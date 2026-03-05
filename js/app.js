// ======================================================
//  APP.JS - BOLIRANA SYSTEM
//  Autor: Sebastian Cano
// ======================================================

// ===== INICIALIZACIÓN =====
document.addEventListener("DOMContentLoaded", () => {

  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");

  if (registerForm) registerForm.addEventListener("submit", registerUser);
  if (loginForm) loginForm.addEventListener("submit", loginUser);

  switchModule("login");
});

// ===== REFERENCIAS DOM =====
const inventoryList = document.getElementById("inventoryList");
const boliranasContainer = document.getElementById("boliranasContainer");
const alertsBar = document.getElementById("alertsBar");
const p_ref = document.getElementById("p_ref");
const p_qty = document.getElementById("p_qty");
const p_val = document.getElementById("p_val");

// ===== DATOS =====
let inventory = [];
let boliranas = [];
let activeUser = null;
let inactivityTimer;
let dailySales = JSON.parse(localStorage.getItem("dailySales")) || [];

// ======================================================
// ================= MODULOS ============================
// ======================================================

function switchModule(id){
  document.querySelectorAll(".module").forEach(m => m.classList.add("hidden"));
  const module = document.getElementById(id);
  if(module) module.classList.remove("hidden");
  resetInactivityTimer();

  if(id === "inventory"){
    fetchInventory();
  }
}

// ======================================================
// ================= HASH PASSWORD ======================
// ======================================================

async function hashPassword(password){
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// ======================================================
// ================= REGISTRO ===========================
// ======================================================

async function registerUser(e){
  e.preventDefault();

  const pass = await hashPassword(document.getElementById("r_pass").value);

  try {
    const response = await fetch("http://127.0.0.1:3000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doc: document.getElementById("r_doc").value,
        pass: pass,
        name: document.getElementById("r_name").value,
        lastname: document.getElementById("r_lastname").value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    alert(data.message);
    e.target.reset();
    switchModule("login");

  } catch (error) {
    alert("Error al conectar con el servidor");
  }
}

// ======================================================
// ================= LOGIN ==============================
// ======================================================

async function loginUser(e){
  e.preventDefault();

  const hashedPass = await hashPassword(document.getElementById("l_pass").value);

  try {
    const response = await fetch("http://127.0.0.1:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doc: document.getElementById("l_doc").value,
        pass: hashedPass
      })
    });

    const data = await response.json();

    if(data.success){
      activeUser = data.user;
      document.getElementById("activeUser").textContent = data.user.name;
      switchModule("control");
      renderBoliranas();
      fetchInventory();
    } else {
      alert(data.message);
    }

  } catch (error) {
    alert("Error al conectar con el servidor");
  }
}

// ======================================================
// ================= INVENTARIO =========================
// ======================================================

async function fetchInventory(){
  try {
    const res = await fetch("http://127.0.0.1:3000/inventory");
    const data = await res.json();

    inventory = data.map(p => ({
      ref: p.ref,
      qty: p.qty,
      val: p.val
    }));

    renderInventory();
    updateProductDropdowns();

  } catch(err){
    alert("Error al cargar inventario");
  }
}

async function addProduct(e){
  e.preventDefault();

  const refVal = p_ref.value.trim();
  const qtyVal = +p_qty.value;
  const valVal = +p_val.value;

  if(!refVal || qtyVal <= 0 || valVal <= 0){
    alert("Completa todos los campos correctamente");
    return;
  }

  try {
    const res = await fetch("http://127.0.0.1:3000/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: refVal, qty: qtyVal, val: valVal })
    });

    const data = await res.json();

    if(!res.ok){
      alert(data.message);
      return;
    }

    alert(data.message);
    p_ref.value = "";
    p_qty.value = "";
    p_val.value = "";

    fetchInventory();

  } catch(err){
    alert("Error al conectar con el servidor");
  }
}

function renderInventory(){
  if(!inventoryList) return;

  inventoryList.innerHTML = "<h3>Inventario Actual</h3>";

  inventory.forEach(p => {
    inventoryList.innerHTML += `
      <div class="inventory-item">
        <strong>${p.ref}</strong>
        <span>Cant: ${p.qty}</span>
        <span>Unit: $${p.val}</span>
        <span>Total: $${p.qty * p.val}</span>
      </div>`;
  });

  checkInventoryAlerts();
}

// ======================================================
// ================= ALERTAS ============================
// ======================================================

function checkInventoryAlerts(){
  if(!alertsBar) return;

  alertsBar.innerHTML = "";

  inventory.forEach(p => {
    if(p.qty === 0){
      alertsBar.innerHTML += `<div class="alert alert-danger">🔴 ${p.ref} agotado</div>`;
    } else if(p.qty <= 3){
      alertsBar.innerHTML += `<div class="alert alert-warning">🟡 ${p.ref} bajo (${p.qty})</div>`;
    }
  });
}

// ======================================================
// ================= CRONOMETRO =========================
// ======================================================

function startTimer(id){
  const b = boliranas.find(b => b.id === id);
  if(!b || b.timer) return;

  b.timer = setInterval(() => {
    b.time++;
    const minutes = Math.floor(b.time / 60);
    const seconds = b.time % 60;

    document.getElementById(`timer${id}`).textContent =
      `${minutes}:${seconds.toString().padStart(2,"0")}`;
  }, 1000);
}

function stopTimer(id){
  const b = boliranas.find(b => b.id === id);
  if(!b) return;

  clearInterval(b.timer);
  b.timer = null;

  const minutes = Math.floor(b.time / 60);
  const seconds = b.time % 60;

  if(b.log.length > 0){
    dailySales.push({
      bolirana: id,
      tiempo: `${minutes}m ${seconds}s`,
      consumos: [...b.log],
      total: b.total,
      fecha: new Date().toLocaleString()
    });

    localStorage.setItem("dailySales", JSON.stringify(dailySales));

    alert(`Bolirana ${id}\nTiempo: ${minutes}m ${seconds}s\nTotal: $${b.total}`);
  }

  b.time = 0;
  b.total = 0;
  b.log = [];

  document.getElementById(`timer${id}`).textContent = "0:00";
  document.getElementById(`total${id}`).textContent = "0";
  document.getElementById(`log${id}`).innerHTML = "";
  document.getElementById(`obs${id}`).value = "";
}

// ======================================================
// ========== DESCUENTO INMEDIATO =======================
// ======================================================

async function addConsumption(id){

  const prod = document.getElementById(`prod${id}`).value;
  const qty = +document.getElementById(`qty${id}`).value;

  if(!prod || qty <= 0){
    alert("Selecciona producto válido");
    return;
  }

  const inv = inventory.find(p => p.ref === prod);

  if(!inv || inv.qty < qty){
    alert("Inventario insuficiente");
    return;
  }

  const newQty = inv.qty - qty;

  try {
    const res = await fetch("http://127.0.0.1:3000/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: prod, qty: newQty, val: inv.val })
    });

    if(!res.ok){
      alert("Error actualizando inventario");
      return;
    }

    inv.qty = newQty;

    const b = boliranas.find(b => b.id === id);
    b.total += qty * inv.val;
    b.log.push({ producto: prod, cantidad: qty });

    document.getElementById(`log${id}`).innerHTML =
      b.log.map(l => `<p>${l.producto} x ${l.cantidad}</p>`).join("");

    document.getElementById(`total${id}`).textContent = b.total;
    document.getElementById(`qty${id}`).value = "";

    renderInventory();
    updateProductDropdowns();

  } catch(err){
    alert("Error en servidor");
  }
}

// ======================================================
// ================= EXPORTAR INVENTARIO ================
// ======================================================

function exportInventory(){

  if(inventory.length === 0){
    alert("No hay inventario para exportar");
    return;
  }

  const data = inventory.map(p => ({
    Referencia: p.ref,
    Cantidad: p.qty,
    Valor_Unitario: p.val,
    Costo_Total: p.qty * p.val
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Inventario");

  XLSX.writeFile(workbook, "Inventario_Bolirana.xlsx");
}

// ======================================================
// ================= REPORTE DIARIO =====================
// ======================================================

function generateDailyReport(){

  if(dailySales.length === 0){
    alert("No hay ventas registradas");
    return;
  }

  let reportData = [];

  dailySales.forEach(sale => {
    sale.consumos.forEach(item => {
      reportData.push({
        Fecha: sale.fecha,
        Bolirana: sale.bolirana,
        Tiempo: sale.tiempo,
        Producto: item.producto,
        Cantidad: item.cantidad,
        Total_Venta: sale.total
      });
    });
  });

  const worksheet = XLSX.utils.json_to_sheet(reportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte Diario");

  XLSX.writeFile(workbook, "Reporte_Diario_Bolirana.xlsx");
}

// ======================================================
// ================= BOLIRANAS ==========================
// ======================================================

function renderBoliranas(){
  if(!boliranasContainer) return;

  boliranasContainer.innerHTML = "";
  boliranas = [];

  for(let i=1; i<=6; i++){

    boliranas.push({
      id:i,
      time:0,
      timer:null,
      total:0,
      log:[]
    });

    boliranasContainer.innerHTML += `
      <div class="bolirana-box">
        <h3>Bolirana ${i}</h3>

        <div class="line">
          ⏱ <span id="timer${i}">0:00</span>
          <button class="btn small" onclick="startTimer(${i})">▶</button>
          <button class="btn small danger" onclick="stopTimer(${i})">■</button>
        </div>

        <div class="line">
          <select id="prod${i}"></select>
          <input type="number" id="qty${i}" placeholder="Cantidad">
          <button class="btn small" onclick="addConsumption(${i})">Agregar</button>
        </div>

        <div id="log${i}" class="log-box"></div>
        <textarea id="obs${i}" class="obs" placeholder="Observaciones"></textarea>

        <div class="total">
          Total: $<span id="total${i}">0</span>
        </div>
      </div>`;
  }

  updateProductDropdowns();
}

// ======================================================
// ================= OTROS ==============================
// ======================================================

function updateProductDropdowns(){
  for(let i=1;i<=6;i++){
    const select = document.getElementById(`prod${i}`);
    if(!select) continue;

    select.innerHTML = "<option value=''>Producto</option>";

    inventory.forEach(p=>{
      select.innerHTML += `<option value="${p.ref}">${p.ref} (${p.qty})</option>`;
    });
  }
}

function lockSystem(){
  activeUser = null;
  document.getElementById("activeUser").textContent = "";
  switchModule("login");
}

function resetInactivityTimer(){
  clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(()=>{
    alert("Bloqueo por inactividad");
    lockSystem();
  }, 5 * 60 * 1000);
}