
import { API_URL } from "./api";

const RUTA = `${API_URL}/api/reportes`;

export async function obtenerResumen() {
    const respuesta = await fetch(`${RUTA}/resumen`);

    if (!respuesta.ok) {
        throw new Error("Error al obtener el resumen");
    }

    return await respuesta.json();
}

export async function obtenerVentasPorMes() {
    const respuesta = await fetch(`${RUTA}/por-mes`);

    if (!respuesta.ok) {
        throw new Error("Error al obtener ventas por mes");
    }

    return await respuesta.json();
}

export async function obtenerProductosVendidos() {
    const respuesta = await fetch(`${RUTA}/productos`);

    if (!respuesta.ok) {
        throw new Error("Error al obtener productos");
    }

    return await respuesta.json();
}

export async function obtenerHistorialVentas() {
    const respuesta = await fetch(`${RUTA}/historial`);

    if (!respuesta.ok) {
        throw new Error("Error al obtener el historial");
    }

    return await respuesta.json();
}
