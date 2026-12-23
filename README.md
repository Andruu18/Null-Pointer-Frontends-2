# Cerca - Frontend

Aplicación web para acompañar a personas mayores junto a su familia y sus
cuidadores. Cada persona mayor decide quién puede ver su información.

## Tecnologías

- React, TypeScript y Vite
- React Router para las pantallas y las rutas protegidas
- TanStack Query para pedir los datos y mantenerlos actualizados
- React Hook Form para los formularios
- CSS Modules y Lucide para los estilos y los íconos

## Instalación

Se necesita Node.js, pnpm y el backend de Cerca funcionando.

1. Instalar las dependencias:

   ```bash
   pnpm install
   ```

2. Crear el archivo `.env` a partir del ejemplo:

   ```bash
   cp .env.example .env
   ```

3. Levantar la aplicación en modo desarrollo:

   ```bash
   pnpm dev
   ```

4. Abrir `http://localhost:5173`. El backend solo acepta pedidos desde esa dirección
   y desde la que tenga configurada en `FRONTEND_URL`.

## Variables de entorno

| Variable | Obligatoria | Para qué sirve |
| --- | --- | --- |
| `VITE_API_URL` | Sí | URL del backend |

Las variables que empiezan con `VITE_` quedan visibles en el navegador, por eso
acá no van claves ni contraseñas.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Levanta la aplicación y la actualiza con cada cambio |
| `pnpm build` | Revisa los tipos y genera la versión de producción en `dist` |
| `pnpm preview` | Muestra la versión de producción en la computadora |
| `pnpm lint` | Busca errores de estilo y malas prácticas |
