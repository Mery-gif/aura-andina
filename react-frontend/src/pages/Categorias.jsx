
import { useEffect, useState } from "react";
import {
  obtenerCategorias,
  registrarCategoria,
  actualizarCategoria,
  eliminarCategoria,
  restaurarCategoria,
} from "../services/categoriasService";

function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [mostrarInactivas, setMostrarInactivas] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargarCategorias = async () => {
    try {
      const datos = await obtenerCategorias(mostrarInactivas);
      setCategorias(datos);
    } catch (error) {
      alert(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, [mostrarInactivas]);

  const abrirNuevo = () => {
    setEditando(null);
    setNombre("");
    setDescripcion("");
    setMostrarFormulario(true);
  };

  const abrirEdicion = (categoria) => {
    setEditando(categoria);
    setNombre(categoria.nombre);
    setDescripcion(categoria.descripcion || "");
    setMostrarFormulario(true);
  };

  const guardarCategoria = async (evento) => {
    evento.preventDefault();

    if (!nombre.trim()) {
      alert("El nombre de la categoría es obligatorio.");
      return;
    }

    try {
      const datos = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
      };

      if (editando) {
        await actualizarCategoria(editando.id_categoria, datos);
      } else {
        await registrarCategoria(datos);
      }

      setMostrarFormulario(false);
      setNombre("");
      setDescripcion("");
      setEditando(null);

      await cargarCategorias();
      alert("Categoría guardada correctamente.");
    } catch (error) {
      alert(error.message);
    }
  };

  const desactivar = async (categoria) => {
    const confirmar = window.confirm(
      `¿Deseas desactivar la categoría "${categoria.nombre}"?`
    );

    if (!confirmar) return;

    try {
      await eliminarCategoria(categoria.id_categoria);
      await cargarCategorias();
      alert("Categoría desactivada correctamente.");
    } catch (error) {
      alert(error.message);
    }
  };

  const restaurar = async (categoria) => {
    try {
      await restaurarCategoria(categoria.id_categoria);
      await cargarCategorias();
      alert("Categoría restaurada correctamente.");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <section className="content-section">
      <div className="page-intro">
        <div>
          <h2>Administración de categorías</h2>
          <p>Organiza las categorías de mochilas de Aura Andina.</p>
        </div>

        {!mostrarInactivas && (
          <button
            className="primary-button"
            onClick={abrirNuevo}
          >
            + Nueva categoría
          </button>
        )}
      </div>

      <div className="panel books-panel">
        <div className="books-toolbar">
          <h3>
            {mostrarInactivas ? "Categorías inactivas" : "Categorías activas"}
          </h3>

          <button
            className="secondary-button"
            onClick={() => setMostrarInactivas(!mostrarInactivas)}
          >
            {mostrarInactivas
              ? "Ver categorías activas"
              : "Ver categorías eliminadas"}
          </button>
        </div>

        {cargando ? (
          <p>Cargando categorías...</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {categorias.map((categoria) => (
                  <tr key={categoria.id_categoria}>
                    <td>{categoria.id_categoria}</td>
                    <td>{categoria.nombre}</td>
                    <td>{categoria.descripcion || "Sin descripción"}</td>
                    <td>
                      <div className="action-buttons">
                        {!mostrarInactivas ? (
                          <>
                            <button
                              className="edit-button"
                              onClick={() => abrirEdicion(categoria)}
                            >
                              Editar
                            </button>

                            <button
                              className="delete-button"
                              onClick={() => desactivar(categoria)}
                            >
                              Desactivar
                            </button>
                          </>
                        ) : (
                          <button
                            className="edit-button"
                            onClick={() => restaurar(categoria)}
                          >
                            Restaurar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {categorias.length === 0 && (
                  <tr>
                    <td colSpan="4" className="empty-table">
                      No hay categorías registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {mostrarFormulario && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editando ? "Editar categoría" : "Nueva categoría"}
                </h2>
                <p>Completa la información de la categoría.</p>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={() => setMostrarFormulario(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarCategoria}>
              <label htmlFor="nombre-categoria">Nombre</label>
              <input
                id="nombre-categoria"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength="100"
                required
                placeholder="Ej. Deportiva"
              />

              <label htmlFor="descripcion-categoria">Descripción</label>
              <textarea
                id="descripcion-categoria"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe esta categoría"
                rows="4"
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="primary-button">
                  Guardar categoría
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Categorias;
