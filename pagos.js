/* =====================================================================================
   DOMINIO DE DATOS (cargados desde localStorage)
======================================================================================== */
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const HOY = new Date(2025, 6, 15);

let SOCIOS = cargarSocios();

/* =====================================================================================
   ESTADO DE LA APLICACIÓN (Lógica UC-05)
===================================================================================== */
const state = {
  busqueda: "",
  socioActual: null,
  cuotasSeleccionadas: new Set(),
  metodoPago: "Efectivo",
  montoEntregado: "",
  montoEfectivo: "",
  montoTransferencia: "",
  bancoOrigen: "",
  nroComprobante: "",
  franquicia: "Visa",
  nroCupon: "",
  errorMsg: "",
  reciboGenerado: null
};

/* =====================================================================================
   HELPERS
===================================================================================== */
function formatMoneda(valor) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(valor);
}
function formatPeriodo(p) { return `${MESES[p.mes - 1]} ${p.anio}`; }
function formatFecha(iso) { return new Date(iso).toLocaleDateString("es-AR"); }
function icon(name, cls) { return `<i data-lucide="${name}" class="${cls || ''}"></i>`; }

function badgeCuota(estado) {
  if (estado === "Pagada") return `<span class="badge success">${icon("check", "h-3 w-3")}Pagada</span>`;
  if (estado === "Vencida") return `<span class="badge danger">${icon("alert-circle", "h-3 w-3")}Vencida</span>`;
  return `<span class="badge warning">${icon("clock", "h-3 w-3")}Pendiente</span>`;
}

function calcularEstadoSocio(socio) {
  const cuotasImpagas = socio.cuotas.filter(c => c.estado !== "Pagada").length;
  if (cuotasImpagas === 0) return "Al día";
  if (cuotasImpagas === 1) return "Vencido";
  return "Crítico";
}

function calcularTotal() {
  if (!state.socioActual) return 0;
  return state.socioActual.cuotas
    .filter(c => state.cuotasSeleccionadas.has(c.id))
    .reduce((acc, c) => acc + c.montoOriginal, 0);
}

/* =====================================================================================
   RENDER: PANTALLAS DEL CASO DE USO
===================================================================================== */

function renderBuscador() {
  return `
    <div class="card p-6 mb-6">
      <h2 class="text-lg font-bold text-foreground-c mb-4">Identificación del Socio</h2>
      <div class="flex gap-4 items-end">
        <div class="flex-1">
            <label class="field-label">DNI o Identificador del Socio</label>
            <input type="text" id="input-busqueda" class="field" placeholder="Ej: 30112443" value="${state.busqueda}" autocomplete="off" />
        </div>
        <button type="button" data-action="buscar-socio" class="btn btn-primary">
            ${icon("search", "h-4 w-4")} Buscar
        </button>
      </div>
      ${!state.socioActual && state.busqueda ? `<p class="text-sm text-danger mt-2">No se encontró ningún socio con ese identificador.</p>` : ''}
    </div>
  `;
}

function renderDetalleCuotas() {
  if (!state.socioActual) return "";

  const cuotasImpagas = state.socioActual.cuotas.filter(c => c.estado !== "Pagada");

  return `
    <div class="card overflow-hidden mb-6">
      <div class="bg-secondary p-4 border-b border-border flex justify-between items-center">
        <div>
          <h2 class="text-lg font-bold text-foreground-c">${state.socioActual.nombre} ${state.socioActual.apellido}</h2>
          <p class="text-sm text-muted-c">DNI: ${state.socioActual.identificador} | Estado: <span class="${calcularEstadoSocio(state.socioActual) === 'Al día' ? 'text-success' : 'text-danger font-bold'}">${calcularEstadoSocio(state.socioActual)}</span></p>
        </div>
      </div>
      
      <div class="p-0">
        <table class="data-table">
          <thead>
            <tr>
              <th class="w-12 text-center">Sel.</th>
              <th>Período</th>
              <th>Vencimiento</th>
              <th>Estado</th>
              <th class="text-right">Monto</th>
            </tr>
          </thead>
          <tbody>
            ${cuotasImpagas.length === 0 ? `<tr><td colspan="5" class="text-center py-6 text-muted-c">El socio no registra deuda.</td></tr>` : 
              cuotasImpagas.map(c => `
              <tr class="data-row cursor-pointer hover:bg-muted" data-action="toggle-cuota" data-id="${c.id}">
                <td class="text-center">
                  <input type="checkbox" class="custom-checkbox pointer-events-none" ${state.cuotasSeleccionadas.has(c.id) ? 'checked' : ''} />
                </td>
                <td class="font-bold text-foreground-c">${formatPeriodo(c.periodo)}</td>
                <td class="text-muted-c">${formatFecha(c.fechaVencimiento)}</td>
                <td>${badgeCuota(c.estado)}</td>
                <td class="text-right font-bold">${formatMoneda(c.montoOriginal)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderFormularioPago() {
  if (!state.socioActual || state.cuotasSeleccionadas.size === 0) return "";

  const totalPagar = calcularTotal();
  const esEfectivo = state.metodoPago === "Efectivo";
  const esTransferencia = state.metodoPago === "Transferencia";
  const esTarjeta = state.metodoPago === "Tarjeta";
  const esMixto = state.metodoPago === "Efectivo+Transferencia";

  let totalEntregado = 0;
  if (esEfectivo) {
    totalEntregado = state.montoEntregado ? parseFloat(state.montoEntregado) : 0;
  } else if (esMixto) {
    const ef = state.montoEfectivo ? parseFloat(state.montoEfectivo) : 0;
    const tr = state.montoTransferencia ? parseFloat(state.montoTransferencia) : 0;
    totalEntregado = ef + tr;
  }
  const vuelto = totalEntregado > 0 ? (totalEntregado - totalPagar) : 0;

  const comprobanteReq = esTransferencia || esMixto;
  const cuponReq = esTarjeta;
  const confirmarDisabled = (esEfectivo && vuelto < 0) || (comprobanteReq && state.nroComprobante.trim() === "") || (cuponReq && state.nroCupon.trim() === "");

  return `
    <div class="card p-6 border-l-4 border-l-primary">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-lg font-bold text-foreground-c">2. Registro de Pago</h2>
        <div class="text-right">
          <p class="text-sm text-muted-c uppercase font-bold tracking-wide">Total a Cobrar</p>
          <p class="text-3xl font-bold text-primary">${formatMoneda(totalPagar)}</p>
        </div>
      </div>

      ${state.errorMsg ? `
        <div class="alert alert-danger mb-6">
          ${icon("alert-octagon", "h-5 w-5")}
          <span>${state.errorMsg}</span>
        </div>
      ` : ""}

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label class="field-label">Método de Pago</label>
          <select class="field" data-action="cambiar-metodo">
            <option value="Efectivo" ${esEfectivo ? 'selected' : ''}>Efectivo</option>
            <option value="Transferencia" ${esTransferencia ? 'selected' : ''}>Transferencia Bancaria</option>
            <option value="Tarjeta" ${esTarjeta ? 'selected' : ''}>Tarjeta de Crédito/Débito</option>
            <option value="Efectivo+Transferencia" ${esMixto ? 'selected' : ''}>Efectivo + Transferencia</option>
          </select>
        </div>

        ${esEfectivo ? `
          <div>
            <label class="field-label">Monto Entregado por Socio</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-c">$</span>
              <input type="number" class="field pl-8" id="input-monto" value="${state.montoEntregado}" placeholder="${totalPagar}" />
            </div>
          </div>
          <div class="md:col-span-2 bg-secondary p-4 rounded-lg flex justify-between items-center">
            <span class="font-bold text-foreground-c">Vuelto a entregar:</span>
            <span id="monto-vuelto" class="text-xl font-bold ${vuelto < 0 ? 'text-danger' : 'text-success'}">${vuelto < 0 ? 'Monto insuficiente' : formatMoneda(vuelto)}</span>
          </div>
        ` : ''}

        ${esTransferencia ? `
          <div>
            <label class="field-label">Banco de Origen</label>
            <input type="text" class="field" id="input-banco" value="${state.bancoOrigen}" placeholder="Ej: Banco Galicia" />
          </div>
          <div class="md:col-span-2">
            <label class="field-label">Nro. de Comprobante / Referencia <span class="text-danger">*</span></label>
            <input type="text" class="field" id="input-comprobante" value="${state.nroComprobante}" placeholder="Ingrese código de transacción" />
          </div>
        ` : ''}

        ${esTarjeta ? `
          <div>
            <label class="field-label">Tarjeta</label>
            <select class="field" id="select-franquicia">
              <option value="Visa" ${state.franquicia === 'Visa' ? 'selected' : ''}>Visa</option>
              <option value="MasterCard" ${state.franquicia === 'MasterCard' ? 'selected' : ''}>MasterCard</option>
              <option value="Tarjeta Naranja" ${state.franquicia === 'Tarjeta Naranja' ? 'selected' : ''}>Tarjeta Naranja</option>
              <option value="Otra" ${state.franquicia === 'Otra' ? 'selected' : ''}>Otra</option>
            </select>
          </div>
          <div>
            <label class="field-label">Nro. de Cupón / Referencia (Posnet) <span class="text-danger">*</span></label>
            <input type="text" class="field" id="input-cupon" value="${state.nroCupon}" placeholder="Ingrese número de cupón" />
          </div>
        ` : ''}

        ${esMixto ? `
          <div>
            <label class="field-label">Monto en Efectivo</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-c">$</span>
              <input type="number" class="field pl-8" id="input-monto-efectivo" value="${state.montoEfectivo}" placeholder="0" />
            </div>
          </div>
          <div>
            <label class="field-label">Monto en Transferencia</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-c">$</span>
              <input type="number" class="field pl-8" id="input-monto-transferencia" value="${state.montoTransferencia}" placeholder="0" />
            </div>
          </div>
          <div>
            <label class="field-label">Banco de Origen</label>
            <input type="text" class="field" id="input-banco" value="${state.bancoOrigen}" placeholder="Ej: Banco Galicia" />
          </div>
          <div>
            <label class="field-label">Nro. de Comprobante / Referencia <span class="text-danger">*</span></label>
            <input type="text" class="field" id="input-comprobante" value="${state.nroComprobante}" placeholder="Ingrese código de transacción" />
          </div>
          <div class="md:col-span-2 bg-secondary p-4 rounded-lg flex justify-between items-center">
            <span class="font-bold text-foreground-c">Vuelto a entregar:</span>
            <span id="monto-vuelto" class="text-xl font-bold ${vuelto < 0 ? 'text-danger' : 'text-success'}">${vuelto < 0 ? 'Monto insuficiente' : formatMoneda(vuelto)}</span>
          </div>
        ` : ''}
      </div>

      <div class="flex justify-end gap-3 mt-6 pt-6 border-t border-border">
        <button type="button" data-action="cancelar-pago" class="btn btn-outline">Cancelar</button>
        <button type="button" data-action="registrar-pago" class="btn btn-success" ${confirmarDisabled ? 'disabled' : ''}>
          ${icon("check-circle", "h-5 w-5")} Confirmar y Cobrar
        </button>
      </div>
    </div>
  `;
}

function renderRecibo() {
  const r = state.reciboGenerado;
  return `
    <div class="max-w-md mx-auto mt-10">
      <div class="card p-8 text-center border-t-8 ${r.regularizo ? 'border-t-success' : 'border-t-warning'} relative overflow-hidden">
        <div class="absolute -top-10 -right-10 ${r.regularizo ? 'text-success' : 'text-warning'} opacity-10">
          ${r.regularizo ? icon("check-circle", "h-40 w-40") : icon("alert-triangle", "h-40 w-40")}
        </div>
        
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full ${r.regularizo ? 'bg-success-muted text-success' : 'bg-warning-muted text-warning'} mb-4">
          ${r.regularizo ? icon("check", "h-8 w-8") : icon("alert-triangle", "h-8 w-8")}
        </div>
        <h2 class="text-2xl font-bold text-foreground-c mb-2">Pago Registrado</h2>
        ${r.regularizo
          ? `<p class="text-success font-semibold mb-6">El socio ha regularizado su situación. Su estado actual es: "${r.nuevoEstado}".</p>`
          : `<p class="text-warning font-semibold mb-6">Pago registrado. El socio aún mantiene deuda y su estado actual es: "${r.nuevoEstado}".</p>`
        }

        <div class="bg-secondary text-left p-4 rounded-lg mb-6 text-sm">
          <p class="mb-2"><span class="text-muted-c">Socio:</span> <span class="font-bold float-right">${r.socio}</span></p>
          <p class="mb-2"><span class="text-muted-c">Método:</span> <span class="font-bold float-right">${r.metodo}</span></p>
          ${r.comprobante ? `<p class="mb-2"><span class="text-muted-c">Comprobante:</span> <span class="font-bold float-right">${r.comprobante}</span></p>` : ''}
          ${r.cupon ? `<p class="mb-2"><span class="text-muted-c">Cupón Posnet:</span> <span class="font-bold float-right">${r.cupon}</span></p>` : ''}
          <p class="mt-4 pt-4 border-t border-border text-base"><span class="text-muted-c">Total Pagado:</span> <span class="font-bold text-primary float-right">${formatMoneda(r.total)}</span></p>
        </div>

        <button type="button" data-action="nuevo-pago" class="btn btn-success w-full mb-3">
          ${icon("plus", "h-4 w-4")} Registrar Otro Pago
        </button>
        <button type="button" data-action="volver-listado" class="btn btn-outline w-full mb-3">
          ${icon("arrow-left", "h-4 w-4")} Volver al Listado
        </button>
        <button type="button" class="btn btn-outline w-full text-muted-c">
          ${icon("printer", "h-4 w-4")} Imprimir Ticket
        </button>
      </div>
    </div>
  `;
}

/* =====================================================================================
   MÁQUINA DE RENDERIZADO PRINCIPAL
===================================================================================== */
function render() {
  const app = document.getElementById("app");
  
  if (state.reciboGenerado) {
    app.innerHTML = `<div class="p-6">${renderRecibo()}</div>`;
  } else {
    app.innerHTML = `
      <div class="max-w-4xl mx-auto w-full p-6">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-foreground-c">Registro de Pagos</h1>
          <p class="text-muted-c">Carga de cobros y regularización de estado de cuenta (UC-05)</p>
        </div>
        ${renderBuscador()}
        ${renderDetalleCuotas()}
        ${renderFormularioPago()}
      </div>
    `;
  }
  
  if (window.lucide) window.lucide.createIcons();
  
  const inputBusqueda = document.getElementById('input-busqueda');
  if (inputBusqueda) {
    inputBusqueda.addEventListener('input', (e) => { state.busqueda = e.target.value; });
    inputBusqueda.addEventListener('keypress', (e) => { if(e.key === 'Enter') buscarSocio(); });
  }

  const inputMonto = document.getElementById('input-monto');
  if (inputMonto) inputMonto.addEventListener('input', (e) => {
    state.montoEntregado = e.target.value;
    const totalPagar = calcularTotal();
    const monto = parseFloat(e.target.value) || 0;
    const vuelto = monto - totalPagar;
    const vueltoEl = document.getElementById('monto-vuelto');
    const btnConfirmar = document.querySelector('[data-action="registrar-pago"]');
    if (vueltoEl) {
      vueltoEl.textContent = vuelto < 0 ? 'Monto insuficiente' : formatMoneda(vuelto);
      vueltoEl.className = `text-xl font-bold ${vuelto < 0 ? 'text-danger' : 'text-success'}`;
    }
    if (btnConfirmar) btnConfirmar.disabled = vuelto < 0;
  });

  const inputMontoEfectivo = document.getElementById('input-monto-efectivo');
  const inputMontoTransferencia = document.getElementById('input-monto-transferencia');
  const actualizarVueltoMixto = () => {
    const totalPagar = calcularTotal();
    const ef = parseFloat(inputMontoEfectivo?.value) || 0;
    const tr = parseFloat(inputMontoTransferencia?.value) || 0;
    const total = ef + tr;
    const vuelto = total - totalPagar;
    const vueltoEl = document.getElementById('monto-vuelto');
    const btnConfirmar = document.querySelector('[data-action="registrar-pago"]');
    if (vueltoEl) {
      vueltoEl.textContent = vuelto < 0 ? 'Monto insuficiente' : formatMoneda(vuelto);
      vueltoEl.className = `text-xl font-bold ${vuelto < 0 ? 'text-danger' : 'text-success'}`;
    }
    if (btnConfirmar) {
      const comprobanteReq = state.metodoPago === "Transferencia" || state.metodoPago === "Efectivo+Transferencia";
      btnConfirmar.disabled = (vuelto < 0) || (comprobanteReq && state.nroComprobante.trim() === "");
    }
  };
  if (inputMontoEfectivo) inputMontoEfectivo.addEventListener('input', (e) => { state.montoEfectivo = e.target.value; actualizarVueltoMixto(); });
  if (inputMontoTransferencia) inputMontoTransferencia.addEventListener('input', (e) => { state.montoTransferencia = e.target.value; actualizarVueltoMixto(); });

  const inputBanco = document.getElementById('input-banco');
  if (inputBanco) inputBanco.addEventListener('input', (e) => { state.bancoOrigen = e.target.value; });

  const inputComprobante = document.getElementById('input-comprobante');
  if (inputComprobante) inputComprobante.addEventListener('input', (e) => { state.nroComprobante = e.target.value; state.errorMsg = ""; });

  const selectFranquicia = document.getElementById('select-franquicia');
  if (selectFranquicia) selectFranquicia.addEventListener('change', (e) => { state.franquicia = e.target.value; });

  const inputCupon = document.getElementById('input-cupon');
  if (inputCupon) inputCupon.addEventListener('input', (e) => {
    state.nroCupon = e.target.value;
    const btnConfirmar = document.querySelector('[data-action="registrar-pago"]');
    if (btnConfirmar) btnConfirmar.disabled = e.target.value.trim() === "";
  });
}

/* =====================================================================================
   LÓGICA DE NEGOCIO Y EVENTOS
===================================================================================== */
function buscarSocio() {
  SOCIOS = cargarSocios();
  const val = state.busqueda.trim();
  const valNorm = val.replace(/^DNI\s*/i, '').replace(/\./g, '');
  state.socioActual = SOCIOS.find(s => {
    const idNorm = s.identificador.replace(/^DNI\s*/i, '').replace(/\./g, '');
    return idNorm === valNorm || s.id === val;
  }) || null;
  state.cuotasSeleccionadas.clear();
  state.errorMsg = "";
  render();
}

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "buscar-socio") {
    buscarSocio();
  } 
  else if (action === "toggle-cuota") {
    const id = target.dataset.id;
    if (state.cuotasSeleccionadas.has(id)) {
      state.cuotasSeleccionadas.delete(id);
    } else {
      state.cuotasSeleccionadas.add(id);
    }
    render();
  } 
  else if (action === "cancelar-pago") {
    state.socioActual = null;
    state.busqueda = "";
    state.cuotasSeleccionadas.clear();
    state.errorMsg = "";
    render();
  }
  else if (action === "nuevo-pago") {
    state.reciboGenerado = null;
    state.socioActual = null;
    state.busqueda = "";
    state.cuotasSeleccionadas.clear();
    state.montoEntregado = "";
    state.montoEfectivo = "";
    state.montoTransferencia = "";
    state.nroComprobante = "";
    state.nroCupon = "";
    state.franquicia = "Visa";
    state.bancoOrigen = "";
    state.metodoPago = "Efectivo";
    render();
  }
  else if (action === "volver-listado") {
    state.reciboGenerado = null;
    state.socioActual = null;
    state.busqueda = "";
    state.cuotasSeleccionadas.clear();
    state.montoEntregado = "";
    state.montoEfectivo = "";
    state.montoTransferencia = "";
    state.nroComprobante = "";
    state.nroCupon = "";
    state.franquicia = "Visa";
    state.bancoOrigen = "";
    state.metodoPago = "Efectivo";
    state.errorMsg = "";
    render();
  }
  else if (action === "registrar-pago") {
    const esTarjeta = state.metodoPago === "Tarjeta";
    const comprobanteReq = state.metodoPago === "Transferencia" || state.metodoPago === "Efectivo+Transferencia";
    const cuponReq = esTarjeta;

    if (comprobanteReq && state.nroComprobante.trim() === "") {
      state.errorMsg = "El número de comprobante es obligatorio para registrar una transferencia.";
      render();
      return;
    }
    if (cuponReq && state.nroCupon.trim() === "") {
      state.errorMsg = "El número de cupón es obligatorio para registrar el pago con tarjeta.";
      render();
      return;
    }

    const total = calcularTotal();

    state.socioActual.cuotas.forEach(c => {
      if (state.cuotasSeleccionadas.has(c.id)) {
        c.estado = "Pagada";
      }
    });

    const nuevoEstado = calcularEstadoSocio(state.socioActual);
    state.socioActual.estado = nuevoEstado;

    let metodoDisplay = state.metodoPago;
    if (esTarjeta) metodoDisplay = `Tarjeta (${state.franquicia})`;

    const cuotasPagadas = state.socioActual.cuotas.filter(c => state.cuotasSeleccionadas.has(c.id));
    const periodo = cuotasPagadas.length > 0 ? cuotasPagadas[0].periodo : { mes: HOY.getMonth() + 1, anio: HOY.getFullYear() };
    const fechaPago = `${HOY.getFullYear()}-${String(HOY.getMonth()+1).padStart(2,'0')}-${String(HOY.getDate()).padStart(2,'0')}`;

    const pagosGlobales = cargarPagos();
    const metodoMap = {
      "Efectivo": "Efectivo",
      "Transferencia": "Transferencia Bancaria",
      "Tarjeta": "Tarjeta de Crédito/Débito",
      "Efectivo+Transferencia": "Efectivo"
    };

    const nuevoPago = {
      id: generarIdPago(pagosGlobales),
      socioId: state.socioActual.id,
      socioNombre: `${state.socioActual.nombre} ${state.socioActual.apellido}`,
      fecha: fechaPago,
      periodo: periodo,
      monto: total,
      comprobante: cuponReq ? state.nroCupon : (comprobanteReq ? state.nroComprobante : `REC-${Date.now()}`),
      metodo: metodoMap[state.metodoPago] || state.metodoPago
    };

    pagosGlobales.push(nuevoPago);
    guardarPagos(pagosGlobales);

    const sociosGlobales = cargarSocios();
    const socioGlobal = sociosGlobales.find(s => s.id === state.socioActual.id);
    if (socioGlobal) {
      socioGlobal.cuotas = state.socioActual.cuotas;
      socioGlobal.estado = state.socioActual.estado === "Al día" ? "Activo" : "Deudor";
      guardarSocios(sociosGlobales);
    }

    state.reciboGenerado = {
      socio: `${state.socioActual.nombre} ${state.socioActual.apellido}`,
      metodo: metodoDisplay,
      comprobante: comprobanteReq ? state.nroComprobante : null,
      cupon: cuponReq ? state.nroCupon : null,
      total: total,
      nuevoEstado: nuevoEstado,
      regularizo: nuevoEstado === "Al día"
    };
    
    render();
  }
});

document.addEventListener("change", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  
  if (target.dataset.action === "cambiar-metodo") {
    state.metodoPago = target.value;
    state.errorMsg = ""; 
    render();
  }
});

/* INICIO */
render();