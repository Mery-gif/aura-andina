import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Resend } from "resend";
import conexion from "../config/database.js";

const router = express.Router();

// Configuración de Resend
const resend = new Resend(process.env.RESEND_API_KEY);

// Solicitar recuperación de contraseña
router.post("/solicitar", async (req, res) => {
    try {
        const { correo } = req.body;

        if (!correo || !correo.trim()) {
            return res.status(400).json({
                mensaje: "Ingresa tu correo electrónico"
            });
        }

        const correoLimpio = correo.trim().toLowerCase();

        // Buscar usuario activo
        const [usuarios] = await conexion.query(
            `SELECT id_usuario
             FROM usuarios
             WHERE correo = ? AND estado = 1`,
            [correoLimpio]
        );

        // Respuesta genérica para proteger la información
        if (usuarios.length === 0) {
            return res.json({
                mensaje: "Si el correo está registrado, recibirás instrucciones."
            });
        }

        // Generar token seguro
        const token = crypto.randomBytes(32).toString("hex");

        // Encriptar token para guardarlo en la base de datos
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Guardar token con vencimiento de 15 minutos
        await conexion.query(
            `UPDATE usuarios
             SET token_recuperacion = ?,
                 expiracion_token = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
             WHERE id_usuario = ?`,
            [tokenHash, usuarios[0].id_usuario]
        );

        // Crear enlace de recuperación
        const enlace = `${process.env.FRONTEND_URL}/?token=${token}`;

        // Enviar correo mediante Resend
        const { data, error } = await resend.emails.send({
            from: "Aura Andina <onboarding@resend.dev>",
            to: [correoLimpio],
            subject: "Recuperación de contraseña - Aura Andina",
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #333;">Aura Andina</h2>

                    <p>Hola,</p>

                    <p>
                        Has solicitado recuperar tu contraseña.
                    </p>

                    <p>
                        Haz clic en el siguiente botón para crear
                        una nueva contraseña:
                    </p>

                    <a href="${enlace}"
                       style="
                           display: inline-block;
                           background-color: #222;
                           color: white;
                           padding: 12px 20px;
                           text-decoration: none;
                           border-radius: 5px;
                       ">
                        Recuperar contraseña
                    </a>

                    <p>
                        Este enlace vence en 15 minutos.
                    </p>

                    <p>
                        Si no solicitaste este cambio,
                        puedes ignorar este mensaje.
                    </p>

                    <hr>

                    <small>
                        Aura Andina - Sistema de administración
                    </small>
                </div>
            `
        });

        if (error) {
            console.error("Error de Resend:", error);

            // Invalidar el token si falla el envío
            await conexion.query(
                `UPDATE usuarios
                 SET token_recuperacion = NULL,
                     expiracion_token = NULL
                 WHERE id_usuario = ?`,
                [usuarios[0].id_usuario]
            );

            throw new Error("No se pudo enviar el correo");
        }

        console.log("Correo enviado correctamente:", data?.id);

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

        // Encriptar token recibido para buscarlo
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Verificar token y vencimiento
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

        // Encriptar nueva contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Actualizar contraseña e invalidar token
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