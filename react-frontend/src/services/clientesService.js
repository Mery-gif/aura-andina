
import { API_URL } from "./api";

const RUTA = `${API_URL}/api/clientes`;

// Obtener clientes activos o inactivos
export async function obtenerClientes(inactivos = false) {
    const respuesta = await fetch(
        `${RUTA}${inactivos ? "?inactivas=true" : ""}`
    );

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los clientes");
    }

    return await respuesta.json();
}

// Registrar cliente
export async function registrarCliente(cliente) {
    const respuesta = await fetch(RUTA, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cliente)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al registrar el cliente");
    }

    return datos;
}

// Actualizar cliente
export async function actualizarCliente(id, cliente) {
    const respuesta = await fetch(`${RUTA}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cliente)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al actualizar el cliente");
    }

    return datos;
}

// Desactivar cliente
export async function eliminarCliente(id) {
    const respuesta = await fetch(`${RUTA}/${id}`, {
        method: "DELETE"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al desactivar el cliente");
    }

    return datos;
}

// Restaurar cliente
export async function restaurarCliente(id) {
    const respuesta = await fetch(`${RUTA}/${id}/restaurar`, {
        method: "PATCH"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al restaurar el cliente");
    }

    return datos;
}
