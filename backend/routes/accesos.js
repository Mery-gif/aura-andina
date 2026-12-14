
import express from "express";
import conexion from "../config/database.js";

const router = express.Router();

// Obtener historial de accesos
router.get("/", async (req, res) => {
    try {
        const [registros] = await conexion.query(
            `SELECT
                r.id_registro,
                r.id_usuario,
                u.nombre_usuario,
                u.correo,
                r.ip,
                r.navegador,
                r.evento,
                r.fecha_hora
            FROM registro_accesos r
            LEFT JOIN usuarios u
                ON r.id_usuario = u.id_usuario
            ORDER BY r.fecha_hora DESC`
        );

        res.json(registros);

    } catch (error) {
        console.error("Error al obtener accesos:", error);

        res.status(500).json({
            mensaje: "Error al consultar el historial de accesos"
        });
    }
});

export default router;
