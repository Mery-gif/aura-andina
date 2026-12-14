
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import conexion from "./config/database.js";
import mochilasRoutes from "./routes/mochilas.js";
import categoriasRoutes from "./routes/categorias.js";
import clientesRoutes from "./routes/clientes.js";
import ventasRoutes from "./routes/ventas.js";
import reportesRoutes from "./routes/reportes.js";
import usuariosRoutes from "./routes/usuarios.js";
import accesosRoutes from "./routes/accesos.js";
import recuperacionRoutes from "./routes/recuperacion.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

dotenv.config();

const app = express();

const origenesPermitidos = [
    "https://aura-andina.vercel.app",
    "http://localhost:5173"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || origenesPermitidos.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Origen no permitido por CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

// Rutas de mochilas
app.use("/api/mochilas", mochilasRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/clientes", clientesRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/reportes", reportesRoutes);
app.use("/api/accesos", accesosRoutes);
app.use("/api/recuperacion", recuperacionRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
    res.json({
        mensaje: "Bienvenido al backend de Aura Andina"
    });
});

app.get("/api/estado", async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            "SELECT DATABASE() AS base_datos"
        );

        res.json({
            mensaje: "Backend conectado correctamente",
            base_datos: resultado[0].base_datos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al conectar con MySQL",
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor funcionando en puerto ${PORT}`);
});
