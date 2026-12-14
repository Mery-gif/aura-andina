
import express from "express";
import conexion from "../config/database.js";

const router = express.Router();

// GET: mostrar todas las mochilas
// GET /api/mochilas
// GET /api/mochilas?inactivas=true
router.get("/", async (req, res) => {
    try {
        const mostrarInactivas = req.query.inactivas === "true";

        const estado = mostrarInactivas ? 0 : 1;

        const [mochilas] = await conexion.query(
            `SELECT m.*, c.nombre AS categoria
             FROM mochilas m
             INNER JOIN categorias c
             ON m.id_categoria = c.id_categoria
             WHERE m.activa = ?
             ORDER BY m.id_mochila DESC`,
            [estado]
        );

        res.json(mochilas);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener las mochilas",
            error: error.message
        });
    }
});

// GET: buscar una mochila por ID
// GET /api/mochilas/1
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexion.query(
            `SELECT m.*, c.nombre AS categoria
             FROM mochilas m
             INNER JOIN categorias c
             ON m.id_categoria = c.id_categoria
             WHERE m.id_mochila = ?`,
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Mochila no encontrada"
            });
        }

        res.json(resultado[0]);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al buscar la mochila",
            error: error.message
        });
    }
});

// POST: registrar una mochila
// POST /api/mochilas
router.post("/", async (req, res) => {
    try {
        const {
            id_categoria,
            nombre,
            precio,
            stock,
            color,
            imagen
        } = req.body;

        if (
            !id_categoria ||
            !nombre ||
            precio === undefined ||
            stock === undefined ||
            Number(precio) <= 0 ||
            !Number.isFinite(Number(precio)) ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                mensaje: "Completa los campos correctamente. El precio debe ser mayor a cero y el stock no puede ser negativo."
            });
        }

        const [resultado] = await conexion.query(
            `INSERT INTO mochilas
            (id_categoria, nombre, precio, stock, color, imagen)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                id_categoria,
                nombre.trim(),
                precio,
                stock,
                color || null,
                imagen || null
            ]
        );

        res.status(201).json({
            mensaje: "Mochila registrada correctamente",
            id_mochila: resultado.insertId
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar la mochila",
            error: error.message
        });
    }
});

// PUT: editar una mochila
// PUT /api/mochilas/1
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            id_categoria,
            nombre,
            precio,
            stock,
            color,
            imagen
        } = req.body;

        if (
            !id_categoria ||
            !nombre ||
            precio === undefined ||
            stock === undefined ||
            Number(precio) <= 0 ||
            !Number.isFinite(Number(precio)) ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                mensaje: "Los datos de la mochila no son válidos"
            });
        }

        const [resultado] = await conexion.query(
            `UPDATE mochilas
             SET id_categoria = ?,
                 nombre = ?,
                 precio = ?,
                 stock = ?,
                 color = ?,
                 imagen = ?
             WHERE id_mochila = ?`,
            [
                id_categoria,
                nombre.trim(),
                precio,
                stock,
                color || null,
                imagen || null,
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Mochila no encontrada"
            });
        }

        res.json({
            mensaje: "Mochila actualizada correctamente"
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al actualizar la mochila",
            error: error.message
        });
    }
});

// DELETE: eliminación lógica
// DELETE /api/mochilas/1
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexion.query(
            "UPDATE mochilas SET activa = 0 WHERE id_mochila = ? AND activa = 1",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Mochila no encontrada o ya desactivada"
            });
        }

        res.json({
            mensaje: "Mochila desactivada correctamente"
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al desactivar la mochila",
            error: error.message
        });
    }
});

// PATCH: restaurar una mochila
// PATCH /api/mochilas/1/restaurar
router.patch("/:id/restaurar", async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexion.query(
            "UPDATE mochilas SET activa = 1 WHERE id_mochila = ? AND activa = 0",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Mochila no encontrada o ya está activa"
            });
        }

        res.json({
            mensaje: "Mochila restaurada correctamente"
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al restaurar la mochila",
            error: error.message
        });
    }
});

export default router;
