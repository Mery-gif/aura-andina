
const API_URL = "http://localhost:3001/api/ventas";

// Obtener ventas activas o anuladas
export async function obtenerVentas(anuladas = false) {
    const respuesta = await fetch(
        `${API_URL}${anuladas ? "?anuladas=true" : ""}`
    );

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener las ventas");
    }

    return await respuesta.json();
}

// Registrar una venta
export async function registrarVenta(venta) {
    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(venta)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al registrar la venta");
    }

    return datos;
}

// Consultar el detalle de una venta
export async function obtenerVentaPorId(id) {
    const respuesta = await fetch(`${API_URL}/${id}`);

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo consultar la venta");
    }

    return datos;
}

// Anular una venta
export async function anularVenta(id) {
    const respuesta = await fetch(`${API_URL}/${id}/anular`, {
        method: "PATCH"
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Error al anular la venta");
    }

    return datos;
}
