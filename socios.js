// ================= BASE DE DATOS GEOGRÁFICA MOCK =================
const baseDatosGeo = {
    "Argentina": {
        "Buenos Aires": ["La Plata", "Mar del Plata", "Bahía Blanca", "Tandil", "Quilmes", "Tigre"],
        "CABA": ["Caballito", "Palermo", "Belgrano", "Recoleta", "Villa Urquiza"],
        "Córdoba": ["Córdoba Capital", "Villa Carlos Paz", "Río Cuarto", "Alta Gracia"],
        "Santa Fe": ["Rosario", "Santa Fe Capital", "Rafaela", "Venado Tuerto"],
        "Misiones": ["Posadas", "Puerto Iguazú", "Oberá", "Eldorado"],
        "Mendoza": ["Mendoza Capital", "San Rafael", "Godoy Cruz", "Luján de Cuyo"]
    },
    "Chile": {
        "Metropolitana": ["Santiago", "Puente Alto", "Maipú", "Providencia"],
        "Valparaíso": ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana"],
        "Biobío": ["Concepción", "Talcahuano", "Los Ángeles"],
        "Araucanía": ["Temuco", "Villarrica", "Pucón"]
    },
    "Paraguay": {
        "Asunción": ["Asunción"],
        "Central": ["Luque", "San Lorenzo", "Capiatá", "Lambaré", "Fernando de la Mora"],
        "Alto Paraná": ["Ciudad del Este", "Hernandarias", "Presidente Franco"],
        "Itapúa": ["Encarnación", "Coronel Bogado"]
    },
    "Uruguay": {
        "Montevideo": ["Montevideo"],
        "Canelones": ["Ciudad de la Costa", "Las Piedras", "Pando"],
        "Maldonado": ["Maldonado", "Punta del Este", "San Carlos"],
        "Salto": ["Salto City", "Termas del Daymán"]
    }
};

const MESES_PAGO = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const HOY = new Date(2025, 6, 15);

function calcularEstadoSocio(socio) {
  const cuotasImpagas = (socio.cuotas || []).filter(c => c.estado !== "Pagada").length;
  if (cuotasImpagas === 0) return "Al día";
  if (cuotasImpagas === 1) return "Vencido";
  return "Crítico";
}

function montoAdeudado(socio) {
  return (socio.cuotas || []).filter(c => c.estado !== "Pagada").reduce((acc, c) => acc + c.montoOriginal, 0);
}

let socios = cargarSocios();
let modoOperacion = null;
let vistaActual = 'listado';
let socioEnEdicion = null;
let modalCallback = null;

function mapearSocioParaLista(s) {
    const estadoCalculado = calcularEstadoSocio(s);
    return {
        dni: s.identificador ? s.identificador.replace(/^DNI\s*/i, '').replace(/\./g, '') : s.id,
        tipoDoc: 'DNI',
        nombre: s.nombre,
        apellido: s.apellido,
        fechaNacimiento: '',
        sexo: '',
        pais: '',
        provincia: '',
        localidad: '',
        calle: '',
        telefono: s.telefono || '',
        email: s.email || '',
        membresia: s.membresia || 'Tres días semanales',
        estado: estadoCalculado,
        id: s.id,
        cuotas: s.cuotas || []
    };
}

function sincronizarDesdeGlobal() {
    const sociosGlobales = cargarSocios();
    socios = sociosGlobales.map(mapearSocioParaLista);
}

    function guardarSociosLocal() {
        const sociosGlobales = socios.map(s => {
            const existente = cargarSocios().find(x => x.id === s.id || x.identificador === `DNI ${s.dni}`);
            const base = existente || {
                id: s.id || generarIdSocio(cargarSocios()),
                identificador: `DNI ${s.dni}`,
                telefono: s.telefono,
                email: s.email,
                membresia: s.membresia,
            };
            const tieneDeuda = (s.cuotas || []).some(c => c.estado !== "Pagada");
            return {
                ...base,
                nombre: s.nombre,
                apellido: s.apellido,
                estado: tieneDeuda ? "Deudor" : "Activo",
                membresia: s.membresia
            };
        });
        guardarSocios(sociosGlobales);
    }

document.addEventListener('DOMContentLoaded', () => {
    const btnAlta = document.getElementById('btnAlta');
    const btnBaja = document.getElementById('btnBaja');
    const btnMod = document.getElementById('btnMod');
    const btnBuscarSocio = document.getElementById('btnBuscarSocio');
    const inputBusquedaSocio = document.getElementById('inputBusquedaSocio');
    const searchShell = document.getElementById('searchShell');
    const searchMessage = document.getElementById('searchMessage');
    const btnVolverListado = document.getElementById('btnVolverListado');
    const actionsHeader = document.getElementById('actionsHeader');
    const pageTitle = document.getElementById('pageTitle');
    const listadoSociosView = document.getElementById('listadoSociosView');
    const fichaSociosView = document.getElementById('fichaSociosView');
    const tablaSociosBody = document.getElementById('tablaSociosBody');
    const fichaTitle = document.getElementById('fichaTitle');
    const btnVerificar = document.getElementById('btnVerificar');
    const selectTipoDoc = document.getElementById('selectTipoDoc');
    const inputDNI = document.getElementById('inputDNI');
    const mensajeTipoDoc = document.getElementById('mensajeTipoDoc');
    const mensajeDNI = document.getElementById('mensajeDNI');
    const selectPais = document.getElementById('selectPais');
    const selectProvincia = document.getElementById('selectProvincia');
    const selectLocalidad = document.getElementById('selectLocalidad');
    const contenedorBotonesSocio = document.getElementById('contenedorBotonesSocio');
    const selectMetodoPago = document.getElementById('selectMetodoPago');
    const containerComprobante = document.getElementById('containerComprobante');
    const containerMontoEfectivo = document.getElementById('containerMontoEfectivo');
    const paymentSection = document.getElementById('paymentSection');
    const confirmModal = document.getElementById('confirmModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const btnCancelarModal = document.getElementById('btnCancelarModal');
    const btnConfirmarModal = document.getElementById('btnConfirmarModal');
    const btnCancelarBusqueda = document.getElementById('btnCancelarBusqueda');
    const selectMembresia = document.getElementById('selectMembresia');
    const inputMontoPagar = document.getElementById('inputMontoPagar');
    const selectMesPago = document.getElementById('selectMesPago');
    const selectAnioPago = document.getElementById('selectAnioPago');

    const camposFormulario = [
        document.getElementById('selectTipoDoc'),
        document.getElementById('inputDNI'),
        document.getElementById('inputNombre'),
        document.getElementById('inputApellido'),
        document.getElementById('inputFechaNacimiento'),
        document.getElementById('selectSexo'),
        document.getElementById('selectPais'),
        document.getElementById('selectProvincia'),
        document.getElementById('selectLocalidad'),
        document.getElementById('inputCalle'),
        document.getElementById('inputTelefono'),
        document.getElementById('inputEmail'),
        document.getElementById('selectMetodoPago'),
        document.getElementById('inputMontoEfectivo'),
        document.getElementById('inputComprobante'),
        document.getElementById('selectMembresia'),
        document.getElementById('inputMontoPagar'),
        document.getElementById('selectMesPago'),
        document.getElementById('selectAnioPago')
    ];

    function cargarSelectMembresias() {
        const membresias = cargarMembresias();
        selectMembresia.innerHTML = '<option value="">Seleccione Membresía...</option>';
        membresias.filter(m => m.activo !== false).forEach(m => {
            selectMembresia.innerHTML += `<option value="${m.nombre}" data-precio="${m.precio}">${m.nombre} - $${m.precio.toLocaleString('es-AR')}</option>`;
        });
    }

    function cargarSelectMes() {
        selectMesPago.innerHTML = '';
        MESES_PAGO.forEach((mes, i) => {
            const selected = i === HOY.getMonth() ? 'selected' : '';
            selectMesPago.innerHTML += `<option value="${i + 1}" ${selected}>${mes}</option>`;
        });
    }

    function cargarSelectAnio() {
        selectAnioPago.innerHTML = '';
        [2024, 2025, 2026].forEach(a => {
            const selected = a === HOY.getFullYear() ? 'selected' : '';
            selectAnioPago.innerHTML += `<option value="${a}" ${selected}>${a}</option>`;
        });
    }

    function actualizarMontoPagar() {
        const opt = selectMembresia.options[selectMembresia.selectedIndex];
        if (opt && opt.dataset.precio) {
            inputMontoPagar.value = opt.dataset.precio;
        } else {
            inputMontoPagar.value = '';
        }
    }

    if (selectMembresia) {
        selectMembresia.addEventListener('change', actualizarMontoPagar);
    }

    function actualizarBotonesAccion() {
        [btnAlta, btnBaja, btnMod].forEach((boton) => boton.classList.remove('active'));
        if (modoOperacion === 'alta') {
            btnAlta.classList.add('active');
        } else if (modoOperacion === 'baja') {
            btnBaja.classList.add('active');
        } else if (modoOperacion === 'modificacion') {
            btnMod.classList.add('active');
        }
    }

    function configurarPago(metodo) {
        const mostrarComprobante = metodo === 'transferencia' || metodo === 'tarjeta' || metodo === 'billetera' || metodo === 'mixto';
        const mostrarMonto = metodo === 'mixto';
        containerComprobante.style.display = mostrarComprobante ? 'block' : 'none';
        containerMontoEfectivo.style.display = mostrarMonto ? 'block' : 'none';
        if (document.getElementById('inputMontoEfectivo')) {
            document.getElementById('inputMontoEfectivo').disabled = !mostrarMonto;
        }
        if (document.getElementById('inputComprobante')) {
            document.getElementById('inputComprobante').disabled = !mostrarComprobante;
        }
    }

    function mostrarListado() {
        vistaActual = 'listado';
        listadoSociosView.style.display = 'block';
        fichaSociosView.style.display = 'none';
        pageTitle.textContent = 'Listado General de Socios';
        searchMessage.textContent = '';
        searchShell.style.display = 'flex';
        btnVolverListado.style.display = 'none';
        btnCancelarBusqueda.style.display = 'none';
        actionsHeader.style.display = 'none';
        listadoSociosView.classList.remove('list-locked');
        sincronizarDesdeGlobal();
        renderListado();
        actualizarBotonesAccion();
    }

    function mostrarFicha() {
        vistaActual = 'ficha';
        listadoSociosView.style.display = 'none';
        fichaSociosView.style.display = 'block';
        searchShell.style.display = 'none';
        btnVolverListado.style.display = 'inline-flex';
        actualizarBotonesAccion();
    }

    function resetearFormulario() {
        camposFormulario.forEach((campo) => {
            if (campo && campo.tagName === 'INPUT' && campo.type !== 'file') {
                campo.value = '';
            } else if (campo && campo.tagName === 'SELECT') {
                campo.value = '';
            }
            if (campo) {
                campo.disabled = true;
            }
        });
        selectTipoDoc.disabled = false;
        inputDNI.disabled = true;
        btnVerificar.style.display = 'none';
        mensajeTipoDoc.style.display = 'block';
        mensajeDNI.style.display = 'none';
        configurarPago('');
        paymentSection.style.display = 'block';
        contenedorBotonesSocio.style.display = 'none';
        selectProvincia.innerHTML = '<option value="">Seleccione Provincia...</option>';
        selectLocalidad.innerHTML = '<option value="">Seleccione Localidad...</option>';
        cargarSelectMembresias();
        cargarSelectMes();
        cargarSelectAnio();
        if (inputMontoPagar) inputMontoPagar.value = '';
    }

    function cargarPaises() {
        selectPais.innerHTML = '<option value="">Seleccione País...</option>';
        Object.keys(baseDatosGeo).forEach((pais) => {
            selectPais.innerHTML += `<option value="${pais}">${pais}</option>`;
        });
    }

    function cargarProvincias(pais, provinciaSeleccionada = '') {
        selectProvincia.innerHTML = '<option value="">Seleccione Provincia...</option>';
        selectLocalidad.innerHTML = '<option value="">Seleccione Localidad...</option>';
        if (pais && baseDatosGeo[pais]) {
            Object.keys(baseDatosGeo[pais]).forEach((provincia) => {
                selectProvincia.innerHTML += `<option value="${provincia}">${provincia}</option>`;
            });
            selectProvincia.value = provinciaSeleccionada;
            if (provinciaSeleccionada) {
                cargarLocalidades(pais, provinciaSeleccionada, '');
            }
        }
    }

    function cargarLocalidades(pais, provincia, localidadSeleccionada = '') {
        selectLocalidad.innerHTML = '<option value="">Seleccione Localidad...</option>';
        if (pais && provincia && baseDatosGeo[pais] && baseDatosGeo[pais][provincia]) {
            baseDatosGeo[pais][provincia].forEach((localidad) => {
                selectLocalidad.innerHTML += `<option value="${localidad}">${localidad}</option>`;
            });
            selectLocalidad.value = localidadSeleccionada;
        }
    }

    function habilitarCamposAlta() {
        camposFormulario.forEach((campo) => {
            if (campo && campo.id !== 'inputDNI' && campo.id !== 'selectTipoDoc' && campo.id !== 'inputComprobante' && campo.id !== 'inputMontoEfectivo' && campo.id !== 'inputMontoPagar') {
                campo.disabled = false;
            }
        });
        selectTipoDoc.disabled = false;
        inputDNI.disabled = false;
        btnVerificar.style.display = 'none';
        mensajeDNI.style.display = 'none';
        contenedorBotonesSocio.style.display = 'flex';
        contenedorBotonesSocio.innerHTML = `
            <button class="btn btn-outline" id="btnCancelarSocio">
                <span class="material-symbols-outlined" style="font-size: 18px;">close</span>
                Cancelar
            </button>
            <button class="btn btn-primary" id="btnGuardarSocio" style="background-color: var(--accent-green); color: #000; border: none;">
                <span class="material-symbols-outlined" style="font-size: 18px;">save</span>
                Guardar Socio y Registrar Pago
            </button>
        `;
        document.getElementById('btnCancelarSocio').addEventListener('click', cancelarAccion);
        document.getElementById('btnGuardarSocio').addEventListener('click', guardarSocioAlta);
        cargarPaises();
        cargarSelectMembresias();
        cargarSelectMes();
        cargarSelectAnio();
        actualizarMontoPagar();
    }

    function habilitarCamposModificacion(socio) {
        camposFormulario.forEach((campo) => {
            if (campo && campo.id !== 'selectTipoDoc' && campo.id !== 'inputDNI' && campo.id !== 'inputComprobante' && campo.id !== 'inputMontoEfectivo' && campo.id !== 'inputMontoPagar' && campo.id !== 'selectMesPago' && campo.id !== 'selectAnioPago') {
                campo.disabled = false;
            }
        });
        selectTipoDoc.disabled = false;
        inputDNI.disabled = false;
        contenedorBotonesSocio.style.display = 'flex';
        contenedorBotonesSocio.innerHTML = `
            <button class="btn btn-outline" id="btnCancelarModificacion">
                <span class="material-symbols-outlined" style="font-size: 18px;">close</span>
                Cancelar Modificación
            </button>
            <button class="btn btn-primary" id="btnModificarSocio">
                <span class="material-symbols-outlined" style="font-size: 18px;">save</span>
                Modificar Socio
            </button>
        `;
        document.getElementById('btnCancelarModificacion').addEventListener('click', cancelarModificacion);
        document.getElementById('btnModificarSocio').addEventListener('click', confirmarModificacion);
        cargarPaises();
        cargarSelectMembresias();
        selectTipoDoc.value = socio.tipoDoc || '';
        inputDNI.value = socio.dni || '';
        document.getElementById('inputNombre').value = socio.nombre || '';
        document.getElementById('inputApellido').value = socio.apellido || '';
        document.getElementById('inputFechaNacimiento').value = socio.fechaNacimiento || '';
        document.getElementById('selectSexo').value = socio.sexo || '';
        selectPais.value = socio.pais || '';
        if (socio.pais) {
            cargarProvincias(socio.pais, socio.provincia || '');
        }
        if (socio.pais && socio.provincia) {
            cargarLocalidades(socio.pais, socio.provincia, socio.localidad || '');
        }
        document.getElementById('inputCalle').value = socio.calle || '';
        document.getElementById('inputTelefono').value = socio.telefono || '';
        document.getElementById('inputEmail').value = socio.email || '';
        if (selectMembresia) selectMembresia.value = socio.membresia || '';
        selectMetodoPago.value = socio.metodoPago || '';
        document.getElementById('inputMontoEfectivo').value = socio.montoEfectivo || '';
        configurarPago(selectMetodoPago.value);
        paymentSection.style.display = 'none';
        fichaTitle.textContent = `Ficha del Socio: ${socio.nombre} ${socio.apellido}`;
    }

    function prepararAlta() {
        modoOperacion = 'alta';
        socioEnEdicion = null;
        fichaTitle.textContent = 'Ficha de Socio';
        resetearFormulario();
        mostrarFicha();
        actionsHeader.style.display = 'none';
        selectTipoDoc.disabled = false;
        inputDNI.disabled = true;
        mensajeTipoDoc.style.display = 'block';
        mensajeDNI.style.display = 'none';
        btnVerificar.style.display = 'none';
        paymentSection.style.display = 'block';
        contenedorBotonesSocio.style.display = 'none';
    }

    function prepararBaja() {
        modoOperacion = 'baja';
        socioEnEdicion = null;
        mostrarListado();
        searchShell.style.display = 'flex';
        listadoSociosView.classList.add('list-locked');
        searchMessage.className = 'search-message';
        searchMessage.textContent = 'Busque el socio que desea dar de baja ingresando su DNI, nombre o apellido.';
        inputBusquedaSocio.value = '';
        inputBusquedaSocio.focus();
        btnCancelarBusqueda.style.display = 'inline-flex';
        renderListado();
    }

    function prepararModificacion() {
        modoOperacion = 'modificacion';
        socioEnEdicion = null;
        mostrarListado();
        searchShell.style.display = 'flex';
        listadoSociosView.classList.add('list-locked');
        searchMessage.className = 'search-message';
        searchMessage.textContent = 'Busque el socio que desea modificar ingresando su DNI, nombre o apellido.';
        inputBusquedaSocio.value = '';
        inputBusquedaSocio.focus();
        btnCancelarBusqueda.style.display = 'inline-flex';
        renderListado();
    }

    function cancelarModoBusqueda() {
        modoOperacion = null;
        socioEnEdicion = null;
        inputBusquedaSocio.value = '';
        searchMessage.textContent = '';
        searchMessage.className = 'search-message';
        btnCancelarBusqueda.style.display = 'none';
        actionsHeader.style.display = 'none';
        listadoSociosView.classList.remove('list-locked');
        mostrarListado();
    }

    function buscarSocios(term) {
        const termino = term.toLowerCase().trim().replace(/\./g, '');
        if (!termino) {
            return socios;
        }
        return socios.filter((socio) => {
            const dniNormalizado = socio.dni.replace(/\./g, '');
            return [dniNormalizado, socio.nombre, socio.apellido].some((valor) => String(valor).toLowerCase().includes(termino));
        });
    }

    function renderListado() {
        const resultados = buscarSocios(inputBusquedaSocio.value);
        tablaSociosBody.innerHTML = '';
        if (!resultados.length) {
            actionsHeader.style.display = 'none';
            tablaSociosBody.innerHTML = '<tr><td colspan="8" style="text-align:center; color: var(--text-sec);">No se encontraron socios.</td></tr>';
            return;
        }

        resultados.forEach((socio) => {
            const fila = document.createElement('tr');
            const estadoClase = socio.estado === 'Al día' ? 'al-dia' : socio.estado.toLowerCase().replace(/\s+/g, '-');
            let accionHtml = '';
            if (modoOperacion === 'baja' || modoOperacion === 'modificacion') {
                const coincide = [socio.dni, socio.nombre, socio.apellido].some((valor) => String(valor).toLowerCase().includes(inputBusquedaSocio.value.trim().toLowerCase()));
                if (coincide) {
                    if (modoOperacion === 'baja') {
                        accionHtml = `<button class="btn btn-danger row-action" data-dni="${socio.dni}">Dar de Baja</button>`;
                    } else {
                        accionHtml = `<button class="btn btn-outline row-action" data-dni="${socio.dni}">Modificar</button>`;
                    }
                    actionsHeader.style.display = 'table-cell';
                }
            }
            fila.innerHTML = `
                <td>${socio.dni}</td>
                <td>${socio.nombre}</td>
                <td>${socio.apellido}</td>
                <td>${socio.membresia}</td>
                <td>${socio.telefono}</td>
                <td>${socio.email}</td>
                <td><span class="status-badge ${estadoClase}">${socio.estado}</span></td>
                <td class="table-action-cell">${accionHtml}</td>
            `;
            fila.querySelector('.row-action')?.addEventListener('click', (event) => {
                event.stopPropagation();
                if (modoOperacion === 'baja') {
                    confirmarBaja(socio);
                } else if (modoOperacion === 'modificacion') {
                    socioEnEdicion = socio;
                    fichaTitle.textContent = `Ficha del Socio: ${socio.nombre} ${socio.apellido}`;
                    habilitarCamposModificacion(socio);
                    mostrarFicha();
                }
            });
            tablaSociosBody.appendChild(fila);
        });
    }

    function cancelarAccion() {
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
        btnCancelarBusqueda.style.display = 'none';
        resetearFormulario();
    }

    function volverAlListado() {
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
        inputBusquedaSocio.value = '';
        searchMessage.textContent = '';
        searchMessage.className = 'search-message';
        btnCancelarBusqueda.style.display = 'none';
        renderListado();
    }

    function cancelarModificacion() {
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
        btnCancelarBusqueda.style.display = 'none';
        resetearFormulario();
    }

    function guardarSocioAlta() {
        const dniIngresado = inputDNI.value.trim();
        const nombre = document.getElementById('inputNombre').value.trim();
        const apellido = document.getElementById('inputApellido').value.trim();
        const membresia = selectMembresia ? selectMembresia.value : 'Pase Libre';
        const metodoPago = selectMetodoPago.value;
        const montoPagar = inputMontoPagar ? parseFloat(inputMontoPagar.value) : 0;
        const mesPago = selectMesPago ? parseInt(selectMesPago.value) : HOY.getMonth() + 1;
        const anioPago = selectAnioPago ? parseInt(selectAnioPago.value) : HOY.getFullYear();
        const comprobanteInput = document.getElementById('inputComprobante');
        const comprobante = comprobanteInput ? comprobanteInput.value.trim() : '';

        if (!dniIngresado || !nombre || !apellido) {
            alert('Complete al menos DNI, nombre y apellido para guardar el socio.');
            return;
        }

        if (!metodoPago) {
            alert('Seleccione un método de pago.');
            return;
        }

        const sociosGlobales = cargarSocios();
        const nuevoId = generarIdSocio(sociosGlobales);
        const precioMemb = precioMembresia(membresia);

        const nuevoSocioGlobal = {
            id: nuevoId,
            nombre: nombre,
            apellido: apellido,
            identificador: `DNI ${dniIngresado}`,
            telefono: document.getElementById('inputTelefono').value.trim(),
            email: document.getElementById('inputEmail').value.trim(),
            estado: "Activo",
            membresia: membresia || "Pase Libre",
            cuotas: [
                {
                    id: `C-${Date.now()}`,
                    periodo: { mes: mesPago, anio: anioPago },
                    montoOriginal: precioMemb,
                    fechaVencimiento: `${anioPago}-${String(mesPago).padStart(2,'0')}-10`,
                    estado: "Pagada"
                }
            ]
        };

        sociosGlobales.push(nuevoSocioGlobal);
        guardarSocios(sociosGlobales);

        const metodoMap = {
            'efectivo': 'Efectivo',
            'transferencia': 'Transferencia Bancaria',
            'tarjeta': 'Tarjeta de Crédito/Débito',
            'billetera': 'Billetera Virtual',
            'mixto': 'Efectivo'
        };

        const pagosGlobales = cargarPagos();
        const nuevoPago = {
            id: generarIdPago(pagosGlobales),
            socioId: nuevoId,
            socioNombre: `${nombre} ${apellido}`,
            fecha: `${anioPago}-${String(mesPago).padStart(2,'0')}-01`,
            periodo: { mes: mesPago, anio: anioPago },
            monto: montoPagar || precioMemb,
            comprobante: comprobante || `REC-${Date.now()}`,
            metodo: metodoMap[metodoPago] || 'Efectivo'
        };

        pagosGlobales.push(nuevoPago);
        guardarPagos(pagosGlobales);

        socios.push(mapearSocioParaLista(nuevoSocioGlobal));
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
        alert(`Socio ${nombre} ${apellido} registrado exitosamente. Pago de ${formatMonedaLocal(nuevoPago.monto)} registrado.`);
    }

    function formatMonedaLocal(valor) {
        return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(valor);
    }

    function confirmarBaja(socio) {
        mostrarConfirmacion(
            'Confirmar baja',
            '¿Está seguro de que desea dar de baja este socio?',
            'Sí, dar de baja',
            () => {
                const sociosGlobales = cargarSocios();
                const socioGlobal = sociosGlobales.find(s => s.id === socio.id || s.identificador === `DNI ${socio.dni}`);
                if (socioGlobal) {
                    const idx = sociosGlobales.indexOf(socioGlobal);
                    if (idx !== -1) {
                        sociosGlobales.splice(idx, 1);
                        guardarSocios(sociosGlobales);
                    }
                }
                socios = socios.filter((item) => item.dni !== socio.dni);
                modoOperacion = null;
                socioEnEdicion = null;
                inputBusquedaSocio.value = '';
                searchMessage.textContent = '';
                searchMessage.className = 'search-message';
                actionsHeader.style.display = 'none';
                btnCancelarBusqueda.style.display = 'none';
                listadoSociosView.classList.remove('list-locked');
                mostrarListado();
            }
        );
    }

    function confirmarModificacion() {
        mostrarConfirmacion(
            'Confirmar modificación',
            '¿Está seguro de que desea guardar las modificaciones realizadas a este socio?',
            'Sí, modificar socio',
            () => {
                if (socioEnEdicion) {
                    const index = socios.findIndex((item) => item.dni === socioEnEdicion.dni);
                    if (index !== -1) {
                        socios[index] = {
                            ...socios[index],
                            tipoDoc: selectTipoDoc.value,
                            dni: inputDNI.value.trim(),
                            nombre: document.getElementById('inputNombre').value.trim(),
                            apellido: document.getElementById('inputApellido').value.trim(),
                            fechaNacimiento: document.getElementById('inputFechaNacimiento').value,
                            sexo: document.getElementById('selectSexo').value,
                            pais: selectPais.value,
                            provincia: selectProvincia.value,
                            localidad: selectLocalidad.value,
                            calle: document.getElementById('inputCalle').value.trim(),
                            telefono: document.getElementById('inputTelefono').value.trim(),
                            email: document.getElementById('inputEmail').value.trim(),
                            membresia: selectMembresia ? selectMembresia.value : socios[index].membresia,
                            metodoPago: selectMetodoPago.value,
                            montoEfectivo: document.getElementById('inputMontoEfectivo').value
                        };
                        guardarSociosLocal();
                    }
                }
                modoOperacion = null;
                socioEnEdicion = null;
                inputBusquedaSocio.value = '';
                searchMessage.textContent = '';
                searchMessage.className = 'search-message';
                actionsHeader.style.display = 'none';
                btnCancelarBusqueda.style.display = 'none';
                listadoSociosView.classList.remove('list-locked');
                mostrarListado();
            }
        );
    }

    function mostrarConfirmacion(titulo, mensaje, textoConfirmar, callback) {
        modalTitle.textContent = titulo;
        modalMessage.textContent = mensaje;
        btnConfirmarModal.textContent = textoConfirmar;
        modalCallback = callback;
        confirmModal.style.display = 'flex';
    }

    btnCancelarModal.addEventListener('click', () => {
        confirmModal.style.display = 'none';
        modalCallback = null;
    });

    confirmModal.addEventListener('click', (event) => {
        if (event.target === confirmModal) {
            confirmModal.style.display = 'none';
            modalCallback = null;
        }
    });

    btnConfirmarModal.addEventListener('click', () => {
        confirmModal.style.display = 'none';
        if (modalCallback) {
            modalCallback();
        }
        modalCallback = null;
    });

    btnAlta.addEventListener('click', prepararAlta);
    btnBaja.addEventListener('click', prepararBaja);
    btnMod.addEventListener('click', prepararModificacion);
    btnVolverListado.addEventListener('click', volverAlListado);
    btnCancelarBusqueda.addEventListener('click', cancelarModoBusqueda);

    selectTipoDoc.addEventListener('change', (event) => {
        if (event.target.value !== '') {
            mensajeTipoDoc.style.display = 'none';
            inputDNI.disabled = false;
            inputDNI.focus();
            mensajeDNI.style.display = 'block';
            btnVerificar.style.display = 'flex';
        } else {
            inputDNI.disabled = true;
            inputDNI.value = '';
            btnVerificar.style.display = 'none';
            mensajeDNI.style.display = 'none';
            mensajeTipoDoc.style.display = 'block';
        }
    });

    inputDNI.addEventListener('input', function () {
        this.value = this.value.replace(/[^0-9A-Za-z]/g, '');
    });

    inputDNI.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            btnVerificar.click();
        }
    });

    btnVerificar.addEventListener('click', () => {
        const dniIngresado = inputDNI.value.trim();
        const tipoDocIngresado = selectTipoDoc.value;
        if (!dniIngresado) {
            alert('Por favor, ingrese un N° de Documento.');
            return;
        }
        const sociosGlobales = cargarSocios();
        if (sociosGlobales.some((s) => s.identificador === `DNI ${dniIngresado}` || s.id === dniIngresado)) {
            alert(`El ${tipoDocIngresado} ingresado ya pertenece a un socio registrado.`);
            return;
        }
        habilitarCamposAlta();
    });

    selectPais.addEventListener('change', (event) => {
        cargarProvincias(event.target.value);
    });

    selectProvincia.addEventListener('change', (event) => {
        cargarLocalidades(selectPais.value, event.target.value);
    });

    selectMetodoPago.addEventListener('change', (event) => {
        configurarPago(event.target.value);
    });

    btnBuscarSocio.addEventListener('click', () => {
        const termino = inputBusquedaSocio.value.trim();
        const resultados = buscarSocios(termino);

        if (!termino) {
            searchMessage.className = 'search-message';
            searchMessage.textContent = 'Ingrese un DNI, nombre o apellido para realizar la búsqueda.';
            renderListado();
            return;
        }

        if (!resultados.length) {
            listadoSociosView.classList.add('list-locked');
            searchMessage.className = 'search-message';
            searchMessage.textContent = 'No se encontró ningún socio con los datos ingresados. Verifique el DNI, nombre o apellido e intente nuevamente.';
            renderListado();
            return;
        }

        if (modoOperacion === 'baja') {
            searchMessage.className = 'search-message';
            searchMessage.textContent = '';
            listadoSociosView.classList.remove('list-locked');
            renderListado();
            return;
        }

        if (modoOperacion === 'modificacion') {
            if (resultados.length === 1) {
                socioEnEdicion = resultados[0];
                searchMessage.className = 'search-message';
                searchMessage.textContent = '';
                fichaTitle.textContent = `Ficha del Socio: ${resultados[0].nombre} ${resultados[0].apellido}`;
                habilitarCamposModificacion(resultados[0]);
                mostrarFicha();
                return;
            }

            searchMessage.className = 'search-message';
            searchMessage.textContent = 'No se encontró ningún socio con los datos ingresados. Verifique el DNI, nombre o apellido e intente nuevamente.';
            listadoSociosView.classList.add('list-locked');
            renderListado();
        }
    });

    inputBusquedaSocio.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            btnBuscarSocio.click();
        }
    });

    mostrarListado();
    resetearFormulario();
});
