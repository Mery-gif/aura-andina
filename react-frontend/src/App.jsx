
import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Mochilas from "./pages/Mochilas";
import Categorias from "./pages/Categorias";
import Clientes from "./pages/Clientes";
import Ventas from "./pages/Ventas";
import Reportes from "./pages/Reportes";
import Login from "./pages/Login";
import Usuarios from "./pages/Usuarios";
import Accesos from "./pages/Accesos";
import RecuperarPassword from "./pages/RecuperarPassword";
import { cerrarSesionAPI } from "./services/usuariosService";

import {
  obtenerMochilas,
  registrarMochila,
  actualizarMochila,
  eliminarMochila as eliminarMochilaAPI,
  restaurarMochila as restaurarMochilaAPI,
} from "./services/mochilasService";
import "./App.css";

const categoriasIDs = {
  Escolar: 1,
  Urbana: 2,
  Viaje: 3,
  Montaña: 4,
};

// Convierte los datos de MySQL al formato que utiliza React
function adaptarMochila(mochila) {
  return {
    id: mochila.id_mochila,
    id_categoria: mochila.id_categoria,
    nombre: mochila.nombre,
    categoria: mochila.categoria,
    precio: Number(mochila.precio),
    stock: Number(mochila.stock),
    color: mochila.color || "",
    imagen: mochila.imagen || "",
    activa: Boolean(Number(mochila.activa)),
  };
}

function App() {
  const [pagina, setPagina] = useState("Inicio");
  const [mochilas, setMochilas] = useState([]);
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [cargando, setCargando] = useState(true);
  const [usuarioActual, setUsuarioActual] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
});

// Guardar sesión del usuario
const manejarLogin = (resultado) => {
  localStorage.setItem("token", resultado.token);
  localStorage.setItem("usuario", JSON.stringify(resultado.usuario));

  setUsuarioActual(resultado.usuario);
};

// Cerrar sesión
const cerrarSesion = async () => {
  try {
    const token = localStorage.getItem("token");
    await cerrarSesionAPI(token, usuarioActual?.id_usuario);
  } catch (error) {
    console.error("No se pudo registrar la salida:", error);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuarioActual(null);
    setPagina("Inicio");
  }
};

  // Cargar mochilas activas e inactivas desde MySQL
  useEffect(() => {
    async function cargarMochilas() {
      try {
        const [activas, inactivas] = await Promise.all([
          obtenerMochilas(false),
          obtenerMochilas(true),
        ]);

        setMochilas([
          ...activas.map(adaptarMochila),
          ...inactivas.map(adaptarMochila),
        ]);
      } catch (error) {
        console.error("Error al cargar mochilas:", error);
        alert("No se pudieron cargar las mochilas desde el servidor.");
      } finally {
        setCargando(false);
      }
    }

    cargarMochilas();
  }, []);

  // Registrar mochila en MySQL
  const agregarMochila = async (datos) => {
    const nuevaMochila = {
      ...datos,
      id_categoria: categoriasIDs[datos.categoria],
    };

    await registrarMochila(nuevaMochila);

    const actualizadas = await obtenerMochilas(false);

    setMochilas((actuales) => [
      ...actuales.filter((m) => !m.activa),
      ...actualizadas.map(adaptarMochila),
    ]);
  };

  // Editar mochila en MySQL
  const editarMochila = async (mochilaEditada) => {
    const datos = {
      id_categoria:
        categoriasIDs[mochilaEditada.categoria],
      nombre: mochilaEditada.nombre,
      precio: mochilaEditada.precio,
      stock: mochilaEditada.stock,
      color: mochilaEditada.color,
      imagen: mochilaEditada.imagen,
    };

    await actualizarMochila(mochilaEditada.id, datos);

    const actualizadas = await obtenerMochilas(false);
    const inactivas = await obtenerMochilas(true);

    setMochilas([
      ...actualizadas.map(adaptarMochila),
      ...inactivas.map(adaptarMochila),
    ]);
  };

  // Eliminación lógica
  const eliminarMochila = async (id) => {
    await eliminarMochilaAPI(id);

    setMochilas((actuales) =>
      actuales.map((mochila) =>
        mochila.id === id
          ? { ...mochila, activa: false }
          : mochila
      )
    );
  };

  // Restaurar mochila
  const restaurarMochila = async (id) => {
    await restaurarMochilaAPI(id);

    setMochilas((actuales) =>
      actuales.map((mochila) =>
        mochila.id === id
          ? { ...mochila, activa: true }
          : mochila
      )
    );
  };

  const mochilasActivas = mochilas.filter(
    (mochila) => mochila.activa
  );

  return (
  <>
    {!usuarioActual ? (
  new URLSearchParams(window.location.search).has("token") ||
  new URLSearchParams(window.location.search).get("recuperar") === "1" ? (
    <RecuperarPassword />
  ) : (
    <Login onLogin={manejarLogin} />
  )
) : (
      <div className="app-container">
      <Sidebar
  pagina={pagina}
  setPagina={setPagina}
  usuarioActual={usuarioActual}
/>

      <main className="main-content">
        <Header
        pagina={pagina}
        usuarioActual={usuarioActual}
        cerrarSesion={cerrarSesion}
        />

        {cargando ? (
          <section className="content-section">
            <p>Cargando mochilas desde la base de datos...</p>
          </section>
        ) : (
          <>
            {pagina === "Inicio" && (
              <Dashboard
                mochilas={mochilasActivas}
                setPagina={setPagina}
              />
            )}

            {pagina === "Mochilas" && (
              <Mochilas
                mochilas={mochilas}
                agregarMochila={agregarMochila}
                editarMochila={editarMochila}
                eliminarMochila={eliminarMochila}
                restaurarMochila={restaurarMochila}
                filtroCategoria={filtroCategoria}
                setFiltroCategoria={setFiltroCategoria}
              />
            )}

            {pagina === "Categorías" && <Categorias />}

            {pagina === "Ventas" && (
              <Ventas usuarioActual={usuarioActual} />
              )}

            {pagina === "Clientes" && <Clientes />}

            {pagina === "Usuarios" && <Usuarios />}

            {pagina === "Reportes" && <Reportes />}

            {pagina === "Registro de accesos" && <Accesos />}

            
          </>
        )}
      </main>
      </div>
    )}
  </>
);
}

export default App;
