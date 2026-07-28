/* =====================================================================================
   DATOS COMPARTIDOS - Capa de persistencia con localStorage
   Usado por: index.html (Panel de Cobranzas), socios.html, pagos.html
======================================================================================== */

const MEMBRESIAS_GLOBALES = [
  { id: 1, nombre: "Tres días semanales", precio: 15000 },
  { id: 2, nombre: "Cinco días semanales", precio: 22000 },
  { id: 3, nombre: "Semana completa", precio: 35000 },
];

const SOCIOS_INICIALES = [
  { id:"S-001", nombre:"Lucía", apellido:"Fernández", identificador:"DNI 34.221.980", telefono:"+54 11 5541-2201", email:"lucia.fernandez@mail.com", estado:"Activo", membresia:"Tres días semanales",
    cuotas:[
      { id:"C-001", periodo:{mes:6,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-06-10", estado:"Pagada" },
      { id:"C-002", periodo:{mes:7,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-07-10", estado:"Pagada" },
    ]},
  { id:"S-002", nombre:"Martín", apellido:"Gómez", identificador:"DNI 30.112.443", telefono:"+54 11 4432-8890", email:"martin.gomez@mail.com", estado:"Deudor", membresia:"Tres días semanales",
    cuotas:[
      { id:"C-010", periodo:{mes:4,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-04-10", estado:"Vencida" },
      { id:"C-011", periodo:{mes:5,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-05-10", estado:"Vencida" },
      { id:"C-012", periodo:{mes:6,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-06-10", estado:"Vencida" },
    ]},
  { id:"S-003", nombre:"Sofía", apellido:"Ramírez", identificador:"DNI 38.900.115", telefono:"+54 11 6620-1145", email:"sofia.ramirez@mail.com", estado:"Deudor", membresia:"Cinco días semanales",
    cuotas:[
      { id:"C-020", periodo:{mes:6,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-06-10", estado:"Vencida" },
      { id:"C-021", periodo:{mes:7,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-07-10", estado:"Pendiente" },
    ]},
  { id:"S-004", nombre:"Diego", apellido:"López", identificador:"DNI 27.554.321", telefono:"+54 11 3390-7788", email:"diego.lopez@mail.com", estado:"Activo", membresia:"Cinco días semanales",
    cuotas:[
      { id:"C-030", periodo:{mes:5,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-05-10", estado:"Pagada" },
      { id:"C-031", periodo:{mes:6,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-06-10", estado:"Pagada" },
      { id:"C-032", periodo:{mes:7,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-07-10", estado:"Pagada" },
    ]},
  { id:"S-005", nombre:"Valentina", apellido:"Torres", identificador:"DNI 40.223.007", telefono:"+54 11 2255-6690", email:"valentina.torres@mail.com", estado:"Deudor", membresia:"Tres días semanales",
    cuotas:[
      { id:"C-040", periodo:{mes:2,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-02-10", estado:"Vencida" },
      { id:"C-041", periodo:{mes:3,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-03-10", estado:"Vencida" },
      { id:"C-042", periodo:{mes:4,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-04-10", estado:"Vencida" },
      { id:"C-043", periodo:{mes:5,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-05-10", estado:"Vencida" },
    ]},
  { id:"S-006", nombre:"Camila", apellido:"Díaz", identificador:"DNI 41.332.110", telefono:"+54 11 5567-3322", email:"camila.diaz@mail.com", estado:"Activo", membresia:"Semana completa",
    cuotas:[
      { id:"C-050", periodo:{mes:6,anio:2025}, montoOriginal:35000, fechaVencimiento:"2025-06-10", estado:"Pagada" },
      { id:"C-051", periodo:{mes:7,anio:2025}, montoOriginal:35000, fechaVencimiento:"2025-07-10", estado:"Pagada" },
    ]},
  { id:"S-007", nombre:"Federico", apellido:"Ruiz", identificador:"DNI 37.889.221", telefono:"+54 11 6678-4411", email:"federico.ruiz@mail.com", estado:"Activo", membresia:"Cinco días semanales",
    cuotas:[
      { id:"C-060", periodo:{mes:7,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-07-10", estado:"Pagada" },
    ]},
  { id:"S-008", nombre:"Agustina", apellido:"Morales", identificador:"DNI 39.554.880", telefono:"+54 11 2233-7788", email:"agustina.morales@mail.com", estado:"Deudor", membresia:"Tres días semanales",
    cuotas:[
      { id:"C-070", periodo:{mes:3,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-03-10", estado:"Vencida" },
      { id:"C-071", periodo:{mes:4,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-04-10", estado:"Vencida" },
      { id:"C-072", periodo:{mes:5,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-05-10", estado:"Vencida" },
    ]},
  { id:"S-009", nombre:"Tomás", apellido:"Herrera", identificador:"DNI 36.771.009", telefono:"+54 11 4455-9900", email:"tomas.herrera@mail.com", estado:"Deudor", membresia:"Cinco días semanales",
    cuotas:[
      { id:"C-080", periodo:{mes:5,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-05-10", estado:"Vencida" },
      { id:"C-081", periodo:{mes:6,anio:2025}, montoOriginal:22000, fechaVencimiento:"2025-06-10", estado:"Vencida" },
    ]},
  { id:"S-010", nombre:"Isabel", apellido:"Vega", identificador:"DNI 42.110.556", telefono:"+54 11 3344-2211", email:"isabel.vega@mail.com", estado:"Activo", membresia:"Tres días semanales",
    cuotas:[
      { id:"C-090", periodo:{mes:7,anio:2025}, montoOriginal:15000, fechaVencimiento:"2025-07-10", estado:"Pagada" },
    ]},
];

const PAGOS_INICIALES = [
  { id:"P-001", socioId:"S-001", socioNombre:"Lucía Fernández", fecha:"2025-07-08", periodo:{mes:7,anio:2025}, monto:15000, comprobante:"REC-004512", metodo:"Transferencia Bancaria" },
  { id:"P-002", socioId:"S-004", socioNombre:"Diego López", fecha:"2025-07-05", periodo:{mes:7,anio:2025}, monto:22000, comprobante:"REC-004498", metodo:"Tarjeta de Crédito/Débito" },
  { id:"P-003", socioId:"S-006", socioNombre:"Camila Díaz", fecha:"2025-07-03", periodo:{mes:7,anio:2025}, monto:35000, comprobante:"REC-004490", metodo:"Efectivo" },
  { id:"P-004", socioId:"S-007", socioNombre:"Federico Ruiz", fecha:"2025-07-02", periodo:{mes:7,anio:2025}, monto:22000, comprobante:"REC-004485", metodo:"Billetera Virtual" },
  { id:"P-005", socioId:"S-001", socioNombre:"Lucía Fernández", fecha:"2025-06-09", periodo:{mes:6,anio:2025}, monto:15000, comprobante:"REC-004301", metodo:"Transferencia Bancaria" },
  { id:"P-006", socioId:"S-004", socioNombre:"Diego López", fecha:"2025-06-06", periodo:{mes:6,anio:2025}, monto:22000, comprobante:"REC-004288", metodo:"Tarjeta de Crédito/Débito" },
  { id:"P-007", socioId:"S-006", socioNombre:"Camila Díaz", fecha:"2025-06-04", periodo:{mes:6,anio:2025}, monto:35000, comprobante:"REC-004280", metodo:"Efectivo" },
  { id:"P-008", socioId:"S-004", socioNombre:"Diego López", fecha:"2025-05-07", periodo:{mes:5,anio:2025}, monto:22000, comprobante:"REC-004102", metodo:"Billetera Virtual" },
  { id:"P-009", socioId:"S-010", socioNombre:"Isabel Vega", fecha:"2025-05-05", periodo:{mes:5,anio:2025}, monto:15000, comprobante:"REC-004098", metodo:"Efectivo" },
  { id:"P-010", socioId:"S-006", socioNombre:"Camila Díaz", fecha:"2025-04-08", periodo:{mes:4,anio:2025}, monto:35000, comprobante:"REC-003950", metodo:"Transferencia Bancaria" },
  { id:"P-011", socioId:"S-004", socioNombre:"Diego López", fecha:"2025-04-06", periodo:{mes:4,anio:2025}, monto:22000, comprobante:"REC-003945", metodo:"Tarjeta de Crédito/Débito" },
  { id:"P-012", socioId:"S-001", socioNombre:"Lucía Fernández", fecha:"2025-03-10", periodo:{mes:3,anio:2025}, monto:15000, comprobante:"REC-003800", metodo:"Efectivo" },
];

/* =====================================================================================
   FUNCIONES DE PERSISTENCIA
======================================================================================== */

function cargarSocios() {
  const raw = localStorage.getItem("gym_socios");
  if (raw) {
    try { return JSON.parse(raw); } catch(e) { /* fallback */ }
  }
  localStorage.setItem("gym_socios", JSON.stringify(SOCIOS_INICIALES));
  return JSON.parse(JSON.stringify(SOCIOS_INICIALES));
}

function guardarSocios(socios) {
  localStorage.setItem("gym_socios", JSON.stringify(socios));
}

function cargarPagos() {
  const raw = localStorage.getItem("gym_pagos");
  if (raw) {
    try { return JSON.parse(raw); } catch(e) { /* fallback */ }
  }
  localStorage.setItem("gym_pagos", JSON.stringify(PAGOS_INICIALES));
  return JSON.parse(JSON.stringify(PAGOS_INICIALES));
}

function guardarPagos(pagos) {
  localStorage.setItem("gym_pagos", JSON.stringify(pagos));
}

function cargarMembresias() {
  const raw = localStorage.getItem("gym_membresias");
  if (raw) {
    try { return JSON.parse(raw); } catch(e) { /* fallback */ }
  }
  localStorage.setItem("gym_membresias", JSON.stringify(MEMBRESIAS_GLOBALES));
  return JSON.parse(JSON.stringify(MEMBRESIAS_GLOBALES));
}

function guardarMembresias(membresias) {
  localStorage.setItem("gym_membresias", JSON.stringify(membresias));
}

function precioMembresia(nombre) {
  const membresias = cargarMembresias();
  const m = membresias.find(x => x.nombre === nombre);
  return m ? m.precio : 0;
}

function nombresMembresias() {
  return cargarMembresias().filter(m => m.activo !== false).map(m => m.nombre);
}

function generarIdPago(pagos) {
  let maxNum = 0;
  pagos.forEach(p => {
    const num = parseInt(p.id.replace("P-", ""), 10);
    if (num > maxNum) maxNum = num;
  });
  return "P-" + String(maxNum + 1).padStart(3, "0");
}

function generarIdSocio(socios) {
  let maxNum = 0;
  socios.forEach(s => {
    const num = parseInt(s.id.replace("S-", ""), 10);
    if (num > maxNum) maxNum = num;
  });
  return "S-" + String(maxNum + 1).padStart(3, "0");
}
