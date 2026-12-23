# Cerca - Frontend

Aplicación web para acompañar a personas mayores junto a su familia y sus
cuidadores. Cada persona mayor decide quién puede ver su información.

La API está en [Null-Pointer-Backend-2](https://github.com/Andruu18/Null-Pointer-Backend-2).

## Tecnologías

- React, TypeScript y Vite
- React Router para las pantallas y las rutas protegidas
- TanStack Query para pedir los datos y mantenerlos actualizados
- React Hook Form para los formularios
- CSS Modules y Lucide para los estilos y los íconos
- Web Push y un service worker para las notificaciones

## Instalación

Se necesita Node.js 22.22 o superior, pnpm y el backend de Cerca funcionando.

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone https://github.com/Andruu18/Null-Pointer-Frontends-2.git
   cd Null-Pointer-Frontends-2
   pnpm install
   ```

2. Crear el archivo `.env` a partir del ejemplo:

   ```bash
   cp .env.example .env
   ```

   Completar `VITE_API_URL` con la URL del backend. En desarrollo, `http://localhost:3001`.

3. Levantar la aplicación en modo desarrollo:

   ```bash
   pnpm dev
   ```

4. Abrir `http://localhost:5173`. El backend solo acepta pedidos desde esa dirección
   y desde la que tenga configurada en `FRONTEND_URL`.

## Variables de entorno

| Variable | Obligatoria | Para qué sirve |
| --- | --- | --- |
| `VITE_API_URL` | Sí | URL del backend, sin barra al final |

Las variables que empiezan con `VITE_` quedan visibles en el navegador, por eso
acá no van claves ni contraseñas.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Levanta la aplicación y la actualiza con cada cambio |
| `pnpm build` | Revisa los tipos y genera la versión de producción en `dist` |
| `pnpm preview` | Muestra la versión de producción en `http://localhost:4173` (hay que ponerla en `FRONTEND_URL`) |
| `pnpm lint` | Busca errores y malas prácticas en el código |

## Publicación en Vercel

`vercel.json` hace que todas las rutas carguen la aplicación, así se puede recargar
cualquier pantalla.

1. Importar el repositorio en Vercel.
2. Cargar `VITE_API_URL` con la URL del backend publicado.
3. En el backend, poner la URL del frontend en `FRONTEND_URL`.

## Cómo probarla

Conviene usar dos navegadores, uno por cada persona, con datos ficticios.

1. Registrar a una persona con el rol de cuidador/a y crear un grupo.
2. Desde el grupo, crear una invitación y copiar el código.
3. Registrar a una persona mayor y sumarla con ese código.
4. Con la persona mayor, autorizar la medicación en **Elegir quién ve qué**.
5. Con el cuidador/a, cargar un tratamiento en **Medicación**, con un horario para hoy.
   Aparece en el inicio de la persona mayor, que puede tocar **Ya lo tomé**, posponerlo
   u omitirlo.
6. Con la persona mayor, elegir al cuidador/a en **Quién recibe mi SOS**, dentro de los
   permisos, y tocar **Pedir ayuda** en el inicio.
7. Con el cuidador/a, responder el pedido en **Alertas**.
8. Con la persona mayor, analizar un mensaje sospechoso en **¿Es estafa?**.

Para recibir avisos en el dispositivo hay que activarlos en **Mi perfil** y el backend tiene
que tener configuradas las claves de Web Push. En iPhone, primero hay que agregar Cerca a la
pantalla de inicio.

## Pantallas

| Ruta | Pantalla | Quién entra |
| --- | --- | --- |
| `/login`, `/register` | Inicio de sesión y registro | Cualquiera |
| `/` | Inicio, distinto para cada rol | Con sesión iniciada |
| `/grupos` | Mis grupos | Con sesión iniciada |
| `/grupo` | Detalle del grupo | Con sesión iniciada |
| `/grupo/permisos` | Quién puede ver cada tipo de información | Con sesión iniciada; solo la persona mayor los cambia |
| `/grupo/historial` | Historial del grupo | Administrador/a del grupo |
| `/invitacion` | Sumarse a un grupo con un código | Con sesión iniciada |
| `/medicacion` | Tratamientos | Persona mayor y cuidador/a |
| `/agenda` | Actividades de la persona mayor | Persona mayor y cuidador/a |
| `/seguimiento` | Observaciones | Cuidador/a y familiar |
| `/historial` | Tomas y actividades entre dos fechas | Con sesión iniciada; está en el menú de cuidador/a y familiar |
| `/alertas` | Pedidos de ayuda | Con sesión iniciada |
| `/perfil` | Datos, foto, accesibilidad y notificaciones | Con sesión iniciada |
| `/estafa` | Análisis de mensajes sospechosos | Persona mayor |

`ProtectedRoute` pide tener la sesión iniciada y `RoleRoute` revisa el rol. Son una
ayuda para la navegación: los permisos se controlan siempre en el backend.

## Organización del código

| Carpeta | Contenido |
| --- | --- |
| `src/Pages` | Una carpeta por pantalla |
| `src/Components` | Partes que se usan en las pantallas |
| `src/Auth` | Sesión, rutas protegidas y pedidos al backend |
| `src/Hooks` | `useApi`, que pide datos e informa si está cargando o hubo un error |
| `src/Utils` | Tipos y funciones compartidas |

Los grupos, la agenda y la medicación de los inicios se actualizan solos cada 60 segundos.
Las notificaciones, cada 15, y los pedidos de ayuda, cada 5.

## Accesibilidad

Cada persona puede elegir el tamaño de letra, el alto contraste, el modo oscuro y un botón
que lee la pantalla en voz alta. Las preferencias se guardan en su cuenta.

## Pendiente

- Avisar a la familia desde el resultado de **¿Es estafa?**.
- Enviar la ubicación junto con el SOS.
- Sumar pruebas automatizadas.
