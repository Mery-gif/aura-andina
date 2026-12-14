
function Sidebar({ pagina, setPagina, usuarioActual }) {
  const opciones = [
    { nombre: "Inicio", icono: "⌂" },
    { nombre: "Mochilas", icono: "🎒" },
    { nombre: "Categorías", icono: "▦" },
    { nombre: "Ventas", icono: "🛍️" },
    { nombre: "Clientes", icono: "♙" },
    { nombre: "Usuarios", icono: "👥" },
    { nombre: "Registro de accesos", icono: "🔐" },
    { nombre: "Reportes", icono: "▥" },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">A</div>

        <div>
          <h2>AURA ANDINA</h2>
          <span>Tu aventura comienza aquí</span>
        </div>
      </div>

      <div className="menu-label">MENÚ PRINCIPAL</div>

      <nav className="sidebar-menu">
        {opciones.map((opcion) => (
          <button
            key={opcion.nombre}
            className={`menu-item ${
              pagina === opcion.nombre ? "active" : ""
            }`}
            onClick={() => setPagina(opcion.nombre)}
          >
            <span className="menu-icon">{opcion.icono}</span>
            {opcion.nombre}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">
          {usuarioActual?.nombre_usuario
            ? usuarioActual.nombre_usuario.substring(0, 2).toUpperCase()
            : "AA"}
        </div>

        <div>
          <strong>
            {usuarioActual?.nombre_usuario || "Administración"}
          </strong>
          <span>
            {usuarioActual?.rol || "Panel de la tienda"}
          </span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
