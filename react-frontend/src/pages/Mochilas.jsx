import { useState } from "react";

const formularioInicial = {
  nombre: "",
  categoria: "Urbana",
  precio: "",
  stock: "",
  color: "",
  imagen: "",
};

function Mochilas({
  mochilas,
  agregarMochila,
  editarMochila,
  eliminarMochila,
  restaurarMochila,
  filtroCategoria,
  setFiltroCategoria,
}) {
  const [busqueda, setBusqueda] = useState("");
  const [mostrarInactivas, setMostrarInactivas] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [error, setError] = useState("");

  const mochilasFiltradas = mochilas.filter((mochila) => {
  const coincideBusqueda =
    `${mochila.nombre} ${mochila.categoria} ${mochila.color}`
      .toLowerCase()
      .includes(busqueda.toLowerCase());

  const coincideCategoria =
    !filtroCategoria ||
    mochila.categoria === filtroCategoria;

  const coincideEstado = mostrarInactivas
    ? !mochila.activa
    : mochila.activa;

  return (
    coincideBusqueda &&
    coincideCategoria &&
    coincideEstado
  );
});

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario(formularioInicial);
    setError("");
    setMostrarFormulario(true);
  };

  const abrirEdicion = (mochila) => {
    setEditando(mochila);

    setFormulario({
      nombre: mochila.nombre,
      categoria: mochila.categoria,
      precio: String(mochila.precio),
      stock: String(mochila.stock),
      color: mochila.color,
      imagen: mochila.imagen || "",
    });

    setError("");
    setMostrarFormulario(true);
  };

  const cambiarCampo = (evento) => {
    const { name, value } = evento.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

 
const guardarMochila = async (evento) => {
  evento.preventDefault();

  const nombre = formulario.nombre.trim();
  const color = formulario.color.trim();
  const precio = Number(formulario.precio);
  const stock = Number(formulario.stock);

  if (!nombre || !color) {
    setError("Completa el nombre del producto y su color.");
    return;
  }

  if (nombre.length > 100 || color.length > 50) {
    setError("El nombre admite hasta 100 caracteres y el color 50.");
    return;
  }

  if (
    formulario.precio.trim() === "" ||
    !Number.isFinite(precio) ||
    precio <= 0 ||
    precio > 10000000
  ) {
    setError("Introduce un precio válido mayor que cero.");
    return;
  }

  if (
    formulario.stock.trim() === "" ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 100000
  ) {
    setError("El stock debe ser un número entero entre 0 y 100000.");
    return;
  }

  const imagen = formulario.imagen.trim();

  if (imagen) {
    try {
      const url = new URL(imagen);

      if (!["http:", "https:"].includes(url.protocol)) {
        setError("La imagen debe tener una dirección HTTP o HTTPS.");
        return;
      }
    } catch {
      setError("Introduce una dirección válida para la imagen.");
      return;
    }
  }

  const datos = {
    nombre,
    categoria: formulario.categoria,
    precio,
    stock,
    color,
    imagen,
  };

  try {
    if (editando) {
      await editarMochila({
        ...editando,
        ...datos,
      });
    } else {
      await agregarMochila(datos);
    }

    setFormulario(formularioInicial);
    setEditando(null);
    setMostrarFormulario(false);
    setError("");
  } catch (error) {
    setError(error.message || "No se pudo guardar la mochila.");
  }
};



const confirmarEliminacion = async (mochila) => {
  const confirmar = window.confirm(
    `¿Deseas desactivar "${mochila.nombre}"?`
  );

  if (!confirmar) {
    return;
  }

  try {
    await eliminarMochila(mochila.id);
    alert("La mochila fue eliminada correctamente.");
  } catch (error) {
    console.error("Error al eliminar:", error);
    alert(error.message || "No se pudo eliminar la mochila.");
  }
};




  return (
    <section className="content-section">
      <div className="page-intro">
  <div>
    <h2>
      {filtroCategoria
        ? `Mochilas ${filtroCategoria}`
        : "Catálogo de mochilas"}
    </h2>

    <p>
      {filtroCategoria
        ? `Descubre nuestra colección de mochilas ${filtroCategoria.toLowerCase()}.`
        : "Administra la colección de productos de Aura Andina."}
    </p>
  </div>

  <div className="action-buttons">
    {filtroCategoria && (
      <button
        className="secondary-button"
        onClick={() => setFiltroCategoria("")}
      >
        Ver todas
      </button>
    )}

    {!mostrarInactivas && (
      <button
        className="primary-button"
        onClick={abrirNuevo}
      >
        + Nueva mochila
      </button>
    )}
  </div>
</div>

      <div className="panel books-panel">
        <div className="books-toolbar">
          <div className="search-box">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Buscar mochila, categoría o color..."
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
            />
          </div>

          <button
            className={`secondary-button ${
              mostrarInactivas ? "selected" : ""
            }`}
            onClick={() => setMostrarInactivas(!mostrarInactivas)}
          >
            {mostrarInactivas
              ? "Ver productos activos"
              : "Ver productos eliminados"}
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Color</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {mochilasFiltradas.map((mochila) => (
                <tr key={mochila.id}>
                  <td className="book-title">
                    <div className="product-cell">
                      {mochila.imagen ? (
                        <img
                          className="product-thumb"
                          src={mochila.imagen}
                          alt={mochila.nombre}
                          onError={(evento) => {
                            evento.currentTarget.style.visibility = "hidden";
                          }}
                        />
                      ) : (
                        <div className="product-thumb-placeholder">
                          🎒
                        </div>
                      )}

                      <span>{mochila.nombre}</span>
                    </div>
                  </td>

                  <td>
                    <span className="category-tag">
                      {mochila.categoria}
                    </span>
                  </td>

                  <td>{mochila.color}</td>

                  <td>
                    Bs {Number(mochila.precio).toFixed(2)}
                  </td>

                  <td>{mochila.stock}</td>

                  <td>
                    <span
                      className={`status-tag ${
                        mochila.activa
                          ? "status-active"
                          : "status-inactive"
                      }`}
                    >
                      {mochila.activa ? "Activo" : "Inactivo"}
                    </span>
                  </td>

                  <td>
                    <div className="action-buttons">
                      {mochila.activa ? (
                        <>
                          <button
                            className="edit-button"
                            onClick={() => abrirEdicion(mochila)}
                          >
                            Editar
                          </button>

                          <button
                          type="button"
                          className="delete-button"
                          onClick={() => confirmarEliminacion(mochila)}
                          >
                            Eliminar
                          </button>
                        </>
                      ) : (
                        <button
                          className="edit-button"
                          onClick={async () => {
                            try {
                              await restaurarMochila(mochila.id);
                            } catch (error) {
                              alert(error.message);
                            }
                          }}
                         >
                          Restaurar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {mochilasFiltradas.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-table">
                    No se encontraron productos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Mostrando {mochilasFiltradas.length} productos
        </div>
      </div>

      {mostrarFormulario && (
        <div className="modal-overlay">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="formulario-titulo"
          >
            <div className="modal-header">
              <div>
                <h2 id="formulario-titulo">
                  {editando ? "Editar mochila" : "Registrar mochila"}
                </h2>

                <p>Completa los datos del producto.</p>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={() => setMostrarFormulario(false)}
                aria-label="Cerrar formulario"
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarMochila}>
              <label htmlFor="nombre">Nombre del producto</label>

              <input
                id="nombre"
                name="nombre"
                value={formulario.nombre}
                onChange={cambiarCampo}
                maxLength="100"
                required
                placeholder="Ej. Mochila Cordillera"
              />

              <label htmlFor="categoria">Categoría</label>

              <select
                id="categoria"
                name="categoria"
                value={formulario.categoria}
                onChange={cambiarCampo}
                required
              >
                <option value="Urbana">Urbana</option>
                <option value="Escolar">Escolar</option>
                <option value="Viaje">Viaje</option>
                <option value="Montaña">Montaña</option>
              </select>

              <label htmlFor="precio">Precio en bolivianos (Bs)</label>

              <input
                id="precio"
                name="precio"
                type="number"
                min="0.01"
                max="10000000"
                step="0.01"
                value={formulario.precio}
                onChange={cambiarCampo}
                required
                placeholder="Ej. 250"
              />

              <label htmlFor="stock">Cantidad en stock</label>

              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                max="100000"
                step="1"
                value={formulario.stock}
                onChange={cambiarCampo}
                required
                placeholder="Ej. 10"
              />

              <label htmlFor="color">Color</label>

              <input
                id="color"
                name="color"
                value={formulario.color}
                onChange={cambiarCampo}
                maxLength="50"
                required
                placeholder="Ej. Verde oliva"
              />

              <label htmlFor="imagen">
                URL de la imagen (opcional)
              </label>

              <input
                id="imagen"
                name="imagen"
                type="url"
                value={formulario.imagen}
                onChange={cambiarCampo}
                placeholder="https://ejemplo.com/mochila.jpg"
              />

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setMostrarFormulario(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="primary-button">
                  {editando ? "Guardar cambios" : "Registrar producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Mochilas;