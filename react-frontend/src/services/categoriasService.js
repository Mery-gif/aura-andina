
import { API_URL } from "./api";

const RUTA = `${API_URL}/api/categorias`;

// Obtener categorías activas o inactivas
export async function obtenerCategorias(inactivas = false) {
    const respuesta = await fetch(
        `${RUTA}${inactivas ? "?inactivas=true" : ""}`
    );

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener las categorías");
    }

    return await respuesta.json();
}

// Registrar una categoría
export async function registrarCategoria(categoria) {
    const respuesta = await fetch(RUTA, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(categoria)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al registrar la categoría");
    }

    return datos;
}

// Actualizar una categoría
export async function actualizarCategoria(id, categoria) {
    const respuesta = await fetch(`${RUTA}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(categoria)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al actualizar la categoría");
    }

    return datos;
}

// Desactivar una categoría
export async function eliminarCategoria(id) {
    const respuesta = await fetch(`${RUTA}/${id}`, {
        method: "DELETE"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al desactivar la categoría");
    }

    return datos;
}

// Restaurar una categoría
export async function restaurarCategoria(id) {
    const respuesta = await fetch(`${RUTA}/${id}/restaurar`, {
        method: "PATCH"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al restaurar la categoría");
    }

    return datos;
}
