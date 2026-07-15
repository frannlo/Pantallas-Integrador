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

const sociosIniciales = [
    { dni: '38123456', tipoDoc: 'DNI', nombre: 'Martín', apellido: 'Pérez', fechaNacimiento: '1990-05-12', sexo: 'Masculino', pais: 'Argentina', provincia: 'Buenos Aires', localidad: 'La Plata', calle: 'Av. Siempre Viva 123', telefono: '11-2233-4455', email: 'martin@example.com', membresia: 'Mensual', estado: 'Al día' },
    { dni: '45791809', tipoDoc: 'DNI', nombre: 'Camila', apellido: 'Rossi', fechaNacimiento: '1988-09-21', sexo: 'Femenino', pais: 'Argentina', provincia: 'CABA', localidad: 'Palermo', calle: 'Av. Córdoba 456', telefono: '11-5566-7788', email: 'camila@example.com', membresia: 'Anual', estado: 'Vencido' },
    { dni: 'AR998877', tipoDoc: 'Pasaporte', nombre: 'Diego', apellido: 'Torres', fechaNacimiento: '1995-02-03', sexo: 'Masculino', pais: 'Chile', provincia: 'Metropolitana', localidad: 'Santiago', calle: 'Los Pinos 789', telefono: '56-2-3344-5566', email: 'diego@example.com', membresia: 'Semestral', estado: 'Crítico' }
];

let socios = [...sociosIniciales];
let modoOperacion = null;
let vistaActual = 'listado';
let socioEnEdicion = null;
let modalCallback = null;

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
        document.getElementById('inputComprobante')
    ];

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
        const mostrarComprobante = metodo === 'transferencia' || metodo === 'tarjeta' || metodo === 'billetera';
        const mostrarMonto = metodo === 'mixto';
        containerComprobante.style.display = mostrarComprobante || mostrarMonto ? 'block' : 'none';
        containerMontoEfectivo.style.display = mostrarMonto ? 'block' : 'none';
        document.getElementById('inputMontoEfectivo').disabled = !mostrarMonto;
        document.getElementById('inputComprobante').disabled = !mostrarComprobante && !mostrarMonto;
    }

    function mostrarListado() {
        vistaActual = 'listado';
        listadoSociosView.style.display = 'block';
        fichaSociosView.style.display = 'none';
        pageTitle.textContent = 'Listado General de Socios';
        searchMessage.textContent = '';
        searchShell.style.display = 'flex';
        btnVolverListado.style.display = 'none';
        actionsHeader.style.display = 'none';
        listadoSociosView.classList.remove('list-locked');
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
            if (campo && campo.id !== 'inputDNI' && campo.id !== 'selectTipoDoc' && campo.id !== 'inputComprobante' && campo.id !== 'inputMontoEfectivo') {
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
                Guardar Socio
            </button>
        `;
        document.getElementById('btnCancelarSocio').addEventListener('click', cancelarAccion);
        document.getElementById('btnGuardarSocio').addEventListener('click', guardarSocioAlta);
        cargarPaises();
    }

    function habilitarCamposModificacion(socio) {
        camposFormulario.forEach((campo) => {
            if (campo && campo.id !== 'selectTipoDoc' && campo.id !== 'inputDNI' && campo.id !== 'inputComprobante' && campo.id !== 'inputMontoEfectivo') {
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
        renderListado();
    }

    function buscarSocios(term) {
        const termino = term.toLowerCase().trim();
        if (!termino) {
            return socios;
        }
        return socios.filter((socio) => {
            return [socio.dni, socio.nombre, socio.apellido].some((valor) => String(valor).toLowerCase().includes(termino));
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
        resetearFormulario();
    }

    function volverAlListado() {
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
        inputBusquedaSocio.value = '';
        searchMessage.textContent = '';
        searchMessage.className = 'search-message';
        renderListado();
    }

    function cancelarModificacion() {
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
        resetearFormulario();
    }

    function guardarSocioAlta() {
        const nuevoSocio = {
            dni: inputDNI.value.trim(),
            tipoDoc: selectTipoDoc.value,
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
            membresia: 'Mensual',
            estado: 'Al día',
            metodoPago: selectMetodoPago.value,
            montoEfectivo: document.getElementById('inputMontoEfectivo').value
        };

        if (!nuevoSocio.dni || !nuevoSocio.nombre || !nuevoSocio.apellido) {
            alert('Complete al menos DNI, nombre y apellido para guardar el socio.');
            return;
        }

        socios.push(nuevoSocio);
        mostrarListado();
        modoOperacion = null;
        socioEnEdicion = null;
    }

    function confirmarBaja(socio) {
        mostrarConfirmacion(
            'Confirmar baja',
            '¿Está seguro de que desea dar de baja este socio?',
            'Sí, dar de baja',
            () => {
                socios = socios.filter((item) => item.dni !== socio.dni);
                modoOperacion = null;
                socioEnEdicion = null;
                inputBusquedaSocio.value = '';
                searchMessage.textContent = '';
                searchMessage.className = 'search-message';
                actionsHeader.style.display = 'none';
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
                            metodoPago: selectMetodoPago.value,
                            montoEfectivo: document.getElementById('inputMontoEfectivo').value
                        };
                    }
                }
                modoOperacion = null;
                socioEnEdicion = null;
                inputBusquedaSocio.value = '';
                searchMessage.textContent = '';
                searchMessage.className = 'search-message';
                actionsHeader.style.display = 'none';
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
        if (socios.some((socio) => socio.dni === dniIngresado)) {
            alert(`❌ ERROR: El ${tipoDocIngresado} ingresado ya pertenece a un socio registrado.`);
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