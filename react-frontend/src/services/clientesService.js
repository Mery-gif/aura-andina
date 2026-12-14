
const API_URL = "http://localhost:3001/api/clientes";

// Obtener clientes activos o inactivos
export async function obtenerClientes(inactivos = false) {
    const respuesta = await fetch(
        `${API_URL}${inactivos ? "?inactivas=true" : ""}`
    );

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los clientes");
    }

    return await respuesta.json();
}

// Registrar cliente
export async function registrarCliente(cliente) {
    const respuesta = await fetch(API_URL, {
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
    const respuesta = await fetch(`${API_URL}/${id}`, {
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
    const respuesta = await fetch(`${API_URL}/${id}`, {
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
    const respuesta = await fetch(`${API_URL}/${id}/restaurar`, {
        method: "PATCH"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al restaurar el cliente");
    }

    return datos;
}
