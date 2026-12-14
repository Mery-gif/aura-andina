
import express from "express";
import conexion from "../config/database.js";

const router = express.Router();

// 1. RESUMEN GENERAL DE VENTAS
router.get("/resumen", async (req, res) => {
    try {
        const [resultado] = await conexion.query(`
            SELECT
                COUNT(CASE WHEN estado = 1 THEN 1 END) AS ventas_realizadas,
                COUNT(CASE WHEN estado = 0 THEN 1 END) AS ventas_anuladas,

                COALESCE(SUM(
                    CASE WHEN estado = 1 THEN total ELSE 0 END
                ), 0) AS ingresos_realizados,

                COALESCE(SUM(
                    CASE WHEN estado = 0 THEN total ELSE 0 END
                ), 0) AS valor_ventas_anuladas

            FROM ventas
        `);

        res.json(resultado[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al generar el resumen de ventas"
        });
    }
});

// 2. REPORTE DE VENTAS POR MES
router.get("/por-mes", async (req, res) => {
    try {
        const [resultado] = await conexion.query(`
            SELECT
                YEAR(fecha_venta) AS anio,
                MONTH(fecha_venta) AS mes,

                COUNT(CASE WHEN estado = 1 THEN 1 END)
                    AS ventas_realizadas,

                COUNT(CASE WHEN estado = 0 THEN 1 END)
                    AS ventas_anuladas,

                COALESCE(SUM(
                    CASE WHEN estado = 1 THEN total ELSE 0 END
                ), 0) AS ingresos_realizados,

                COALESCE(SUM(
                    CASE WHEN estado = 0 THEN total ELSE 0 END
                ), 0) AS valor_ventas_anuladas

            FROM ventas
            GROUP BY YEAR(fecha_venta), MONTH(fecha_venta)
            ORDER BY anio DESC, mes DESC
        `);

        res.json(resultado);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al generar el reporte mensual"
        });
    }
});

// 3. REPORTE DE MOCHILAS MÁS VENDIDAS
router.get("/productos", async (req, res) => {
    try {
        const [resultado] = await conexion.query(`
            SELECT
                m.id_mochila,
                m.nombre AS nombre_mochila,

                COALESCE(SUM(
                    CASE WHEN v.estado = 1 THEN d.cantidad ELSE 0 END
                ), 0) AS unidades_vendidas,

                COALESCE(SUM(
                    CASE WHEN v.estado = 0 THEN d.cantidad ELSE 0 END
                ), 0) AS unidades_anuladas,

                COALESCE(SUM(
                    CASE WHEN v.estado = 1 THEN d.subtotal ELSE 0 END
                ), 0) AS ingresos_generados

            FROM detalle_ventas d
            INNER JOIN ventas v ON d.id_venta = v.id_venta
            INNER JOIN mochilas m ON d.id_mochila = m.id_mochila

            GROUP BY m.id_mochila, m.nombre
            ORDER BY unidades_vendidas DESC
        `);

        res.json(resultado);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al generar el reporte de productos"
        });
    }
});

// 4. HISTORIAL COMPLETO DE VENTAS
router.get("/historial", async (req, res) => {
    try {
        const [resultado] = await conexion.query(`
            SELECT
                v.id_venta,
                v.fecha_venta,
                v.total,
                v.estado,
                c.nombre AS nombre_cliente,
                c.apellido AS apellido_cliente,
                u.nombre_usuario

            FROM ventas v
            INNER JOIN clientes c ON v.id_cliente = c.id_cliente
            INNER JOIN usuarios u ON v.id_usuario = u.id_usuario

            ORDER BY v.fecha_venta DESC
        `);

        res.json(resultado);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener el historial de ventas"
        });
    }
});

export default router;
