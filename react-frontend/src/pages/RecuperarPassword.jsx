
import { useState } from "react";

function RecuperarPassword() {
    const parametros = new URLSearchParams(window.location.search);
    const token = parametros.get("token");

    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const solicitar = async (e) => {
        e.preventDefault();
        setCargando(true);
        setMensaje("");

        try {
            const respuesta = await fetch(
                "https://aura-andina-backend.onrender.com/api/recuperacion/solicitar",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ correo })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) throw new Error(datos.mensaje);

            setMensaje(datos.mensaje);
        } catch (error) {
            setMensaje(error.message);
        } finally {
            setCargando(false);
        }
    };

    const restablecer = async (e) => {
        e.preventDefault();

        if (password !== confirmar) {
            setMensaje("Las contraseñas no coinciden.");
            return;
        }

        setCargando(true);
        setMensaje("");

        try {
            const respuesta = await fetch(
                "https://aura-andina-backend.onrender.com/api/recuperacion/restablecer",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token, password })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) throw new Error(datos.mensaje);

            alert(datos.mensaje);
            window.location.href = "/";
        } catch (error) {
            setMensaje(error.message);
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-contenedor">
            <form
                className="login-formulario"
                onSubmit={token ? restablecer : solicitar}
            >
                <h1>AURA ANDINA</h1>

                <h2>
                    {token ? "Nueva contraseña" : "Recuperar contraseña"}
                </h2>

                {!token ? (
                    <>
                        <p>Escribe tu correo para recibir un enlace de recuperación.</p>

                        <label>Correo electrónico</label>
                        <input
                            type="email"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={cargando}>
                            {cargando ? "Enviando..." : "Enviar enlace"}
                        </button>
                    </>
                ) : (
                    <>
                        <p>Escribe tu nueva contraseña.</p>

                        <label>Nueva contraseña</label>
                        <input
                            type="password"
                            minLength="8"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <label>Confirmar contraseña</label>
                        <input
                            type="password"
                            minLength="8"
                            value={confirmar}
                            onChange={(e) => setConfirmar(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={cargando}>
                            {cargando ? "Guardando..." : "Cambiar contraseña"}
                        </button>
                    </>
                )}

                {mensaje && <div className="login-error">{mensaje}</div>}

                <button
                    type="button"
                    className="btn-secundario"
                    onClick={() => window.location.href = "/"}
                >
                    Volver al Login
                </button>
            </form>
        </div>
    );
}

export default RecuperarPassword;
