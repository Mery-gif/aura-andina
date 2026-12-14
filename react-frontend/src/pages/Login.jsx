import { useState } from "react";
import { iniciarSesion } from "../services/usuariosService";

function Login({ onLogin }) {
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const [numero1] = useState(() => Math.floor(Math.random() * 8) + 2);
    const [numero2] = useState(() => Math.floor(Math.random() * 8) + 1);
    const [respuestaCaptcha, setRespuestaCaptcha] = useState("");

    const manejarLogin = async (e) => {
        e.preventDefault();
        if (Number(respuestaCaptcha) !== numero1 + numero2) {
            setMensaje("CAPTCHA incorrecto. Resuelve nuevamente la operación.");
            return;
        }
        setMensaje("");
        setCargando(true);

        try {
            const resultado = await iniciarSesion({
                correo,
                password
            });

            onLogin(resultado);
        } catch (error) {
            setMensaje(error.message);
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-contenedor">
            <form className="login-formulario" onSubmit={manejarLogin}>
                <h1>AURA ANDINA</h1>
                <h2>Iniciar sesión</h2>

                <p>Ingresa tus datos para acceder al sistema.</p>

                <label>Correo electrónico</label>
                <input
                    type="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="Ingresa tu correo"
                    required
                />

                <label>Contraseña</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    required
                />

                <label>Verificación CAPTCHA</label>

                <p>
                    ¿Cuánto es {numero1} + {numero2}?
                </p>

                <input
                    type="number"
                    value={respuestaCaptcha}
                    onChange={(e) => setRespuestaCaptcha(e.target.value)}
                    placeholder="Escribe el resultado"
                    required
                />

                {mensaje && (
                    <div className="login-error">
                        {mensaje}
                    </div>
                )}

                <button type="submit" disabled={cargando}>
                    {cargando ? "Ingresando..." : "Ingresar"}
                </button>
                <button
                    type="button"
                    className="btn-secundario"
                    onClick={() => {
                        window.location.href = "/?recuperar=1";
                    }}
                >
                    ¿Olvidaste tu contraseña?
                </button>
            </form>
        </div>
    );
}

export default Login;