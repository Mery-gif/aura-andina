
import express from "express";
import conexion from "../config/database.js";

const router = express.Router();

// 1. MOSTRAR CLIENTES ACTIVOS O INACTIVOS
router.get("/", async (req, res) => {
    try {
        const inactivos = req.query.inactivas === "true";

        const [clientes] = await conexion.query(
            "SELECT * FROM clientes WHERE estado = ? ORDER BY id_cliente DESC",
            [inactivos ? 0 : 1]
        );

        res.json(clientes);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener los clientes"
        });
    }
});

// 2. BUSCAR UN CLIENTE POR ID
router.get("/:id", async (req, res) => {
    try {
        const [clientes] = await conexion.query(
            "SELECT * FROM clientes WHERE id_cliente = ?",
            [req.params.id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        res.json(clientes[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al buscar el cliente"
        });
    }
});

// 3. REGISTRAR CLIENTE
router.post("/", async (req, res) => {
    try {
        const {
            nombre,
            apellido,
            telefono,
            correo,
            direccion
        } = req.body;

        if (!nombre || !nombre.trim() || !apellido || !apellido.trim()) {
            return res.status(400).json({
                mensaje: "El nombre y apellido son obligatorios"
            });
        }

        const [resultado] = await conexion.query(
            `INSERT INTO clientes
            (nombre, apellido, telefono, correo, direccion)
            VALUES (?, ?, ?, ?, ?)`,
            [
                nombre.trim(),
                apellido.trim(),
                telefono || null,
                correo || null,
                direccion || null
            ]
        );

        res.status(201).json({
            mensaje: "Cliente registrado correctamente",
            id: resultado.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al registrar el cliente"
        });
    }
});

// 4. EDITAR CLIENTE
router.put("/:id", async (req, res) => {
    try {
        const {
            nombre,
            apellido,
            telefono,
            correo,
            direccion
        } = req.body;

        if (!nombre || !nombre.trim() || !apellido || !apellido.trim()) {
            return res.status(400).json({
                mensaje: "El nombre y apellido son obligatorios"
            });
        }

        const [resultado] = await conexion.query(
            `UPDATE clientes
            SET nombre = ?, apellido = ?, telefono = ?,
                correo = ?, direccion = ?
            WHERE id_cliente = ?`,
            [
                nombre.trim(),
                apellido.trim(),
                telefono || null,
                correo || null,
                direccion || null,
                req.params.id
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        res.json({
            mensaje: "Cliente actualizado correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al actualizar el cliente"
        });
    }
});

// 5. DESACTIVAR CLIENTE (ELIMINACIÓN LÓGICA)
router.delete("/:id", async (req, res) => {
    try {
        // Comprobar si el cliente tiene ventas registradas
        const [ventas] = await conexion.query(
            "SELECT COUNT(*) AS total FROM ventas WHERE id_cliente = ?",
            [req.params.id]
        );

        if (ventas[0].total > 0) {
            return res.status(400).json({
                mensaje: "No se puede desactivar este cliente porque tiene ventas registradas"
            });
        }

        const [resultado] = await conexion.query(
            "UPDATE clientes SET estado = 0 WHERE id_cliente = ? AND estado = 1",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado o ya está desactivado"
            });
        }

        res.json({
            mensaje: "Cliente desactivado correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al desactivar el cliente"
        });
    }
});

// 6. RESTAURAR CLIENTE
router.patch("/:id/restaurar", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "UPDATE clientes SET estado = 1 WHERE id_cliente = ? AND estado = 0",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado o ya está activo"
            });
        }

        res.json({
            mensaje: "Cliente restaurado correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al restaurar el cliente"
        });
    }
});

export default router;
