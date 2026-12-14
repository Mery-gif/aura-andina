
const API_URL = "http://localhost:3001/api/usuarios";

export const iniciarSesion = async (datos) => {
    const respuesta = await fetch(`${API_URL}/login`, {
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
    const respuesta = await fetch(`${API_URL}/registrar`, {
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
        `${API_URL}${inactivas ? "?inactivas=true" : ""}`
    );

    if (!respuesta.ok) {
        throw new Error("Error al obtener usuarios");
    }

    return await respuesta.json();
};

export const desactivarUsuario = async (id) => {
    const respuesta = await fetch(`${API_URL}/${id}/desactivar`, {
        method: "PATCH"
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje);
    }

    return resultado;
};

export const restaurarUsuario = async (id) => {
    const respuesta = await fetch(`${API_URL}/${id}/restaurar`, {
        method: "PATCH"
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje);
    }

    return resultado;
};
