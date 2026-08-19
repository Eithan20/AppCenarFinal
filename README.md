# AppCenar (web)

Aplicación web de AppCenar (Express + Handlebars + Bootstrap), conectada
**directamente a MongoDB con Mongoose** — sin dependencias de ninguna API
externa. Toda la persistencia (usuarios con roles vía discriminators,
productos, pedidos, sesiones) vive en esta misma base de datos.

## Requisitos

- Node.js 18+
- MongoDB accesible (local vía Docker, o Atlas en producción — ver sección
  de Base de datos más abajo).

## Base de datos

Este proyecto **se conecta directamente a MongoDB con Mongoose** (ver
`config/db.js`, `models/*.js`). No depende de ninguna API externa; toda la
persistencia (usuarios, productos, pedidos, sesiones vía `connect-mongo`,
etc.) ocurre en esta misma base de datos.

### Opción A: MongoDB local con Docker (recomendado para desarrollo)

Se incluye un `docker-compose.yml` que levanta MongoDB en tu máquina:

```bash
docker compose up -d
```

Esto expone MongoDB en `127.0.0.1:27017`, que ya coincide con lo que trae
`.env.development`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/appcenar_dev
```

Para detenerlo: `docker compose down` (o `docker compose down -v` para
borrar también los datos guardados).

### Opción B: MongoDB Atlas (para producción / Railway)

En producción, Railway inyecta las variables de entorno directamente (no se
lee ningún `.env`), así que ahí debes configurar `MONGODB_URI` apuntando a
un cluster de [MongoDB Atlas](https://www.mongodb.com/cloud/atlas):

```
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster0.xxxxx.mongodb.net/appcenar_prod
```

Pasos: crea un cluster gratuito M0 → crea un usuario de base de datos en
"Database Access" → permite acceso desde cualquier IP en "Network Access"
(`0.0.0.0/0`, ya que Railway usa IPs dinámicas) → copia el connection string
desde "Connect" → "Drivers" y pégalo como variable `MONGODB_URI` en el panel
de Railway (Settings → Variables).

## Instalación y ejecución

```bash
npm install
cp .env.example .env.development
```

Edita `.env.development` con tus propios valores (ver sección de Base de
datos arriba para `MONGODB_URI`, y completa las credenciales SMTP si
quieres que los correos de confirmación/recuperación se envíen de verdad).

```bash
docker compose up -d   # levanta MongoDB local (Opción A)
npm run dev             # http://localhost:3001
```

Abre `http://localhost:3001`. Para crear datos iniciales (categorías, tipos
de comercio, admin por defecto, etc.) revisa `scripts/seed.js`:

```bash
npm run seed
```

## Estructura del proyecto

- `config/db.js` — conexión a MongoDB con Mongoose (`connectDB`).
- `models/User.js` + `models/roles/*.js` — esquema base de usuario con
  discriminators de Mongoose (`Client`, `Delivery`, `Commerce`, `Admin`),
  todos guardados en la colección `users`.
- `models/*.js` — el resto de esquemas de Mongoose (productos, pedidos,
  direcciones, categorías, favoritos, tipos de comercio, configuración).
- `middlewares/auth.js` — protege rutas (`requireAuth`) y por rol
  (`requireRole`) usando `req.session.user`.
- `controllers/*.js` — lógica de cada rol/pantalla, consultando los modelos
  de Mongoose directamente.
- `APP_ITBIS_DISPLAY` (variable de entorno) — porcentaje de ITBIS mostrado
  en el checkout antes de confirmar el pedido.
- Correos de activación/recuperación de contraseña: se envían con
  Nodemailer usando las credenciales `SMTP_*` del `.env`. Si no están
  configuradas, revisa la consola para ver el error o el enlace generado.
