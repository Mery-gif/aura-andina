
const API_URL = "http://localhost:3001/api/reportes";

export async function obtenerResumen() {
    const respuesta = await fetch(`${API_URL}/resumen`);
    if (!respuesta.ok) throw new Error("Error al obtener el resumen");
    return await respuesta.json();
}

export async function obtenerVentasPorMes() {
    const respuesta = await fetch(`${API_URL}/por-mes`);
    if (!respuesta.ok) throw new Error("Error al obtener ventas por mes");
    return await respuesta.json();
}

export async function obtenerProductosVendidos() {
    const respuesta = await fetch(`${API_URL}/productos`);
    if (!respuesta.ok) throw new Error("Error al obtener productos");
    return await respuesta.json();
}

export async function obtenerHistorialVentas() {
    const respuesta = await fetch(`${API_URL}/historial`);
    if (!respuesta.ok) throw new Error("Error al obtener el historial");
    return await respuesta.json();
}
