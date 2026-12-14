
import { useEffect, useState } from "react";

import {
    obtenerClientes,
    registrarCliente,
    actualizarCliente,
    eliminarCliente,
    restaurarCliente
} from "../services/clientesService";

function Clientes() {
    const [clientes, setClientes] = useState([]);
    const [mostrarInactivos, setMostrarInactivos] = useState(false);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [editando, setEditando] = useState(null);
    const [cargando, setCargando] = useState(true);

    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [telefono, setTelefono] = useState("");
    const [correo, setCorreo] = useState("");
    const [direccion, setDireccion] = useState("");

    const cargarClientes = async () => {
        try {
            const datos = await obtenerClientes(mostrarInactivos);
            setClientes(datos);
        } catch (error) {
            alert(error.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarClientes();
    }, [mostrarInactivos]);

    const limpiarFormulario = () => {
        setNombre("");
        setApellido("");
        setTelefono("");
        setCorreo("");
        setDireccion("");
        setEditando(null);
    };

    const nuevoCliente = () => {
        limpiarFormulario();
        setMostrarFormulario(true);
    };

    const editarCliente = (cliente) => {
        setEditando(cliente);
        setNombre(cliente.nombre);
        setApellido(cliente.apellido);
        setTelefono(cliente.telefono || "");
        setCorreo(cliente.correo || "");
        setDireccion(cliente.direccion || "");
        setMostrarFormulario(true);
    };

    const guardarCliente = async (evento) => {
        evento.preventDefault();

        if (!nombre.trim() || !apellido.trim()) {
            alert("El nombre y apellido son obligatorios.");
            return;
        }

        try {
            const datos = {
                nombre: nombre.trim(),
                apellido: apellido.trim(),
                telefono: telefono.trim(),
                correo: correo.trim(),
                direccion: direccion.trim()
            };

            if (editando) {
                await actualizarCliente(editando.id_cliente, datos);
            } else {
                await registrarCliente(datos);
            }

            setMostrarFormulario(false);
            limpiarFormulario();
            await cargarClientes();

            alert("Cliente guardado correctamente.");
        } catch (error) {
            alert(error.message);
        }
    };

    const desactivarCliente = async (cliente) => {
        const confirmar = window.confirm(
            `¿Deseas desactivar a ${cliente.nombre} ${cliente.apellido}?`
        );

        if (!confirmar) return;

        try {
            await eliminarCliente(cliente.id_cliente);
            await cargarClientes();
            alert("Cliente desactivado correctamente.");
        } catch (error) {
            alert(error.message);
        }
    };

    const restaurarClienteSeleccionado = async (cliente) => {
        try {
            await restaurarCliente(cliente.id_cliente);
            await cargarClientes();
            alert("Cliente restaurado correctamente.");
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <section className="content-section">

            <div className="page-intro">
                <div>
                    <h2>Administración de clientes</h2>
                    <p>Registra y administra los clientes de Aura Andina.</p>
                </div>

                {!mostrarInactivos && (
                    <button
                        className="primary-button"
                        onClick={nuevoCliente}
                    >
                        + Nuevo cliente
                    </button>
                )}
            </div>

            <div className="panel books-panel">

                <div className="books-toolbar">
                    <h3>
                        {mostrarInactivos
                            ? "Clientes inactivos"
                            : "Clientes activos"}
                    </h3>

                    <button
                        className="secondary-button"
                        onClick={() => setMostrarInactivos(!mostrarInactivos)}
                    >
                        {mostrarInactivos
                            ? "Ver clientes activos"
                            : "Ver clientes desactivados"}
                    </button>
                </div>

                {cargando ? (
                    <p>Cargando clientes...</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Apellido</th>
                                    <th>Teléfono</th>
                                    <th>Correo</th>
                                    <th>Dirección</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {clientes.map((cliente) => (
                                    <tr key={cliente.id_cliente}>
                                        <td>{cliente.id_cliente}</td>
                                        <td>{cliente.nombre}</td>
                                        <td>{cliente.apellido}</td>
                                        <td>{cliente.telefono || "-"}</td>
                                        <td>{cliente.correo || "-"}</td>
                                        <td>{cliente.direccion || "-"}</td>

                                        <td>
                                            <div className="action-buttons">
                                                {!mostrarInactivos ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="edit-button"
                                                            onClick={() => editarCliente(cliente)}
                                                        >
                                                            Editar
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="delete-button"
                                                            onClick={() => desactivarCliente(cliente)}
                                                        >
                                                            Desactivar
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="edit-button"
                                                        onClick={() => restaurarClienteSeleccionado(cliente)}
                                                    >
                                                        Restaurar
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {clientes.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="empty-table">
                                            No hay clientes registrados.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {mostrarFormulario && (
                <div className="modal-overlay">
                    <div className="modal">

                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editando ? "Editar cliente" : "Nuevo cliente"}
                                </h2>
                                <p>Completa los datos del cliente.</p>
                            </div>

                            <button
                                type="button"
                                className="close-button"
                                onClick={() => {
                                    setMostrarFormulario(false);
                                    limpiarFormulario();
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardarCliente}>
                            <label>Nombre</label>
                            <input
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                maxLength="100"
                                required
                                placeholder="Nombre del cliente"
                            />

                            <label>Apellido</label>
                            <input
                                value={apellido}
                                onChange={(e) => setApellido(e.target.value)}
                                maxLength="100"
                                required
                                placeholder="Apellido del cliente"
                            />

                            <label>Teléfono</label>
                            <input
                                value={telefono}
                                onChange={(e) => setTelefono(e.target.value)}
                                maxLength="20"
                                placeholder="Ej. 71234567"
                            />

                            <label>Correo electrónico</label>
                            <input
                                type="email"
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                                maxLength="100"
                                placeholder="cliente@gmail.com"
                            />

                            <label>Dirección</label>
                            <textarea
                                value={direccion}
                                onChange={(e) => setDireccion(e.target.value)}
                                maxLength="200"
                                rows="3"
                                placeholder="Dirección del cliente"
                            />

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => {
                                        setMostrarFormulario(false);
                                        limpiarFormulario();
                                    }}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                >
                                    Guardar cliente
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

export default Clientes;
