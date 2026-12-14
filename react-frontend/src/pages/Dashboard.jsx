function Dashboard({ mochilas, setPagina }) {
  const totalUnidades = mochilas.reduce(
    (total, mochila) => total + Number(mochila.stock),
    0
  );

  const valorInventario = mochilas.reduce(
    (total, mochila) =>
      total + Number(mochila.precio) * Number(mochila.stock),
    0
  );

  const categorias = {};

  mochilas.forEach((mochila) => {
    categorias[mochila.categoria] =
      (categorias[mochila.categoria] || 0) + 1;
  });

  const colores = [
    "#8a6247",
    "#75866a",
    "#c77b58",
    "#d5ae78",
  ];

  return (
    <section className="content-section">
      <div className="welcome-banner">
        <div>
          <span className="welcome-label">
            <h1>BIENVENIDO A AURA ANDINA</h1>
          </span>

          <h4>Encuentra tu próxima aventura.</h4>

          <p>
            Gestiona tus productos, organiza tu inventario
            y descubre todo lo que ofrece nuestra colección
            de mochilas.
          </p>

          <button
            className="welcome-button"
            onClick={() => setPagina("Mochilas")}
          >
            Explorar colección →
          </button>
        </div>

        <div className="welcome-illustration">🎒</div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">🎒</div>
          <span>Modelos registrados</span>
          <h2>{mochilas.length}</h2>
          <small>Productos activos</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">📦</div>
          <span>Unidades en stock</span>
          <h2>{totalUnidades}</h2>
          <small>Unidades disponibles en inventario</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">▦</div>
          <span>Categorías</span>
          <h2>{Object.keys(categorias).length}</h2>
          <small>Categorías con productos</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon pink">Bs</div>
          <span>Valor del inventario</span>
          <h2 className="inventory-value">
            {valorInventario.toLocaleString("es-BO", {
              maximumFractionDigits: 2,
            })}
          </h2>
          <small>Precio × unidades en stock</small>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Productos por categoría</h3>
              <p>Distribución de la colección</p>
            </div>
          </div>

          {Object.entries(categorias).length === 0 ? (
            <p>No hay productos registrados.</p>
          ) : (
            <div className="chart-list">
              {Object.entries(categorias).map(
                ([categoria, cantidad], indice) => (
                  <div className="chart-item" key={categoria}>
                    <div className="chart-label">
                      <span>
                        <i
                          className="legend-dot"
                          style={{
                            background:
                              colores[indice % colores.length],
                          }}
                        />
                        {categoria}
                      </span>

                      <strong>{cantidad}</strong>
                    </div>

                    <div className="chart-track">
                      <div
                        className="chart-bar"
                        style={{
                          width: `${
                            (cantidad / mochilas.length) * 100
                          }%`,
                          background:
                            colores[indice % colores.length],
                        }}
                      />
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Resumen del inventario</h3>
              <p>Estado de la tienda</p>
            </div>
          </div>

          <div className="summary-item">
            <span className="summary-icon">🎒</span>
            <div>
              <strong>{mochilas.length} modelos</strong>
              <p>Modelos disponibles en el catálogo</p>
            </div>
          </div>

          <div className="summary-item">
            <span className="summary-icon">📦</span>
            <div>
              <strong>{totalUnidades} unidades</strong>
              <p>Existencias registradas</p>
            </div>
          </div>

          <div className="summary-item">
            <span className="summary-icon">💰</span>
            <div>
              <strong>
                Bs{" "}
                {valorInventario.toLocaleString("es-BO", {
                  maximumFractionDigits: 2,
                })}
              </strong>
              <p>Valor estimado del inventario</p>
            </div>
          </div>
        </div>
      </div>

      <div className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Nuestra colección</h3>
            <p>Vista rápida de los productos registrados</p>
          </div>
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
              </tr>
            </thead>

            <tbody>
              {mochilas.slice(0, 5).map((mochila) => (
                <tr key={mochila.id}>
                  <td className="book-title">
                    {mochila.nombre}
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
                </tr>
              ))}

              {mochilas.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-table">
                    Todavía no hay productos registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
