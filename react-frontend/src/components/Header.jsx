
function Header({ pagina, usuarioActual, cerrarSesion }) {
  const fecha = new Date().toLocaleDateString("es-BO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const iniciales = usuarioActual?.nombre_usuario
    ? usuarioActual.nombre_usuario.substring(0, 2).toUpperCase()
    : "AA";

  return (
    <header className="top-header">
      <div>
        <span className="breadcrumb">
          Aura Andina / {pagina}
        </span>

        <h1>
          {pagina === "Inicio"
            ? "Panel principal"
            : pagina}
        </h1>
      </div>

      <div className="header-right">
        <div className="date-display">
          <span>📅</span>
          <span>{fecha}</span>
        </div>

        <div className="header-user">
          <div className="header-avatar">
            {iniciales}
          </div>

          <div className="header-user-info">
            <strong>{usuarioActual?.nombre_usuario}</strong>
            <small>{usuarioActual?.rol}</small>
          </div>

          <button
            className="btn-cerrar-sesion"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
