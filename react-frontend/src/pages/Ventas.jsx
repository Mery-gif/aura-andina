
import { useEffect, useState } from "react";

import {
    obtenerVentas,
    registrarVenta,
    obtenerVentaPorId,
    anularVenta
} from "../services/ventasService";

import { obtenerClientes } from "../services/clientesService";
import { obtenerMochilas } from "../services/mochilasService";

function Ventas({ usuarioActual }) {
    const [ventas, setVentas] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [mochilas, setMochilas] = useState([]);

    const [mostrarAnuladas, setMostrarAnuladas] = useState(false);
    const [cargando, setCargando] = useState(true);

    const [idCliente, setIdCliente] = useState("");
    const [idMochila, setIdMochila] = useState("");
    const [cantidad, setCantidad] = useState(1);
    const [carrito, setCarrito] = useState([]);

    const [detalleSeleccionado, setDetalleSeleccionado] = useState(null);

    // Usuario temporal hasta implementar el inicio de sesión
    const idUsuarioActual = usuarioActual.id_usuario;

    const cargarDatos = async () => {
        try {
            const [datosVentas, datosClientes, datosMochilas] =
                await Promise.all([
                    obtenerVentas(mostrarAnuladas),
                    obtenerClientes(false),
                    obtenerMochilas(false)
                ]);

            setVentas(datosVentas);
            setClientes(datosClientes);
            setMochilas(datosMochilas);
        } catch (error) {
            alert(error.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, [mostrarAnuladas]);

    const agregarAlCarrito = () => {
        if (!idMochila) {
            alert("Selecciona una mochila.");
            return;
        }

        const mochila = mochilas.find(
            (m) => String(m.id_mochila || m.id) === String(idMochila)
        );

        if (!mochila) {
            alert("No se encontró la mochila seleccionada.");
            return;
        }

        const cantidadNumerica = Number(cantidad);

        if (!Number.isInteger(cantidadNumerica) || cantidadNumerica <= 0) {
            alert("La cantidad debe ser un número entero mayor a cero.");
            return;
        }

        const idReal = Number(mochila.id_mochila || mochila.id);
        const cantidadExistente = carrito.find(
            (item) => item.id_mochila === idReal
        )?.cantidad || 0;

        if (cantidadExistente + cantidadNumerica > Number(mochila.stock)) {
            alert(`Stock disponible: ${mochila.stock}`);
            return;
        }

        const existente = carrito.find(
            (item) => item.id_mochila === idReal
        );

        if (existente) {
            setCarrito(carrito.map((item) =>
                item.id_mochila === idReal
                    ? { ...item, cantidad: item.cantidad + cantidadNumerica }
                    : item
            ));
        } else {
            setCarrito([
                ...carrito,
                {
                    id_mochila: idReal,
                    nombre: mochila.nombre,
                    precio: Number(mochila.precio),
                    cantidad: cantidadNumerica
                }
            ]);
        }

        setIdMochila("");
        setCantidad(1);
    };

    const quitarDelCarrito = (id) => {
        setCarrito(carrito.filter(
            (item) => item.id_mochila !== id
        ));
    };

    const totalVenta = carrito.reduce(
        (total, item) => total + item.precio * item.cantidad,
        0
    );

    const guardarVenta = async (evento) => {
        evento.preventDefault();

        if (!idCliente) {
            alert("Selecciona un cliente.");
            return;
        }

        if (carrito.length === 0) {
            alert("Agrega al menos una mochila a la venta.");
            return;
        }

        try {
            const datosVenta = {
                id_cliente: Number(idCliente),
                id_usuario: idUsuarioActual,
                items: carrito.map((item) => ({
                    id_mochila: item.id_mochila,
                    cantidad: item.cantidad
                }))
            };

            const resultado = await registrarVenta(datosVenta);

            alert(
                `Venta registrada correctamente.\nNúmero de venta: ${resultado.id_venta}\nTotal: Bs ${Number(resultado.total).toFixed(2)}`
            );

            setIdCliente("");
            setCarrito([]);
            await cargarDatos();

        } catch (error) {
            alert(error.message);
        }
    };

    const verDetalle = async (id) => {
        try {
            const datos = await obtenerVentaPorId(id);
            setDetalleSeleccionado(datos);
        } catch (error) {
            alert(error.message);
        }
    };

    const anularVentaSeleccionada = async (venta) => {
        const confirmar = window.confirm(
            `¿Deseas anular la venta número ${venta.id_venta}? El stock será devuelto.`
        );

        if (!confirmar) return;

        try {
            await anularVenta(venta.id_venta);
            alert("Venta anulada correctamente.");
            await cargarDatos();
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <section className="content-section">

            <div className="page-intro">
                <div>
                    <h2>Administración de ventas</h2>
                    <p>Registra y controla las ventas de Aura Andina.</p>
                </div>
            </div>

            {!mostrarAnuladas && (
                <div className="panel">
                    <h3>Registrar nueva venta</h3>

                    <form onSubmit={guardarVenta}>

                        <label>Cliente</label>
                        <select
                            value={idCliente}
                            onChange={(e) => setIdCliente(e.target.value)}
                            required
                        >
                            <option value="">Selecciona un cliente</option>

                            {clientes.map((cliente) => (
                                <option
                                    key={cliente.id_cliente}
                                    value={cliente.id_cliente}
                                >
                                    {cliente.nombre} {cliente.apellido}
                                </option>
                            ))}
                        </select>

                        <p>
                            <strong>Usuario responsable:</strong> ID {idUsuarioActual}
                        </p>

                        <div className="sales-product-form">
                            <div>
                                <label>Mochila</label>
                                <select
                                    value={idMochila}
                                    onChange={(e) => setIdMochila(e.target.value)}
                                >
                                    <option value="">Selecciona una mochila</option>

                                    {mochilas.map((mochila) => (
                                        <option
                                            key={mochila.id_mochila || mochila.id}
                                            value={mochila.id_mochila || mochila.id}
                                        >
                                            {mochila.nombre} - Bs {Number(mochila.precio).toFixed(2)} - Stock: {mochila.stock}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label>Cantidad</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={cantidad}
                                    onChange={(e) => setCantidad(e.target.value)}
                                />
                            </div>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={agregarAlCarrito}
                            >
                                + Agregar mochila
                            </button>
                        </div>

                        <h3>Productos de la venta</h3>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Mochila</th>
                                        <th>Precio</th>
                                        <th>Cantidad</th>
                                        <th>Subtotal</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {carrito.map((item) => (
                                        <tr key={item.id_mochila}>
                                            <td>{item.nombre}</td>
                                            <td>Bs {item.precio.toFixed(2)}</td>
                                            <td>{item.cantidad}</td>
                                            <td>
                                                Bs {(item.precio * item.cantidad).toFixed(2)}
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="delete-button"
                                                    onClick={() => quitarDelCarrito(item.id_mochila)}
                                                >
                                                    Quitar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}

                                    {carrito.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="empty-table">
                                                Todavía no agregaste mochilas.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="sales-total">
                            <h3>
                                Total: Bs {totalVenta.toFixed(2)}
                            </h3>
                        </div>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={carrito.length === 0}
                        >
                            Registrar venta
                        </button>

                    </form>
                </div>
            )}

            <div className="panel books-panel">

                <div className="books-toolbar">
                    <h3>
                        {mostrarAnuladas ? "Ventas anuladas" : "Ventas registradas"}
                    </h3>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setMostrarAnuladas(!mostrarAnuladas)}
                    >
                        {mostrarAnuladas ? "Ver ventas activas" : "Ver ventas anuladas"}
                    </button>
                </div>

                {cargando ? (
                    <p>Cargando ventas...</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Número</th>
                                    <th>Fecha</th>
                                    <th>Cliente</th>
                                    <th>Usuario</th>
                                    <th>Total</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {ventas.map((venta) => (
                                    <tr key={venta.id_venta}>
                                        <td>{venta.id_venta}</td>
                                        <td>
                                            {new Date(venta.fecha_venta).toLocaleString()}
                                        </td>
                                        <td>
                                            {venta.nombre_cliente} {venta.apellido_cliente}
                                        </td>
                                        <td>{venta.nombre_usuario}</td>
                                        <td>Bs {Number(venta.total).toFixed(2)}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    type="button"
                                                    className="edit-button"
                                                    onClick={() => verDetalle(venta.id_venta)}
                                                >
                                                    Ver detalle
                                                </button>

                                                {!mostrarAnuladas && (
                                                    <button
                                                        type="button"
                                                        className="delete-button"
                                                        onClick={() => anularVentaSeleccionada(venta)}
                                                    >
                                                        Anular
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {ventas.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="empty-table">
                                            No hay ventas registradas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {detalleSeleccionado && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    Detalle de venta #{detalleSeleccionado.venta.id_venta}
                                </h2>
                                <p>
                                    Cliente: {detalleSeleccionado.venta.nombre_cliente}{" "}
                                    {detalleSeleccionado.venta.apellido_cliente}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="close-button"
                                onClick={() => setDetalleSeleccionado(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Mochila</th>
                                        <th>Cantidad</th>
                                        <th>Precio</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {detalleSeleccionado.detalles.map((detalle) => (
                                        <tr key={detalle.id_detalle}>
                                            <td>{detalle.nombre_mochila}</td>
                                            <td>{detalle.cantidad}</td>
                                            <td>
                                                Bs {Number(detalle.precio_unitario).toFixed(2)}
                                            </td>
                                            <td>
                                                Bs {Number(detalle.subtotal).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <h3>
                            Total: Bs {Number(detalleSeleccionado.venta.total).toFixed(2)}
                        </h3>
                    </div>
                </div>
            )}

        </section>
    );
}

export default Ventas;
