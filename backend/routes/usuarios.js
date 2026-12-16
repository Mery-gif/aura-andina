import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import conexion from "../config/database.js";

const router = express.Router();

// REGISTRAR USUARIO
router.post("/registrar", async (req, res) => {
    try {
        const { nombre_usuario, correo, password, rol } = req.body;

        if (!nombre_usuario || !correo || !password) {
            return res.status(400).json({
                mensaje: "Completa todos los campos obligatorios"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: "La contraseña debe tener al menos 8 caracteres"
            });
        }

        const rolUsuario = rol || "vendedor";

        if (!["administrador", "vendedor"].includes(rolUsuario)) {
            return res.status(400).json({
                mensaje: "El rol no es válido"
            });
        }

        const [existente] = await conexion.query(
            "SELECT id_usuario FROM usuarios WHERE correo = ? OR nombre_usuario = ?",
            [correo.trim(), nombre_usuario.trim()]
        );

        if (existente.length > 0) {
            return res.status(400).json({
                mensaje: "El correo o nombre de usuario ya está registrado"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [resultado] = await conexion.query(
            `INSERT INTO usuarios
            (nombre_usuario, correo, password_hash, rol, intentos_fallidos, estado)
            VALUES (?, ?, ?, ?, 0, 1)`,
            [
                nombre_usuario.trim(),
                correo.trim(),
                passwordHash,
                rolUsuario
            ]
        );

        res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            id_usuario: resultado.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al registrar el usuario"
        });
    }
});

// INICIAR SESIÓN
router.post("/login", async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                mensaje: "Ingresa tu correo y contraseña"
            });
        }

        const [usuarios] = await conexion.query(
            "SELECT * FROM usuarios WHERE correo = ?",
            [correo.trim()]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos"
            });
        }

        const usuario = usuarios[0];

        if (Number(usuario.estado) !== 1) {
            return res.status(403).json({
                mensaje: "Esta cuenta está desactivada"
            });
        }

        if (
            usuario.bloqueado_hasta &&
            new Date(usuario.bloqueado_hasta).getTime() > Date.now()
        ) {
            return res.status(423).json({
                mensaje: "Cuenta bloqueada temporalmente. Intenta más tarde.",
                bloqueado_hasta: usuario.bloqueado_hasta
            });
        }

        const coincide = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        if (!coincide) {
            await conexion.query(
                `INSERT INTO registro_accesos
                (id_usuario, ip, navegador, evento, fecha_hora)
                VALUES (?, ?, ?, ?, NOW())`,
                [
                    usuario.id_usuario,
                    req.ip,
                    req.get("user-agent") || "Desconocido",
                    "Intento fallido"
                ]
            );

            const intentos = Number(usuario.intentos_fallidos || 0) + 1;

            if (intentos >= 3) {
                await conexion.query(
                    `UPDATE usuarios
                     SET intentos_fallidos = 3,
                         bloqueado_hasta = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
                     WHERE id_usuario = ?`,
                    [usuario.id_usuario]
                );

                return res.status(423).json({
                    mensaje: "Cuenta bloqueada por 15 minutos debido a 3 intentos fallidos"
                });
            }

            await conexion.query(
                "UPDATE usuarios SET intentos_fallidos = ? WHERE id_usuario = ?",
                [intentos, usuario.id_usuario]
            );

            return res.status(401).json({
                mensaje: "Contraseña incorrecta. Intento " + intentos + " de 3"
            });
        }

        await conexion.query(
            `UPDATE usuarios
             SET intentos_fallidos = 0, bloqueado_hasta = NULL
             WHERE id_usuario = ?`,
            [usuario.id_usuario]
        );

        // Registrar ingreso del usuario
        await conexion.query(
            `INSERT INTO registro_accesos
            (id_usuario, ip, navegador, evento, fecha_hora)
            VALUES (?, ?, ?, ?, NOW())`,
            [
                usuario.id_usuario,
                req.ip,
                req.get("user-agent") || "Desconocido",
                "ingreso"
            ]
        );

        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            { expiresIn: "8h" }
        );

        res.json({
            mensaje: "Inicio de sesión correcto",
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre_usuario: usuario.nombre_usuario,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al iniciar sesión"
        });
    }
});

// MOSTRAR USUARIOS
router.get("/", async (req, res) => {
    try {
        const inactivos = req.query.inactivas === "true";

        const [usuarios] = await conexion.query(
            `SELECT id_usuario, nombre_usuario, correo, rol, estado, fecha_registro
             FROM usuarios
             WHERE estado = ?
             ORDER BY id_usuario DESC`,
            [inactivos ? 0 : 1]
        );

        res.json(usuarios);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener usuarios"
        });
    }
});

// DESACTIVAR USUARIO
router.patch("/:id/desactivar", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "UPDATE usuarios SET estado = 0 WHERE id_usuario = ? AND estado = 1",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado o ya desactivado"
            });
        }

        res.json({
            mensaje: "Usuario desactivado correctamente"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al desactivar el usuario"
        });
    }
});

// RESTAURAR USUARIO
router.patch("/:id/restaurar", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "UPDATE usuarios SET estado = 1 WHERE id_usuario = ? AND estado = 0",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado o ya está activo"
            });
        }

        res.json({
            mensaje: "Usuario restaurado correctamente"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al restaurar el usuario"
        });
    }
});

// REGISTRAR SALIDA (CIERRE DE SESIÓN)
router.post("/logout", async (req, res) => {
    try {
        const authHeader = req.get("authorization") || "";
        const token = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7).trim()
            : authHeader.trim();

        let idUsuario = req.body?.id_usuario || null;

        if (token) {
            const decodificado = jwt.verify(token, process.env.JWT_SECRET);
            idUsuario = decodificado.id_usuario || idUsuario;
        }

        if (!idUsuario) {
            return res.status(400).json({ mensaje: "No se pudo identificar al usuario" });
        }

        await conexion.query(
            `INSERT INTO registro_accesos
             (id_usuario, ip, navegador, evento, fecha_hora)
             VALUES (?, ?, ?, ?, NOW())`,
            [
                idUsuario,
                req.ip,
                req.get("user-agent") || "Desconocido",
                "salida"
            ]
        );

        res.json({ mensaje: "Salida registrada correctamente" });
    } catch (error) {
        res.status(401).json({ mensaje: "Token inválido o vencido" });
    }
});

export default router;