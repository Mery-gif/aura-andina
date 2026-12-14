
const API_URL = "http://localhost:3001/api/mochilas";

// Obtener mochilas
export async function obtenerMochilas(inactivas = false) {
    const respuesta = await fetch(
        `${API_URL}${inactivas ? "?inactivas=true" : ""}`
    );

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener las mochilas");
    }

    return await respuesta.json();
}

// Registrar mochila
export async function registrarMochila(mochila) {
    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(mochila)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al registrar");
    }

    return datos;
}

// Actualizar mochila
export async function actualizarMochila(id, mochila) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(mochila)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al actualizar");
    }

    return datos;
}

// Eliminar lógicamente una mochila
export async function eliminarMochila(id) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al eliminar");
    }

    return datos;
}

// Restaurar mochila
export async function restaurarMochila(id) {
    const respuesta = await fetch(
        `${API_URL}/${id}/restaurar`,
        { method: "PATCH" }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al restaurar");
    }

    return datos;
}
