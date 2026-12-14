
import express from "express";
import crypto from "crypto";
import { Resend } from "resend";
import conexion from "../config/database.js";

const router = express.Router();

const resend = new Resend(process.env.RESEND_API_KEY);

// Solicitar recuperación
router.post("/solicitar", async (req, res) => {
    try {
        const { correo } = req.body;

        if (!correo) {
            return res.status(400).json({
                mensaje: "Ingresa tu correo electrónico"
            });
        }

        const [usuarios] = await conexion.query(
            "SELECT id_usuario FROM usuarios WHERE correo = ? AND estado = 1",
            [correo.trim()]
        );

        // Respuesta genérica para no revelar si existe una cuenta
        if (usuarios.length === 0) {
            return res.json({
                mensaje: "Si el correo está registrado, recibirás instrucciones."
            });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        await conexion.query(
            `UPDATE usuarios
             SET token_recuperacion = ?,
                 expiracion_token = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
             WHERE id_usuario = ?`,
            [tokenHash, usuarios[0].id_usuario]
        );

        const enlace = `${process.env.FRONTEND_URL}/?token=${token}`;
        await transporter.sendMail({
    from: '"Aura Andina" <${process.env.EMAIL_USER}>',
    to: correo,
    subject: "Recuperación de contraseña - Aura Andina",
    html: `
        <h2>Aura Andina</h2>
        <p>Has solicitado recuperar tu contraseña.</p>
        <p>Haz clic en el siguiente enlace para cambiarla:</p>
        <a href="${enlace}">Recuperar contraseña</a>
        <p>Este enlace vence en 15 minutos.</p>
    `
});

        const { data, error } = await resend.emails.send({
    from: "Aura Andina <onboarding@resend.dev>",
    to: [correo],
    subject: "Recuperación de contraseña - Aura Andina",
    text: 'Para cambiar tu contraseña, abre este enlace: ${enlace}. El enlace vence en 15 minutos. Si no solicitaste este cambio, ignora este mensaje.'
});

if (error) {
    console.error("Error de Resend:", error);
    throw new Error("No se pudo enviar el correo");
}

        res.json({
            mensaje: "Si el correo está registrado, recibirás instrucciones."
        });

    } catch (error) {
        console.error("Error al solicitar recuperación:", error);
        res.status(500).json({
            mensaje: "No se pudo enviar el correo de recuperación"
        });
    }
});

// Cambiar contraseña usando el token
router.post("/restablecer", async (req, res) => {
    try {
        const { token, password } = req.body;

        if (!token || !password || password.length < 8) {
            return res.status(400).json({
                mensaje: "El token es obligatorio y la contraseña debe tener al menos 8 caracteres"
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const [usuarios] = await conexion.query(
            `SELECT id_usuario
             FROM usuarios
             WHERE token_recuperacion = ?
               AND expiracion_token > NOW()
               AND estado = 1`,
            [tokenHash]
        );

        if (usuarios.length === 0) {
            return res.status(400).json({
                mensaje: "El enlace es inválido o ha vencido"
            });
        }

        const bcrypt = await import("bcryptjs");
        const passwordHash = await bcrypt.default.hash(password, 10);

        await conexion.query(
            `UPDATE usuarios
             SET password_hash = ?,
                 token_recuperacion = NULL,
                 expiracion_token = NULL,
                 intentos_fallidos = 0,
                 bloqueado_hasta = NULL
             WHERE id_usuario = ?`,
            [passwordHash, usuarios[0].id_usuario]
        );

        res.json({
            mensaje: "Contraseña actualizada correctamente"
        });

    } catch (error) {
        console.error("Error al restablecer contraseña:", error);
        res.status(500).json({
            mensaje: "No se pudo cambiar la contraseña"
        });
    }
});

export default router;
