
import swaggerJsdoc from "swagger-jsdoc";

const opciones = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "API Aura Andina",
      version: "1.0.0",
      description: "Documentación de la API del sistema de gestión de la tienda Aura Andina."
    },

    servers: [
      {
        url: "http://localhost:3001",
        description: "Servidor local"
      }
    ],

    tags: [
      { name: "Mochilas", description: "Gestión de mochilas" },
      { name: "Categorías", description: "Gestión de categorías" },
      { name: "Clientes", description: "Gestión de clientes" },
      { name: "Ventas", description: "Gestión de ventas" },
      { name: "Usuarios", description: "Registro e inicio de sesión" },
      { name: "Recuperación", description: "Recuperación de contraseñas" },
      { name: "Accesos", description: "Historial de accesos" },
      { name: "Reportes", description: "Reportes del sistema" }
    ],

    paths: {
      // ================= MOCHILAS =================

      "/api/mochilas": {
        get: {
          tags: ["Mochilas"],
          summary: "Mostrar mochilas activas o inactivas",
          parameters: [
            {
              name: "inactivas",
              in: "query",
              required: false,
              description: "Escribe true para mostrar las mochilas desactivadas",
              schema: { type: "boolean" }
            }
          ],
          responses: {
            200: { description: "Lista de mochilas obtenida correctamente" },
            500: { description: "Error al obtener las mochilas" }
          }
        },

        post: {
          tags: ["Mochilas"],
          summary: "Registrar una mochila",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["id_categoria", "nombre", "precio", "stock"],
                  properties: {
                    id_categoria: { type: "integer", example: 1 },
                    nombre: { type: "string", example: "Mochila Cordillera" },
                    precio: { type: "number", example: 350 },
                    stock: { type: "integer", example: 12 },
                    color: { type: "string", example: "Negro" },
                    imagen: { type: "string", example: "imagen.jpg", nullable: true }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "Mochila registrada correctamente" },
            400: { description: "Datos incorrectos" },
            500: { description: "Error al registrar la mochila" }
          }
        }
      },

      "/api/mochilas/{id}": {
        get: {
          tags: ["Mochilas"],
          summary: "Buscar una mochila por ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Mochila encontrada" },
            404: { description: "Mochila no encontrada" }
          }
        },

        put: {
          tags: ["Mochilas"],
          summary: "Editar una mochila",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["id_categoria", "nombre", "precio", "stock"],
                  properties: {
                    id_categoria: { type: "integer", example: 1 },
                    nombre: { type: "string", example: "Mochila Escolar" },
                    precio: { type: "number", example: 220 },
                    stock: { type: "integer", example: 15 },
                    color: { type: "string", example: "Gris" },
                    imagen: { type: "string", example: "mochila.jpg", nullable: true }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Mochila actualizada correctamente" },
            400: { description: "Datos incorrectos" },
            404: { description: "Mochila no encontrada" }
          }
        },

        delete: {
          tags: ["Mochilas"],
          summary: "Desactivar una mochila (eliminación lógica)",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Mochila desactivada correctamente" },
            404: { description: "Mochila no encontrada o ya desactivada" }
          }
        }
      },

      "/api/mochilas/{id}/restaurar": {
        patch: {
          tags: ["Mochilas"],
          summary: "Restaurar una mochila desactivada",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Mochila restaurada correctamente" },
            404: { description: "Mochila no encontrada o ya activa" }
          }
        }
      },

      // ================= CATEGORÍAS =================

      "/api/categorias": {
        get: {
          tags: ["Categorías"],
          summary: "Mostrar categorías activas o inactivas",
          parameters: [
            {
              name: "inactivas",
              in: "query",
              required: false,
              description: "Escribe true para mostrar categorías inactivas",
              schema: { type: "boolean" }
            }
          ],
          responses: {
            200: { description: "Lista de categorías obtenida correctamente" },
            500: { description: "Error al obtener las categorías" }
          }
        },

        post: {
          tags: ["Categorías"],
          summary: "Registrar una categoría",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nombre"],
                  properties: {
                    nombre: { type: "string", example: "Escolar" },
                    descripcion: { type: "string", example: "Mochilas para estudiantes" }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "Categoría registrada correctamente" },
            400: { description: "El nombre es obligatorio" }
          }
        }
      },

      "/api/categorias/{id}": {
        get: {
          tags: ["Categorías"],
          summary: "Buscar una categoría por ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Categoría encontrada" },
            404: { description: "Categoría no encontrada" }
          }
        },

        put: {
          tags: ["Categorías"],
          summary: "Editar una categoría",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nombre"],
                  properties: {
                    nombre: { type: "string", example: "Viaje" },
                    descripcion: { type: "string", example: "Mochilas para viajes" }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Categoría actualizada correctamente" },
            400: { description: "El nombre es obligatorio" },
            404: { description: "Categoría no encontrada" }
          }
        },

        delete: {
          tags: ["Categorías"],
          summary: "Desactivar una categoría",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Categoría desactivada correctamente" },
            404: { description: "Categoría no encontrada o ya inactiva" }
          }
        }
      },

      "/api/categorias/{id}/restaurar": {
        patch: {
          tags: ["Categorías"],
          summary: "Restaurar una categoría",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Categoría restaurada correctamente" },
            404: { description: "Categoría no encontrada o ya activa" }
          }
        }
      },

      // ================= CLIENTES =================

      "/api/clientes": {
        get: {
          tags: ["Clientes"],
          summary: "Mostrar clientes activos o inactivos",
          parameters: [
            {
              name: "inactivas",
              in: "query",
              required: false,
              description: "Escribe true para mostrar clientes inactivos",
              schema: { type: "boolean" }
            }
          ],
          responses: {
            200: { description: "Lista de clientes obtenida correctamente" }
          }
        },

        post: {
          tags: ["Clientes"],
          summary: "Registrar un cliente",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nombre", "apellido"],
                  properties: {
                    nombre: { type: "string", example: "Juan" },
                    apellido: { type: "string", example: "Pérez" },
                    telefono: { type: "string", example: "70000000" },
                    correo: { type: "string", example: "juan@gmail.com" },
                    direccion: { type: "string", example: "La Paz, Bolivia" }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "Cliente registrado correctamente" },
            400: { description: "Nombre y apellido obligatorios" }
          }
        }
      },

      "/api/clientes/{id}": {
        get: {
          tags: ["Clientes"],
          summary: "Buscar un cliente por ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Cliente encontrado" },
            404: { description: "Cliente no encontrado" }
          }
        },

        put: {
          tags: ["Clientes"],
          summary: "Editar un cliente",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nombre", "apellido"],
                  properties: {
                    nombre: { type: "string", example: "María" },
                    apellido: { type: "string", example: "López" },
                    telefono: { type: "string", example: "71111111" },
                    correo: { type: "string", example: "maria@gmail.com" },
                    direccion: { type: "string", example: "Cochabamba, Bolivia" }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Cliente actualizado correctamente" },
            400: { description: "Nombre y apellido obligatorios" },
            404: { description: "Cliente no encontrado" }
          }
        },

        delete: {
          tags: ["Clientes"],
          summary: "Desactivar un cliente",
          description: "No permite desactivar clientes que tengan ventas registradas.",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Cliente desactivado correctamente" },
            400: { description: "El cliente tiene ventas registradas" },
            404: { description: "Cliente no encontrado o ya desactivado" }
          }
        }
      },

      "/api/clientes/{id}/restaurar": {
        patch: {
          tags: ["Clientes"],
          summary: "Restaurar un cliente",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Cliente restaurado correctamente" },
            404: { description: "Cliente no encontrado o ya activo" }
          }
        }
      },

      // ================= VENTAS =================

      "/api/ventas": {
        get: {
          tags: ["Ventas"],
          summary: "Mostrar ventas activas o anuladas",
          parameters: [
            {
              name: "anuladas",
              in: "query",
              required: false,
              description: "Escribe true para mostrar ventas anuladas",
              schema: { type: "boolean" }
            }
          ],
          responses: {
            200: { description: "Lista de ventas obtenida correctamente" }
          }
        },

        post: {
          tags: ["Ventas"],
          summary: "Registrar una venta",
          description: "Registra una venta, guarda sus detalles y descuenta el stock de las mochilas.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["id_cliente", "id_usuario", "items"],
                  properties: {
                    id_cliente: { type: "integer", example: 1 },
                    id_usuario: { type: "integer", example: 1 },
                    items: {
                      type: "array",
                      items: {
                        type: "object",
                        required: ["id_mochila", "cantidad"],
                        properties: {
                          id_mochila: { type: "integer", example: 1 },
                          cantidad: { type: "integer", example: 2 }
                        }
                      }
                    }
                  }
                },
                example: {
                  id_cliente: 1,
                  id_usuario: 1,
                  items: [
                    { id_mochila: 1, cantidad: 2 },
                    { id_mochila: 2, cantidad: 1 }
                  ]
                }
              }
            }
          },
          responses: {
            201: { description: "Venta registrada correctamente" },
            400: { description: "Datos incompletos, cliente o usuario inactivo, o stock insuficiente" }
          }
        }
      },

      "/api/ventas/{id}": {
        get: {
          tags: ["Ventas"],
          summary: "Consultar una venta con sus detalles",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Venta y detalles encontrados" },
            404: { description: "Venta no encontrada" }
          }
        }
      },

      "/api/ventas/{id}/anular": {
        patch: {
          tags: ["Ventas"],
          summary: "Anular una venta y devolver el stock",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" }
            }
          ],
          responses: {
            200: { description: "Venta anulada y stock devuelto correctamente" },
            400: { description: "Venta no encontrada o ya anulada" }
          }
        }
      }

      ,

      // ================= USUARIOS =================

      "/api/usuarios/registrar": {
        post: {
          tags: ["Usuarios"],
          summary: "Registrar un nuevo usuario",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["nombre_usuario", "correo", "password"],
                  properties: {
                    nombre_usuario: {
                      type: "string",
                      example: "vendedor01"
                    },
                    correo: {
                      type: "string",
                      example: "vendedor@gmail.com"
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "Vendedor123"
                    },
                    rol: {
                      type: "string",
                      enum: ["administrador", "vendedor"],
                      example: "vendedor"
                    }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "Usuario registrado correctamente" },
            400: { description: "Datos incompletos, contraseña corta o usuario duplicado" },
            500: { description: "Error al registrar el usuario" }
          }
        }
      },

      "/api/usuarios/login": {
        post: {
          tags: ["Usuarios"],
          summary: "Iniciar sesión",
          description: "Valida las credenciales, registra el acceso y genera un token JWT. Después de tres intentos fallidos, bloquea la cuenta durante 15 minutos.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["correo", "password"],
                  properties: {
                    correo: {
                      type: "string",
                      example: "vendedor@gmail.com"
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "Vendedor123"
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Inicio de sesión correcto. Devuelve el token y los datos del usuario." },
            400: { description: "Faltan el correo o la contraseña" },
            401: { description: "Correo o contraseña incorrectos" },
            403: { description: "Cuenta desactivada" },
            423: { description: "Cuenta bloqueada temporalmente" },
            500: { description: "Error al iniciar sesión" }
          }
        }
      },

      "/api/usuarios": {
        get: {
          tags: ["Usuarios"],
          summary: "Mostrar usuarios activos o inactivos",
          parameters: [
            {
              name: "inactivas",
              in: "query",
              required: false,
              description: "Escribe true para mostrar usuarios desactivados",
              schema: { type: "boolean" }
            }
          ],
          responses: {
            200: { description: "Lista de usuarios obtenida correctamente" },
            500: { description: "Error al obtener usuarios" }
          }
        }
      },

      "/api/usuarios/{id}/desactivar": {
        patch: {
          tags: ["Usuarios"],
          summary: "Desactivar un usuario",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
              example: 1
            }
          ],
          responses: {
            200: { description: "Usuario desactivado correctamente" },
            404: { description: "Usuario no encontrado o ya desactivado" },
            500: { description: "Error al desactivar el usuario" }
          }
        }
      },

      "/api/usuarios/{id}/restaurar": {
        patch: {
          tags: ["Usuarios"],
          summary: "Restaurar un usuario",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "integer" },
              example: 1
            }
          ],
          responses: {
            200: { description: "Usuario restaurado correctamente" },
            404: { description: "Usuario no encontrado o ya activo" },
            500: { description: "Error al restaurar el usuario" }
          }
        }
      },

      // ================= RECUPERACIÓN DE CONTRASEÑAS =================

      "/api/recuperacion/solicitar": {
        post: {
          tags: ["Recuperación"],
          summary: "Solicitar recuperación de contraseña",
          description: "Envía un enlace de recuperación al correo registrado. El enlace vence en 15 minutos.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["correo"],
                  properties: {
                    correo: {
                      type: "string",
                      example: "vendedor@gmail.com"
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Se muestran instrucciones genéricas de recuperación" },
            400: { description: "No se ingresó el correo electrónico" },
            500: { description: "No se pudo enviar el correo de recuperación" }
          }
        }
      },

      "/api/recuperacion/restablecer": {
        post: {
          tags: ["Recuperación"],
          summary: "Cambiar contraseña mediante un token",
          description: "Valida el token de recuperación y guarda la nueva contraseña. El token debe estar vigente.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["token", "password"],
                  properties: {
                    token: {
                      type: "string",
                      example: "token_recibido_por_correo"
                    },
                    password: {
                      type: "string",
                      format: "password",
                      minLength: 8,
                      example: "NuevaClave123"
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Contraseña actualizada correctamente" },
            400: { description: "Token inválido, vencido o contraseña incorrecta" },
            500: { description: "No se pudo cambiar la contraseña" }
          }
        }
      },

      // ================= REGISTRO DE ACCESOS =================

      "/api/accesos": {
        get: {
          tags: ["Accesos"],
          summary: "Consultar historial de accesos",
          description: "Muestra los registros de inicio de sesión exitosos y los intentos fallidos, incluyendo usuario, IP, navegador y fecha.",
          responses: {
            200: { description: "Historial de accesos obtenido correctamente" },
            500: { description: "Error al consultar el historial de accesos" }
          }
        }
      },

      // ================= REPORTES =================

      "/api/reportes/resumen": {
        get: {
          tags: ["Reportes"],
          summary: "Obtener resumen general de ventas",
          description: "Devuelve ventas realizadas, anuladas, ingresos realizados y valor de ventas anuladas.",
          responses: {
            200: { description: "Resumen general obtenido correctamente" },
            500: { description: "Error al generar el resumen de ventas" }
          }
        }
      },

      "/api/reportes/por-mes": {
        get: {
          tags: ["Reportes"],
          summary: "Obtener reporte de ventas por mes",
          description: "Agrupa las ventas realizadas y anuladas y sus importes por año y mes.",
          responses: {
            200: { description: "Reporte mensual obtenido correctamente" },
            500: { description: "Error al generar el reporte mensual" }
          }
        }
      },

      "/api/reportes/productos": {
        get: {
          tags: ["Reportes"],
          summary: "Consultar mochilas más vendidas",
          description: "Muestra unidades vendidas, unidades anuladas e ingresos generados por mochila.",
          responses: {
            200: { description: "Reporte de productos obtenido correctamente" },
            500: { description: "Error al generar el reporte de productos" }
          }
        }
      },

      "/api/reportes/historial": {
        get: {
          tags: ["Reportes"],
          summary: "Consultar historial completo de ventas",
          description: "Muestra las ventas con fecha, total, estado, cliente y usuario.",
          responses: {
            200: { description: "Historial de ventas obtenido correctamente" },
            500: { description: "Error al obtener el historial de ventas" }
          }
        }
      }

    }
  },

  apis: []
};

const swaggerSpec = swaggerJsdoc(opciones);

export default swaggerSpec;
