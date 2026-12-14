
import { useEffect, useState } from "react";
import {
  registrarUsuario,
  obtenerUsuarios,
  desactivarUsuario,
  restaurarUsuario
} from "../services/usuariosService";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [inactivas, setInactivas] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargando, setCargando] = useState(false);

  const [formulario, setFormulario] = useState({
    nombre_usuario: "",
    correo: "",
    password: "",
    rol: "vendedor"
  });

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      const datos = await obtenerUsuarios(inactivas);
      setUsuarios(datos);
    } catch (error) {
      alert(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, [inactivas]);

  const manejarCambio = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const guardarUsuario = async (e) => {
    e.preventDefault();

    try {
      await registrarUsuario(formulario);

      alert("Usuario registrado correctamente.");

      setFormulario({
        nombre_usuario: "",
        correo: "",
        password: "",
        rol: "vendedor"
      });

      setMostrarFormulario(false);
      cargarUsuarios();

    } catch (error) {
      alert(error.message);
    }
  };

  const cambiarEstado = async (usuario) => {
    try {
      if (inactivas) {
        await restaurarUsuario(usuario.id_usuario);
        alert("Usuario restaurado correctamente.");
      } else {
        await desactivarUsuario(usuario.id_usuario);
        alert("Usuario desactivado correctamente.");
      }

      cargarUsuarios();

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <section className="content-section">
      <div className="modulo-header">
        <div>
          <h2>Administración de usuarios</h2>
          <p>Gestiona las cuentas del sistema Aura Andina.</p>
        </div>

        <button
          className="btn-principal"
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
        >
          {mostrarFormulario ? "Cancelar" : "+ Nuevo usuario"}
        </button>
      </div>

      {mostrarFormulario && (
        <form className="formulario-usuario" onSubmit={guardarUsuario}>
          <h3>Registrar nuevo usuario</h3>

          <input
            name="nombre_usuario"
            placeholder="Nombre de usuario"
            value={formulario.nombre_usuario}
            onChange={manejarCambio}
            required
          />

          <input
            type="email"
            name="correo"
            placeholder="Correo electrónico"
            value={formulario.correo}
            onChange={manejarCambio}
            required
          />

          
<input
  type="password"
  name="password"
  placeholder="Contraseña (mínimo 8 caracteres)"
  value={formulario.password}
  onChange={manejarCambio}
  minLength="8"
  required
/>

{formulario.password && (
  <div className="seguridad-password">
    <strong>
      Seguridad: {
        formulario.password.length < 8
          ? "Débil"
          : formulario.password.length >= 8 &&
            /[A-Z]/.test(formulario.password) &&
            /[a-z]/.test(formulario.password) &&
            /[0-9]/.test(formulario.password) &&
            /[^A-Za-z0-9]/.test(formulario.password)
          ? "Fuerte"
          : "Media"
      }
    </strong>

    <small>
      Utiliza al menos 8 caracteres, mayúsculas,
      minúsculas, números y símbolos.
    </small>
  </div>
)}

          <select
            name="rol"
            value={formulario.rol}
            onChange={manejarCambio}
          >
            <option value="vendedor">Vendedor</option>
            <option value="administrador">Administrador</option>
          </select>

          <button type="submit" className="btn-principal">
            Guardar usuario
          </button>
        </form>
      )}

      <div className="modulo-header">
        <h3>{inactivas ? "Usuarios desactivados" : "Usuarios activos"}</h3>

        <button
          className="btn-secundario"
          onClick={() => setInactivas(!inactivas)}
        >
          {inactivas ? "Ver activos" : "Ver desactivados"}
        </button>
      </div>

      {cargando ? (
        <p>Cargando usuarios...</p>
      ) : (
        <div className="tabla-contenedor">
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Acción</th>
              </tr>
            </thead>

            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id_usuario}>
                  <td>{usuario.id_usuario}</td>
                  <td>{usuario.nombre_usuario}</td>
                  <td>{usuario.correo}</td>
                  <td>{usuario.rol}</td>
                  <td>
                    <button
                      className="btn-secundario"
                      onClick={() => cambiarEstado(usuario)}
                    >
                      {inactivas ? "Restaurar" : "Desactivar"}
                    </button>
                  </td>
                </tr>
              ))}

              {usuarios.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No hay usuarios para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Usuarios;
