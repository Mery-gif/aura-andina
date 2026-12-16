import { API_URL } from "./api";

const RUTA = API_URL + "/api/usuarios";

export const iniciarSesion = async (datos) => {
    const respuesta = await fetch(RUTA + "/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "Error al iniciar sesión");
    }

    return resultado;
};

export const registrarUsuario = async (datos) => {
    const respuesta = await fetch(RUTA + "/registrar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "Error al registrar usuario");
    }

    return resultado;
};

export const obtenerUsuarios = async (inactivas = false) => {
    const respuesta = await fetch(
        RUTA + (inactivas ? "?inactivas=true" : "")
    );

    if (!respuesta.ok) {
        throw new Error("Error al obtener usuarios");
    }

    return await respuesta.json();
};

export const desactivarUsuario = async (id) => {
    const respuesta = await fetch(RUTA + "/" + id + "/desactivar", {
        method: "PATCH"
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "Error al desactivar usuario");
    }

    return resultado;
};

export const restaurarUsuario = async (id) => {
    const respuesta = await fetch(RUTA + "/" + id + "/restaurar", {
        method: "PATCH"
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje || "Error al restaurar usuario");
    }

    return resultado;
};

export const cerrarSesionAPI = async (token, idUsuario) => {
    if (!token && !idUsuario) return;

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = "Bearer " + token;
    }

    await fetch(RUTA + "/logout", {
        method: "POST",
        headers,
        body: JSON.stringify({ id_usuario: idUsuario })
    });
};