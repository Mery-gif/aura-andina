
import { useEffect, useState } from "react";

import {
    obtenerResumen,
    obtenerVentasPorMes,
    obtenerProductosVendidos,
    obtenerHistorialVentas
} from "../services/reportesService";

function Reportes() {
    const [resumen, setResumen] = useState(null);
    const [ventasMes, setVentasMes] = useState([]);
    const [productos, setProductos] = useState([]);
    const [historial, setHistorial] = useState([]);
    const [cargando, setCargando] = useState(true);

    const cargarReportes = async () => {
        try {
            const [datosResumen, datosMes, datosProductos, datosHistorial] =
                await Promise.all([
                    obtenerResumen(),
                    obtenerVentasPorMes(),
                    obtenerProductosVendidos(),
                    obtenerHistorialVentas()
                ]);

            setResumen(datosResumen);
            setVentasMes(datosMes);
            setProductos(datosProductos);
            setHistorial(datosHistorial);
        } catch (error) {
            alert(error.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarReportes();
    }, []);

    const imprimirReporte = () => {
        window.print();
    };

    const nombreMes = (numero) => {
        const meses = [
            "Enero", "Febrero", "Marzo", "Abril",
            "Mayo", "Junio", "Julio", "Agosto",
            "Septiembre", "Octubre", "Noviembre", "Diciembre"
        ];

        return meses[Number(numero) - 1] || numero;
    };

    if (cargando) {
        return (
            <section className="content-section">
                <p>Cargando reportes...</p>
            </section>
        );
    }

    return (
        <section className="content-section reportes-page">

            <div className="page-intro no-print">
                <div>
                    <h2>Reportes y estadísticas</h2>
                    <p>Resumen general de las ventas de Aura Andina.</p>
                </div>

                <button
                    className="primary-button"
                    onClick={imprimirReporte}
                >
                    Descargar reporte PDF
                </button>
            </div>

            {resumen && (
                <>
                    <div className="reportes-tarjetas">

                        <div className="panel report-card">
                            <p>Ventas realizadas</p>
                            <h2>{resumen.ventas_realizadas}</h2>
                        </div>

                        <div className="panel report-card">
                            <p>Ventas anuladas</p>
                            <h2>{resumen.ventas_anuladas}</h2>
                        </div>

                        <div className="panel report-card">
                            <p>Ingresos realizados</p>
                            <h2>
                                Bs {Number(resumen.ingresos_realizados).toFixed(2)}
                            </h2>
                        </div>

                        <div className="panel report-card">
                            <p>Valor de ventas anuladas</p>
                            <h2>
                                Bs {Number(resumen.valor_ventas_anuladas).toFixed(2)}
                            </h2>
                        </div>

                    </div>

                    <div className="panel report-panel">
                        <h3>Ventas por mes</h3>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Mes</th>
                                        <th>Año</th>
                                        <th>Realizadas</th>
                                        <th>Anuladas</th>
                                        <th>Ingresos</th>
                                        <th>Valor anulado</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {ventasMes.map((venta, indice) => (
                                        <tr key={`${venta.anio}-${venta.mes}-${indice}`}>
                                            <td>{nombreMes(venta.mes)}</td>
                                            <td>{venta.anio}</td>
                                            <td>{venta.ventas_realizadas}</td>
                                            <td>{venta.ventas_anuladas}</td>
                                            <td>
                                                Bs {Number(venta.ingresos_realizados).toFixed(2)}
                                            </td>
                                            <td>
                                                Bs {Number(venta.valor_ventas_anuladas).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}

                                    {ventasMes.length === 0 && (
                                        <tr>
                                            <td colSpan="6">No hay datos mensuales.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="panel report-panel">
                        <h3>Productos más vendidos</h3>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Mochila</th>
                                        <th>Unidades vendidas</th>
                                        <th>Unidades anuladas</th>
                                        <th>Ingresos generados</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {productos.map((producto) => (
                                        <tr key={producto.id_mochila}>
                                            <td>{producto.nombre_mochila}</td>
                                            <td>{producto.unidades_vendidas}</td>
                                            <td>{producto.unidades_anuladas}</td>
                                            <td>
                                                Bs {Number(producto.ingresos_generados).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}

                                    {productos.length === 0 && (
                                        <tr>
                                            <td colSpan="4">No hay productos vendidos.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="panel report-panel">
                        <h3>Historial completo de ventas</h3>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Número</th>
                                        <th>Fecha</th>
                                        <th>Cliente</th>
                                        <th>Usuario</th>
                                        <th>Total</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {historial.map((venta) => (
                                        <tr key={venta.id_venta}>
                                            <td>{venta.id_venta}</td>
                                            <td>
                                                {new Date(venta.fecha_venta).toLocaleDateString()}
                                            </td>
                                            <td>
                                                {venta.nombre_cliente} {venta.apellido_cliente}
                                            </td>
                                            <td>{venta.nombre_usuario}</td>
                                            <td>
                                                Bs {Number(venta.total).toFixed(2)}
                                            </td>
                                            <td>
                                                <span className={
                                                    Number(venta.estado) === 1
                                                        ? "estado-realizada"
                                                        : "estado-anulada"
                                                }>
                                                    {Number(venta.estado) === 1
                                                        ? "Realizada"
                                                        : "Anulada"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}

                                    {historial.length === 0 && (
                                        <tr>
                                            <td colSpan="6">Todavía no hay ventas registradas.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

        </section>
    );
}

export default Reportes;
