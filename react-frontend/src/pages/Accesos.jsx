import { useEffect, useState } from "react";
import { API_URL } from "../services/api";

const BASE_URL = (API_URL || "https://aura-andina-backend.onrender.com").replace(/\/+$/, "");

function Accesos() {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarAccesos = async () => {
      try {
        const respuesta = await fetch(`${BASE_URL}/api/accesos`);

        if (!respuesta.ok) {
          throw new Error("No se pudieron cargar los accesos");
        }

        const datos = await respuesta.json();
        setRegistros(datos);
      } catch (error) {
        console.error(error);
        alert(error.message);
      } finally {
        setCargando(false);
      }
    };

    cargarAccesos();
  }, []);

  return (
    <section className="content-section">
      <h2>Registro de accesos</h2>
      <p>Historial de actividad de los usuarios del sistema.</p>

      {cargando ? (
        <p>Cargando registros...</p>
      ) : (
        <div className="tabla-contenedor">
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>IP</th>
                <th>Navegador</th>
                <th>Evento</th>
                <th>Fecha y hora</th>
              </tr>
            </thead>

            <tbody>
              {registros.map((registro) => (
                <tr key={registro.id_registro}>
                  <td>{registro.id_registro}</td>
                  <td>{registro.nombre_usuario || "Desconocido"}</td>
                  <td>{registro.ip}</td>
                  <td>{registro.navegador}</td>
                  <td>{registro.evento}</td>
                  <td>
                    {new Date(registro.fecha_hora).toLocaleString("es-BO")}
                  </td>
                </tr>
              ))}

              {registros.length === 0 && (
                <tr>
                  <td colSpan="6">No existen registros de accesos.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Accesos;