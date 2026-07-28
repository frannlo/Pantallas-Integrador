/* =====================================================================================
   DOMINIO DE DATOS
===================================================================================== */
let MEMBRESIAS = [
  { id: 1, nombre: "Tres días semanales", precio: 15000, descripcion: "Acceso ilimitado a musculación, clases grupales y todas las sedes.", activo: true },
  { id: 2, nombre: "Cinco días semanales", precio: 22000, descripcion: "Acceso exclusivo a la sala de musculación y equipos de pesas.", activo: true },
  { id: 3, nombre: "Semana completa", precio: 35000, descripcion: "Acceso total a musculación, clases grupales y todas las sedes, toda la semana.", activo: true },
];
let nextId = 4;

const state = { busqueda: "", editingId: null };

/* =====================================================================================
   HELPERS
===================================================================================== */
function icon(name, cls){ return `<i data-lucide="${name}" class="${cls || ''}"></i>`; }

function escapeAttr(str){
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatMoneda(valor){
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(valor);
}

function badgeEstado(activo){
  return activo
    ? `<span class="badge success">${icon("check-circle-2", "h-3.5 w-3.5 shrink-0")}<span>Activo</span></span>`
    : `<span class="badge danger">${icon("ban", "h-3.5 w-3.5 shrink-0")}<span>Inactivo</span></span>`;
}

/* =====================================================================================
   RENDERIZADO
===================================================================================== */
function renderHeader(){
  return `
  <div class="col-span-12 flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-foreground-c">Gestión de Membresías</h1>
      <p class="mt-1 text-sm text-muted-c">Administra las membresías y precios del gimnasio.</p>
    </div>
    <button type="button" data-action="nueva-membresia" class="btn btn-success">
      ${icon("plus", "h-4 w-4")}Nueva Membresía
    </button>
  </div>`;
}

function renderMembresiaFila(mb){
  return `
  <tr class="data-row">
    <td class="px-4 py-3 text-sm font-semibold text-foreground-c">${mb.nombre}</td>
    <td class="px-4 py-3 text-sm text-foreground-c">${formatMoneda(mb.precio)}</td>
    <td class="px-4 py-3">${badgeEstado(mb.activo)}</td>
    <td class="px-4 py-3">
      <div class="flex items-center gap-4">
        <button type="button" class="text-link primary" data-action="editar-membresia" data-id="${mb.id}">Editar</button>
        <button type="button" class="text-link ${mb.activo ? "danger" : "success"}" data-action="toggle-estado" data-id="${mb.id}">${mb.activo ? "Desactivar" : "Activar"}</button>
      </div>
    </td>
  </tr>`;
}

function renderMembresiasTbody(){
  const q = state.busqueda.trim().toLowerCase();
  const filtradas = MEMBRESIAS.filter((mb) => mb.nombre.toLowerCase().includes(q));
  if (filtradas.length === 0){
    return `<tr><td colspan="4" class="px-4 py-10 text-center text-sm text-muted-c">No se encontraron membresías que coincidan con la búsqueda.</td></tr>`;
  }
  return filtradas.map(renderMembresiaFila).join("");
}

function renderTablaMembresias(){
  return `
  <div class="card">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
      <div class="flex items-center gap-3">
        <span class="card-icon-badge">${icon("list", "h-5 w-5")}</span>
        <h2 class="text-base font-bold text-foreground-c">Membresías Existentes</h2>
      </div>
      <input id="buscar-membresia" type="text" class="field" style="max-width:220px" placeholder="Buscar membresía..." value="${escapeAttr(state.busqueda)}" autocomplete="off" />
    </div>
    <div style="overflow:auto; max-height:520px;">
      <table class="data-table">
        <thead>
          <tr>
            <th scope="col">Nombre de la Membresía</th>
            <th scope="col">Precio</th>
            <th scope="col">Estado</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody id="membresias-tbody">${renderMembresiasTbody()}</tbody>
      </table>
    </div>
  </div>`;
}

function renderDetalleMembresia(){
  const editing = state.editingId !== null ? MEMBRESIAS.find((m) => m.id === state.editingId) : null;
  const titulo = editing ? "Editar Membresía" : "Detalle de Membresía";
  const nombre = editing ? editing.nombre : "";
  const precio = editing ? editing.precio : "";
  const descripcion = editing ? editing.descripcion : "";

  return `
  <div class="card">
    <div class="flex items-center gap-3 border-b border-border p-5">
      <span class="card-icon-badge">${icon("file-text", "h-5 w-5")}</span>
      <h2 class="text-base font-bold text-foreground-c">${titulo}</h2>
    </div>
    <div class="flex flex-col p-5">
      <div class="form-section">
        <span class="form-section-title">Datos Generales</span>
        <div class="flex flex-col gap-4">
          <div>
            <label class="field-label" for="input-nombre">Nombre de la Membresía</label>
            <input id="input-nombre" type="text" class="field" value="${escapeAttr(nombre)}" />
          </div>
          <div>
            <label class="field-label" for="input-descripcion">Descripción / Beneficios</label>
            <textarea id="input-descripcion" rows="4" class="field" placeholder="Acceso total a musculación y clases...">${escapeAttr(descripcion)}</textarea>
          </div>
        </div>
      </div>
      <div class="form-section">
        <span class="form-section-title">Configuración Comercial</span>
        <div class="flex flex-col gap-4">
          <div>
            <label class="field-label" for="input-precio">Precio</label>
            <div class="price-input-wrapper">
              <span class="price-prefix">$</span>
              <input id="input-precio" type="number" min="0" step="1" inputmode="numeric" class="price-input-field" placeholder="0" value="${escapeAttr(precio)}" />
            </div>
          </div>

        </div>
      </div>
    </div>
    <div class="flex items-center justify-end gap-3 border-t border-border p-5">
      <button type="button" data-action="cancelar-form" class="btn btn-outline">Cancelar</button>
      <button type="button" data-action="guardar-membresia" class="btn btn-success">${icon("check", "h-4 w-4")}Guardar</button>
    </div>
  </div>`;
}

function renderDashboard(){
  return `
  <div class="mx-auto grid max-w-7xl grid-cols-12 gap-5 px-5 py-6 md:gap-6 md:px-8 md:py-8">
    ${renderHeader()}
    <div class="col-span-12 xl:col-span-7" id="tabla-membresias-container">${renderTablaMembresias()}</div>
    <div class="col-span-12 xl:col-span-5" id="detalle-membresia-container">${renderDetalleMembresia()}</div>
  </div>`;
}

function render(){
  const app = document.getElementById("app");
  app.innerHTML = `<main class="flex-1 pb-10">${renderDashboard()}</main>`;
  if (window.lucide) window.lucide.createIcons();
  attachSearchListener();
}

function attachSearchListener(){
  const input = document.getElementById("buscar-membresia");
  if (!input) return;
  input.addEventListener("input", (e) => {
    state.busqueda = e.target.value;
    const tbody = document.getElementById("membresias-tbody");
    if (tbody){
      tbody.innerHTML = renderMembresiasTbody();
      if (window.lucide) window.lucide.createIcons();
    }
  });
}

function limpiarValidacion(){
  const campo = document.getElementById("input-nombre");
  if (campo) campo.classList.remove("invalid");
}

function guardarMembresia(){
  const nombreInput = document.getElementById("input-nombre");
  const nombre = nombreInput.value.trim();
  const precio = Number(document.getElementById("input-precio").value) || 0;
  const descripcion = document.getElementById("input-descripcion").value.trim();

  if (!nombre){
    nombreInput.classList.add("invalid");
    nombreInput.focus();
    return;
  }

  if (state.editingId !== null){
    const mb = MEMBRESIAS.find((m) => m.id === state.editingId);
    if (mb){
      mb.nombre = nombre;
      mb.precio = precio;
      mb.descripcion = descripcion;
    }
  } else {
    MEMBRESIAS.push({ id: nextId++, nombre, precio, descripcion, activo: true });
  }

  state.editingId = null;
  render();
}

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "nueva-membresia"){
    state.editingId = null;
    render();
    document.getElementById("input-nombre")?.focus();
  }
  else if (action === "editar-membresia"){
    state.editingId = Number(target.dataset.id);
    render();
    document.getElementById("input-nombre")?.focus();
  }
  else if (action === "cancelar-form"){
    state.editingId = null;
    render();
  }
  else if (action === "toggle-estado"){
    const id = Number(target.dataset.id);
    const mb = MEMBRESIAS.find((m) => m.id === id);
    if (mb) mb.activo = !mb.activo;
    render();
  }
  else if (action === "guardar-membresia"){
    guardarMembresia();
  }
});

document.addEventListener("input", (e) => {
  if (e.target && e.target.id === "input-nombre") limpiarValidacion();
});

// Inicializamos la aplicación
render();