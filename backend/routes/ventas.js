
import express from "express";
import conexion from "../config/database.js";

const router = express.Router();

// 1. MOSTRAR VENTAS ACTIVAS O ANULADAS
router.get("/", async (req, res) => {
    try {
        const anuladas = req.query.anuladas === "true";

        const [ventas] = await conexion.query(
            `SELECT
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
            WHERE v.estado = ?
            ORDER BY v.id_venta DESC`,
            [anuladas ? 0 : 1]
        );

        res.json(ventas);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener las ventas"
        });
    }
});

// 2. CONSULTAR UNA VENTA CON SUS DETALLES
router.get("/:id", async (req, res) => {
    try {
        const [ventas] = await conexion.query(
            `SELECT
                v.*,
                c.nombre AS nombre_cliente,
                c.apellido AS apellido_cliente,
                u.nombre_usuario
            FROM ventas v
            INNER JOIN clientes c ON v.id_cliente = c.id_cliente
            INNER JOIN usuarios u ON v.id_usuario = u.id_usuario
            WHERE v.id_venta = ?`,
            [req.params.id]
        );

        if (ventas.length === 0) {
            return res.status(404).json({
                mensaje: "Venta no encontrada"
            });
        }

        const [detalles] = await conexion.query(
            `SELECT
                d.id_detalle,
                d.id_mochila,
                m.nombre AS nombre_mochila,
                d.cantidad,
                d.precio_unitario,
                d.subtotal
            FROM detalle_ventas d
            INNER JOIN mochilas m ON d.id_mochila = m.id_mochila
            WHERE d.id_venta = ?`,
            [req.params.id]
        );

        res.json({
            venta: ventas[0],
            detalles
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al consultar la venta"
        });
    }
});

// 3. REGISTRAR UNA VENTA
router.post("/", async (req, res) => {
    const { id_cliente, id_usuario, items } = req.body;

    if (!id_cliente || !id_usuario || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            mensaje: "Debes indicar el cliente, usuario y al menos una mochila"
        });
    }

    const conexionLocal = await conexion.getConnection();

    try {
        await conexionLocal.beginTransaction();

        // Comprobar que el cliente esté activo
        const [clientes] = await conexionLocal.query(
            "SELECT id_cliente FROM clientes WHERE id_cliente = ? AND estado = 1",
            [id_cliente]
        );

        if (clientes.length === 0) {
            throw new Error("El cliente no existe o está desactivado");
        }

        // Comprobar que el usuario esté activo
        const [usuarios] = await conexionLocal.query(
            "SELECT id_usuario FROM usuarios WHERE id_usuario = ? AND estado = 1",
            [id_usuario]
        );

        if (usuarios.length === 0) {
            throw new Error("El usuario no existe o está desactivado");
        }

        let total = 0;
        const detallesVenta = [];

        // Comprobar mochilas, cantidades y stock
        for (const item of items) {
            const cantidad = Number(item.cantidad);

            if (!item.id_mochila || !Number.isInteger(cantidad) || cantidad <= 0) {
                throw new Error("Cada mochila debe tener un ID válido y una cantidad mayor a cero");
            }

            const [mochilas] = await conexionLocal.query(
                `SELECT id_mochila, nombre, precio, stock
                 FROM mochilas
                 WHERE id_mochila = ? AND activa = 1
                 FOR UPDATE`,
                [item.id_mochila]
            );

            if (mochilas.length === 0) {
                throw new Error(`La mochila con ID ${item.id_mochila} no existe o está inactiva`);
            }

            const mochila = mochilas[0];

            if (Number(mochila.stock) < cantidad) {
                throw new Error(`Stock insuficiente para la mochila ${mochila.nombre}`);
            }

            const precio = Number(mochila.precio);
            const subtotal = precio * cantidad;

            total += subtotal;

            detallesVenta.push({
                id_mochila: mochila.id_mochila,
                cantidad,
                precio_unitario: precio,
                subtotal
            });

            // Descontar el stock
            const [actualizacion] = await conexionLocal.query(
                `UPDATE mochilas
                 SET stock = stock - ?
                 WHERE id_mochila = ? AND stock >= ?`,
                [cantidad, mochila.id_mochila, cantidad]
            );

            if (actualizacion.affectedRows === 0) {
                throw new Error(`No hay stock suficiente para ${mochila.nombre}`);
            }
        }

        // Registrar la venta
        const [resultadoVenta] = await conexionLocal.query(
            `INSERT INTO ventas
             (id_cliente, id_usuario, fecha_venta, total, estado)
             VALUES (?, ?, NOW(), ?, 1)`,
            [id_cliente, id_usuario, total]
        );

        const idVenta = resultadoVenta.insertId;

        // Registrar los detalles de la venta
        for (const detalle of detallesVenta) {
            await conexionLocal.query(
                `INSERT INTO detalle_ventas
                 (id_venta, id_mochila, cantidad, precio_unitario, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    idVenta,
                    detalle.id_mochila,
                    detalle.cantidad,
                    detalle.precio_unitario,
                    detalle.subtotal
                ]
            );
        }

        await conexionLocal.commit();

        res.status(201).json({
            mensaje: "Venta registrada correctamente",
            id_venta: idVenta,
            total
        });

    } catch (error) {
        await conexionLocal.rollback();
        console.error(error);

        res.status(400).json({
            mensaje: error.message || "Error al registrar la venta"
        });
    } finally {
        conexionLocal.release();
    }
});

// 4. ANULAR UNA VENTA Y DEVOLVER EL STOCK
router.patch("/:id/anular", async (req, res) => {
    const conexionLocal = await conexion.getConnection();

    try {
        await conexionLocal.beginTransaction();

        const [ventas] = await conexionLocal.query(
            "SELECT id_venta, estado FROM ventas WHERE id_venta = ? FOR UPDATE",
            [req.params.id]
        );

        if (ventas.length === 0) {
            throw new Error("Venta no encontrada");
        }

        if (Number(ventas[0].estado) === 0) {
            throw new Error("Esta venta ya está anulada");
        }

        const [detalles] = await conexionLocal.query(
            "SELECT id_mochila, cantidad FROM detalle_ventas WHERE id_venta = ?",
            [req.params.id]
        );

        // Devolver las cantidades al inventario
        for (const detalle of detalles) {
            await conexionLocal.query(
                "UPDATE mochilas SET stock = stock + ? WHERE id_mochila = ?",
                [detalle.cantidad, detalle.id_mochila]
            );
        }

        await conexionLocal.query(
            "UPDATE ventas SET estado = 0 WHERE id_venta = ?",
            [req.params.id]
        );

        await conexionLocal.commit();

        res.json({
            mensaje: "Venta anulada correctamente y stock devuelto"
        });

    } catch (error) {
        await conexionLocal.rollback();
        console.error(error);

        res.status(400).json({
            mensaje: error.message || "Error al anular la venta"
        });
    } finally {
        conexionLocal.release();
    }
});

export default router;
