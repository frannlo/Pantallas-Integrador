document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');

    function renderDashboard() {
        app.innerHTML = `
            <main class="main-content">
                <div class="header-breadcrumb">
                    <span class="material-symbols-outlined" style="font-size: 16px;">home</span>
                    Inicio > Finanzas > Cobranzas y Cuotas
                </div>
                
                <div class="section-title">RESUMEN FINANCIERO · ENERO 2026 — JULIO 2026</div>

                <section class="summary-grid">
                    <div class="card">
                        <div class="card-header">
                            <span>Ingresos del período</span>
                            <span class="material-symbols-outlined card-icon">account_balance_wallet</span>
                        </div>
                        <div class="card-value">$ 239.000</div>
                        <div class="card-subtext">
                            <span class="card-badge badge-green">
                                <span class="material-symbols-outlined" style="font-size: 14px;">trending_up</span> +65%
                            </span> vs. período anterior
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header">
                            <span>Tasa de cobranza</span>
                            <span class="material-symbols-outlined card-icon badge-green" style="background: rgba(74, 222, 128, 0.2);">percent</span>
                        </div>
                        <div class="card-value">43%</div>
                        <div class="card-subtext">
                            <span class="card-badge badge-red">
                                <span class="material-symbols-outlined" style="font-size: 14px;">trending_down</span> -45%
                            </span> cobrado sobre lo esperado
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header">
                            <span>Monto en mora</span>
                            <span class="material-symbols-outlined card-icon badge-red" style="background: rgba(248, 113, 113, 0.2);">error</span>
                        </div>
                        <div class="card-value">$ 312.000</div>
                        <div class="card-subtext">
                            <span class="card-badge badge-green">
                                <span class="material-symbols-outlined" style="font-size: 14px;">trending_down</span> -26%
                            </span> 3 socio(s) en estado crítico
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header">
                            <span>Socios deudores</span>
                            <span class="material-symbols-outlined card-icon" style="background: #fde68a; color: #92400e;">group</span>
                        </div>
                        <div class="card-value">4</div>
                        <div class="card-subtext">
                            <span class="card-badge badge-green">
                                <span class="material-symbols-outlined" style="font-size: 14px;">trending_down</span> -33%
                            </span> con cuotas impagas
                        </div>
                    </div>
                </section>

                <!-- Filters -->
                <section class="filters-section">
                    <div class="filters-header">
                        <span class="material-symbols-outlined">filter_alt</span>
                        Filtros de consulta
                    </div>
                    
                    <div class="filters-grid">
                        <div class="form-group">
                            <label>Periodo desde</label>
                            <div class="select-wrapper">
                                <select class="select-input" style="flex: 2;">
                                    <option selected>Enero</option>
                                    <option>Febrero</option>
                                    <option>Marzo</option>
                                    <option>Abril</option>
                                    <option>Mayo</option>
                                    <option>Junio</option>
                                    <option>Julio</option>
                                    <option>Agosto</option>
                                    <option>Septiembre</option>
                                    <option>Octubre</option>
                                    <option>Noviembre</option>
                                    <option>Diciembre</option>
                                </select>
                                <select class="select-input" style="flex: 1;">
                                    <option>2025</option>
                                    <option selected>2026</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Periodo hasta</label>
                            <div class="select-wrapper">
                                <select class="select-input" style="flex: 2;">
                                    <option>Enero</option>
                                    <option>Febrero</option>
                                    <option>Marzo</option>
                                    <option>Abril</option>
                                    <option>Mayo</option>
                                    <option>Junio</option>
                                    <option selected>Julio</option>
                                    <option>Agosto</option>
                                    <option>Septiembre</option>
                                    <option>Octubre</option>
                                    <option>Noviembre</option>
                                    <option>Diciembre</option>
                                </select>
                                <select class="select-input" style="flex: 1;">
                                    <option>2025</option>
                                    <option selected>2026</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Estado de morosidad</label>
                            <select class="select-input" id="filter-estado">
                                <option value="Todos">Todos los estados</option>
                                <option value="Crítico">Crítico</option>
                                <option value="Vencido">Vencido</option>
                                <option value="Al día">Al día</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Tipo de pago</label>
                            <select class="select-input" id="filter-pago">
                                <option value="Todos">Todos los tipos</option>
                                <option value="Transferencia">Transferencia Bancaria</option>
                                <option value="Tarjeta">Tarjeta de Crédito/Débito</option>
                                <option value="Billetera">Billetera Virtual</option>
                                <option value="Efectivo">Efectivo</option>
                            </select>
                        </div>
                        <div class="filters-actions">
                            <button class="btn btn-ghost" id="btn-limpiar">
                                <span class="material-symbols-outlined" style="font-size: 18px;">refresh</span>
                                Limpiar
                            </button>
                            <button class="btn btn-primary" id="btn-aplicar">
                                <span class="material-symbols-outlined" style="font-size: 18px;">check</span>
                                Aplicar
                            </button>
                        </div>
                    </div>
                </section>

                <!-- Data Panels -->
                <section class="data-grid">
                    <div class="data-panel">
                        <div class="panel-header">
                            <div class="panel-title">Estado de morosidad de socios</div>
                            <div class="panel-subtitle">Socios deudores agrupados por prioridad, del más crítico al menos crítico. Haz clic en un socio para ver el detalle.</div>
                        </div>
                        
                        <div class="panel-content">
                            <!-- Tarjeta Crítico (1 Socio) -->
                            <div class="status-card critical" data-card-estado="Crítico">
                                <div class="status-card-header">
                                    <span class="status-badge critical">Crítico</span>
                                    <span class="socio-count">1 socio(s)</span>
                                </div>
                                <div class="inner-table">
                                    <div class="table-header-row full-width-cols">
                                        <div>SOCIO</div>
                                        <div>CONTACTO</div>
                                        <div>MEMBRESÍA</div>
                                        <div>ADEUDA</div>
                                        <div>MONTO</div>
                                        <div>ESTADO</div>
                                    </div>
                                    <div class="member-row full-width-cols" style="border-bottom: none;" data-estado="Crítico">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Martín Gómez</strong>
                                                <span>ID: SOC-1045</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>martin@email.com</div>
                                            <span>11-4432-8890</span>
                                        </div>
                                        <div>Tres días semanales</div>
                                        <div class="adeuda-col">3 cuota(s)</div>
                                        <div>$ 96.000</div>
                                        <div><span class="status-badge critical">Crítico</span></div>
                                    </div>
                                </div>
                            </div>

                            <!-- Tarjeta Vencido (4 Socios) -->
                            <div class="status-card warning" data-card-estado="Vencido">
                                <div class="status-card-header">
                                    <span class="status-badge warning">Vencido</span>
                                    <span class="socio-count">4 socio(s)</span>
                                </div>
                                <div class="inner-table">
                                    <div class="table-header-row full-width-cols">
                                        <div>SOCIO</div>
                                        <div>CONTACTO</div>
                                        <div>MEMBRESÍA</div>
                                        <div>ADEUDA</div>
                                        <div>MONTO</div>
                                        <div>ESTADO</div>
                                    </div>
                                    <div class="member-row full-width-cols" data-estado="Vencido">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Carlos Rodríguez</strong>
                                                <span>ID: SOC-2099</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>carlos@email.com</div>
                                            <span>11-2222-3333</span>
                                        </div>
                                        <div>Musculación</div>
                                        <div class="adeuda-col">1 cuota(s)</div>
                                        <div>$ 25.000</div>
                                        <div><span class="status-badge warning">Vencido</span></div>
                                    </div>
                                    <div class="member-row full-width-cols" data-estado="Vencido">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Valentina Torres</strong>
                                                <span>ID: SOC-1102</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>valen@email.com</div>
                                            <span>11-2255-6690</span>
                                        </div>
                                        <div>Tres días semanales</div>
                                        <div class="adeuda-col">2 cuota(s)</div>
                                        <div>$ 64.000</div>
                                        <div><span class="status-badge warning">Vencido</span></div>
                                    </div>
                                    <div class="member-row full-width-cols" data-estado="Vencido">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Agustina Morales</strong>
                                                <span>ID: SOC-1503</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>agus@email.com</div>
                                            <span>11-3344-9987</span>
                                        </div>
                                        <div>Full</div>
                                        <div class="adeuda-col">1 cuota(s)</div>
                                        <div>$ 35.000</div>
                                        <div><span class="status-badge warning">Vencido</span></div>
                                    </div>
                                    <div class="member-row full-width-cols" style="border-bottom: none;" data-estado="Vencido">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Sofía Ramírez</strong>
                                                <span>ID: SOC-1884</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>sofia@email.com</div>
                                            <span>11-6620-1145</span>
                                        </div>
                                        <div>Musculación</div>
                                        <div class="adeuda-col">2 cuota(s)</div>
                                        <div>$ 50.000</div>
                                        <div><span class="status-badge warning">Vencido</span></div>
                                    </div>
                                </div>
                            </div>

                            <!-- Tarjeta Al Día (4 Socios) -->
                            <div class="status-card success" data-card-estado="Al día">
                                <div class="status-card-header">
                                    <span class="status-badge success">Al día</span>
                                    <span class="socio-count">4 socio(s)</span>
                                </div>
                                <div class="inner-table">
                                    <div class="table-header-row full-width-cols">
                                        <div>SOCIO</div>
                                        <div>CONTACTO</div>
                                        <div>MEMBRESÍA</div>
                                        <div>ADEUDA</div>
                                        <div>MONTO</div>
                                        <div>ESTADO</div>
                                    </div>
                                    <div class="member-row full-width-cols" data-estado="Al día">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Camila Díaz</strong>
                                                <span>ID: SOC-2101</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>camila@email.com</div>
                                            <span>11-8890-4412</span>
                                        </div>
                                        <div>Musculación</div>
                                        <div class="adeuda-col">0 cuota(s)</div>
                                        <div>$ 0</div>
                                        <div><span class="status-badge success">Al día</span></div>
                                    </div>
                                    <div class="member-row full-width-cols" data-estado="Al día">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Federico Ruiz</strong>
                                                <span>ID: SOC-0992</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>fede@email.com</div>
                                            <span>11-5566-2201</span>
                                        </div>
                                        <div>Clases Grupales</div>
                                        <div class="adeuda-col">0 cuota(s)</div>
                                        <div>$ 0</div>
                                        <div><span class="status-badge success">Al día</span></div>
                                    </div>
                                    <div class="member-row full-width-cols" data-estado="Al día">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Tomás Herrera</strong>
                                                <span>ID: SOC-1304</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>tomas@email.com</div>
                                            <span>11-6677-1120</span>
                                        </div>
                                        <div>Tres días semanales</div>
                                        <div class="adeuda-col">0 cuota(s)</div>
                                        <div>$ 0</div>
                                        <div><span class="status-badge success">Al día</span></div>
                                    </div>
                                    <div class="member-row full-width-cols" style="border-bottom: none;" data-estado="Al día">
                                        <div class="member-info">
                                            <span class="material-symbols-outlined toggle-icon">arrow_drop_down</span>
                                            <div class="member-details">
                                                <strong>Lucía Fernández</strong>
                                                <span>ID: SOC-1042</span>
                                            </div>
                                        </div>
                                        <div class="contact-info">
                                            <div>lucia@email.com</div>
                                            <span>11-5555-4444</span>
                                        </div>
                                        <div>Tres días semanales</div>
                                        <div class="adeuda-col">0 cuota(s)</div>
                                        <div>$ 0</div>
                                        <div><span class="status-badge success">Al día</span></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Registro de Pagos -->
                    <div class="data-panel">
                        <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <div class="panel-title">
                                    <span class="material-symbols-outlined">receipt_long</span>
                                    Registro de pagos
                                </div>
                                <div class="panel-subtitle">Balance de cuotas cobradas en el período según su tipo de pago</div>
                            </div>
                            <span class="material-symbols-outlined">expand_less</span>
                        </div>
                        
                        <div class="table-container">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th style="padding-left: 20px;">SOCIO</th>
                                        <th>PERÍODO PAGO</th>
                                        <th>COMPROBANTE</th>
                                        <th>TIPO DE PAGO</th>
                                    </tr>
                                </thead>
                                <tbody id="pagos-tbody">
                                    <tr data-pago="Transferencia">
                                        <td style="padding-left: 20px;">Lucía Fernández</td>
                                        <td>Julio 2026</td>
                                        <td>REC-004512</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">account_balance</span>
                                                Transferencia Bancaria
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Tarjeta">
                                        <td style="padding-left: 20px;">Camila Díaz</td>
                                        <td>Julio 2026</td>
                                        <td>REC-004513</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">credit_card</span>
                                                Tarjeta de Crédito/Débito
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Billetera">
                                        <td style="padding-left: 20px;">Federico Ruiz</td>
                                        <td>Julio 2026</td>
                                        <td>REC-004514</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">phone_iphone</span>
                                                Billetera Virtual
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Efectivo">
                                        <td style="padding-left: 20px;">Tomás Herrera</td>
                                        <td>Junio 2026</td>
                                        <td>REC-004515</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">payments</span>
                                                Efectivo
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Transferencia">
                                        <td style="padding-left: 20px;">Carlos Rodríguez</td>
                                        <td>Junio 2026</td>
                                        <td>REC-004450</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">account_balance</span>
                                                Transferencia Bancaria
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Tarjeta">
                                        <td style="padding-left: 20px;">Agustina Morales</td>
                                        <td>Mayo 2026</td>
                                        <td>REC-004455</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">credit_card</span>
                                                Tarjeta de Crédito/Débito
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Efectivo">
                                        <td style="padding-left: 20px;">Valentina Torres</td>
                                        <td>Abril 2026</td>
                                        <td>REC-004380</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">payments</span>
                                                Efectivo
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Billetera">
                                        <td style="padding-left: 20px;">Sofía Ramírez</td>
                                        <td>Diciembre 2025</td>
                                        <td>REC-004381</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">phone_iphone</span>
                                                Billetera Virtual
                                            </span>
                                        </td>
                                    </tr>
                                    <tr data-pago="Transferencia">
                                        <td style="padding-left: 20px;">Martín Gómez</td>
                                        <td>Diciembre 2025</td>
                                        <td>REC-004210</td>
                                        <td>
                                            <span class="payment-pill">
                                                <span class="material-symbols-outlined">account_balance</span>
                                                Transferencia Bancaria
                                            </span>
                                        </td>
                                    </tr>
                                </tbody>
                                <tfoot class="table-footer-sticky">
                                    <tr>
                                        <td colspan="4" style="padding-left: 20px; color: var(--text-primary);">Total recaudado (9 pago(s))</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </section>
            </main>
        `;

        initFilters();
    }

    function initFilters() {
        const btnAplicar = document.getElementById('btn-aplicar');
        const btnLimpiar = document.getElementById('btn-limpiar');
        const selectEstado = document.getElementById('filter-estado');
        const selectPago = document.getElementById('filter-pago');

        btnAplicar.addEventListener('click', () => {
            const estadoSeleccionado = selectEstado.value;
            const pagoSeleccionado = selectPago.value;

            document.querySelectorAll('.status-card').forEach(card => {
                if (estadoSeleccionado === 'Todos' || card.getAttribute('data-card-estado') === estadoSeleccionado) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });

            document.querySelectorAll('#pagos-tbody tr').forEach(row => {
                if (pagoSeleccionado === 'Todos' || row.getAttribute('data-pago') === pagoSeleccionado) {
                    row.style.display = 'table-row';
                } else {
                    row.style.display = 'none';
                }
            });
        });

        btnLimpiar.addEventListener('click', () => {
            selectEstado.value = 'Todos';
            selectPago.value = 'Todos';
            btnAplicar.click();
        });
    }

    renderDashboard();
});
