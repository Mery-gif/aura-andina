
import express from "express";
import conexion from "../config/database.js";

const router = express.Router();

// 1. Mostrar categorías activas o inactivas
router.get("/", async (req, res) => {
    try {
        const inactivas = req.query.inactivas === "true";

        const [categorias] = await conexion.query(
            `SELECT * FROM categorias WHERE estado = ? ORDER BY id_categoria DESC`,
            [inactivas ? 0 : 1]
        );

        res.json(categorias);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener las categorías"
        });
    }
});

// 2. Buscar una categoría por ID
router.get("/:id", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "SELECT * FROM categorias WHERE id_categoria = ?",
            [req.params.id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Categoría no encontrada"
            });
        }

        res.json(resultado[0]);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al buscar la categoría"
        });
    }
});

// 3. Registrar una categoría
router.post("/", async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;

        if (!nombre || !nombre.trim()) {
            return res.status(400).json({
                mensaje: "El nombre es obligatorio"
            });
        }

        const [resultado] = await conexion.query(
            "INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)",
            [nombre.trim(), descripcion?.trim() || null]
        );

        res.status(201).json({
            mensaje: "Categoría registrada correctamente",
            id: resultado.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al registrar la categoría"
        });
    }
});

// 4. Editar una categoría
router.put("/:id", async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;

        if (!nombre || !nombre.trim()) {
            return res.status(400).json({
                mensaje: "El nombre es obligatorio"
            });
        }

        const [resultado] = await conexion.query(
            `UPDATE categorias
             SET nombre = ?, descripcion = ?
             WHERE id_categoria = ?`,
            [nombre.trim(), descripcion?.trim() || null, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Categoría no encontrada"
            });
        }

        res.json({
            mensaje: "Categoría actualizada correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al actualizar la categoría"
        });
    }
});

// 5. Desactivar una categoría (eliminación lógica)
router.delete("/:id", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "UPDATE categorias SET estado = 0 WHERE id_categoria = ? AND estado = 1",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Categoría no encontrada o ya está inactiva"
            });
        }

        res.json({
            mensaje: "Categoría desactivada correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al desactivar la categoría"
        });
    }
});

// 6. Restaurar una categoría
router.patch("/:id/restaurar", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "UPDATE categorias SET estado = 1 WHERE id_categoria = ? AND estado = 0",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Categoría no encontrada o ya está activa"
            });
        }

        res.json({
            mensaje: "Categoría restaurada correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al restaurar la categoría"
        });
    }
});

export default router;
