# FlowersBackend

API REST para Flowers, construida con Node.js, Fastify y MongoDB. Gestiona
autenticación de usuarios, un catálogo de flores y recuerdos asociados a cada
usuario.

## Requisitos

- Git.
- Node.js 20.6 o superior y npm.
- Una instancia de MongoDB local o una cuenta de MongoDB Atlas.

## Clonar y ejecutar

1. Clona el repositorio y entra en su carpeta:

   ```bash
   git clone https://github.com/xCr1s12/FlowersBackend.git
   cd FlowersBackend
   ```

2. Instala las dependencias usando el lockfile:

   ```bash
   npm ci
   ```

3. Configura MongoDB siguiendo la sección [Variables de entorno](#variables-de-entorno).

4. Crea el archivo local `.env` a partir de la plantilla:

   ```bash
   cp .env.example .env
   ```

   Completa `MONGO_URI` y `JWT_SECRET` en `.env`. No publiques ni compartas
   este archivo: está excluido de Git.

5. Inicia el servidor:

   ```bash
   npm start
   ```

   Por defecto escucha en `http://localhost:3000`. Comprueba que está activo
   con `GET http://localhost:3000/health`, que responde `{"status":"ok"}`.

### Cargar datos de demostración (opcional)

Con MongoDB configurado, ejecuta:

```bash
npm run seed
```

El seed aplica los validadores de base de datos y crea o actualiza datos de
demostración en las colecciones `users`, `usernames`, `flowers` y `keepsakes`.
La contraseña de las cuentas de demostración será el valor de
`SEED_DEMO_PASSWORD`; si no se define, el script usa `Flowers123!`. Ese valor
predeterminado es solo para desarrollo. Define una contraseña propia en `.env`
y no uses datos de demostración en una base de producción.

## Variables de entorno

| Variable | Requerida | Valor predeterminado | Uso |
|---|---|---|---|
| `MONGO_URI` | Sí | — | URI de conexión a la base MongoDB. |
| `JWT_SECRET` | Sí | — | Secreto que Fastify utiliza para firmar y verificar JWT. |
| `PORT` | No | `3000` | Puerto HTTP del servidor; debe estar entre 1 y 65535. |
| `NODE_ENV` | No | Desarrollo | Con `production` activa el logger de producción y oculta detalles internos de errores. |
| `SEED_DEMO_PASSWORD` | No | `Flowers123!` | Contraseña compartida que asigna el seed a las cuentas de demostración. Debe tener entre 8 y 72 caracteres. |

### Obtener `MONGO_URI`

Elige una de estas opciones:

- **MongoDB Atlas:** crea un proyecto y un clúster en [MongoDB Atlas](https://www.mongodb.com/atlas),
  crea un usuario de base de datos, autoriza la dirección IP del entorno que
  ejecutará la API y copia la URI de conexión desde **Connect → Drivers**.
  Sustituye el marcador de posición de la contraseña y agrega el nombre de la
  base de datos `flowers` en la URI, por ejemplo:
  `mongodb+srv://<usuario>:<contraseña>@<cluster>/<base>?retryWrites=true&w=majority`.
  Si la contraseña contiene caracteres especiales, codifícala para URL.
- **MongoDB local:** inicia MongoDB en tu equipo y usa
  `mongodb://127.0.0.1:27017/flowers`.

### Generar `JWT_SECRET`

Genera un secreto aleatorio localmente y copia la salida en `.env`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

No uses un secreto conocido ni compartas el valor. Si lo cambias, los tokens
JWT firmados con el valor anterior dejarán de ser válidos.

### Ejemplo de `.env`

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/flowers
JWT_SECRET=pega-aqui-un-secreto-aleatorio-generado-localmente
PORT=3000
NODE_ENV=development
SEED_DEMO_PASSWORD=elige-una-clave-local-de-8-a-72-caracteres
```

La plantilla `.env.example` contiene las dos variables obligatorias. Las demás
son opcionales; se pueden agregar a `.env` solo cuando se necesiten.

## Estructura del proyecto

```text
FlowersBackend/
├── database/
│   ├── queries/             # Consultas de ejemplo y demostración
│   ├── schemas/             # Validadores JSON Schema de MongoDB
│   ├── seed/                # Datos de demostración
│   ├── applySchemas.js      # Aplicar validadores a la base de datos
│   ├── connection.js        # Conexión y desconexión de MongoDB
│   └── ensureSchemas.js     # Creación/verificación de validadores
├── docs/
│   ├── img/                 # Capturas de consultas y validaciones
│   └── bd-nosql.md          # Decisiones y modelo de datos NoSQL
├── src/
│   ├── constants/           # Constantes del dominio
│   ├── controllers/         # Controladores HTTP
│   ├── middlewares/         # Autenticación, autorización y errores
│   ├── models/              # Modelos Mongoose
│   ├── repositories/        # Acceso a datos
│   ├── routes/              # Rutas de la API
│   ├── schemas/             # Validación de entrada
│   ├── services/            # Lógica de negocio
│   ├── utils/               # Errores y utilidades
│   ├── app.js               # Configuración de Fastify y rutas
│   └── server.js            # Conexión e inicio del servidor
├── .env.example             # Plantilla de variables obligatorias
├── .gitignore
├── package-lock.json
└── package.json             # Dependencias y comandos npm
```

## Rutas principales

Todas las rutas de negocio requieren autenticación JWT salvo que se indique lo
contrario.

Los JWT emitidos al registrarse o iniciar sesión expiran a los 7 días. Si el
token expira, el usuario debe iniciar sesión nuevamente para obtener uno nuevo.

| Prefijo | Funcionalidad |
|---|---|
| `GET /health` | Verificar disponibilidad; público. |
| `/auth` | Registro e inicio de sesión; `POST /register` y `POST /login` son públicos. |
| `/users` | Consultar perfil y estadísticas públicas por nombre; gestionar perfil, preferencias, correo, contraseña, experiencia y tokens push. |
| `/flowers` | Listar y consultar flores; `GET /` y `GET /:slug` son públicos. |
| `/keepsakes` | Crear, reclamar, consultar y gestionar recuerdos, favoritos y ubicación. |
| `/friendships` | Crear solicitudes, aceptar o bloquear relaciones, consultar solicitudes y mostrar amigos. |
| `/conversations` | Listar, crear o recuperar conversaciones del usuario autenticado. |
| `/messages` | Enviar mensajes y ocultarlos para uno o ambos participantes. |
| `/likes` | Gestionar likes y consultar el ranking de usuarios. |
| `/notifications` | Consultar la bandeja personal/global y actualizar lectura. |
| `/admin` | Administración de flores y notificaciones; requiere rol `admin` o una cuenta de florería con permiso `high`. |

### Notificaciones push con Expo

- La app Expo debe configurar `expo-notifications` y su `projectId`, pedir permiso
  al usuario y enviar el Expo Push Token al backend:
  `POST /users/me/push-tokens` con
  `{ "token": "ExponentPushToken[...]", "platform": "ios", "projectId": "..." }`.
  La ruta usa el usuario autenticado; un token ya registrado se reasigna al
  usuario que inicia sesión con ese dispositivo.
- Al cerrar sesión, la app puede retirar su token con
  `DELETE /users/me/push-tokens` y cuerpo `{ "token": "ExponentPushToken[...]" }`.
  El backend solo elimina el registro si token y usuario autenticado coinciden.
- Al crear una notificación personal, el backend la guarda en la bandeja y
  dispara una push en segundo plano usando `expo-server-sdk`. Esto incluye
  notificaciones automáticas de likes/amistades y las personales creadas por
  administración con `POST /admin/notifications`. Se respeta
  `preferences.notificationsEnabled`; las notificaciones globales creadas con
  `POST /admin/notifications` solo se guardan en la bandeja.
- Para enviar una notificación global también como push, administración puede
  usar `POST /admin/notifications/global-push` con el mismo formato de
  notificación y `"scope": "global"`. Se guarda en la bandeja global y se envía
  en segundo plano a los tokens Expo registrados de usuarios que no hayan
  desactivado las notificaciones.
- `EXPO_ACCESS_TOKEN` es opcional y solo se configura como secreto en el entorno
  del backend si está habilitada la seguridad del servicio de Expo. No es una
  clave de Firebase Admin. Configura en Expo/EAS las credenciales de plataforma
  (FCM v1 para Android y APNs para iOS); nunca guardes credenciales privadas en
  el cliente ni en el repositorio.
- El backend procesa únicamente los tickets inmediatos de Expo. Si un ticket
  contiene `DeviceNotRegistered`, elimina ese token. La consulta de receipts
  diferidos y los reintentos durables no forman parte de esta versión. Los
  errores de push se registran sin cancelar la acción ni borrar la notificación
  in-app.

### Experiencia

- `POST /users/me/xp` suma experiencia al usuario autenticado. El cuerpo puede
  contener `{"amount": 25}`; si se omite, suma `10`. La cantidad debe ser un
  entero entre `1` y `1000`.
- Reclamar correctamente un keepsake suma automáticamente `10` XP. Los intentos
  inválidos o códigos ya usados no conceden experiencia.
- El nivel se guarda en `progress.level`: comienza en `1` y aumenta por cada
  `100` XP totales (`level = floor(xpTotal / 100) + 1`). Por ejemplo, 99 XP
  corresponden al nivel 1 y 100 XP al nivel 2. La respuesta del endpoint
  incluye `progress.xpTotal` y `progress.level`.
- Ejecuta `node --env-file=.env database/applySchemas.js` para recalcular el
  nivel de usuarios existentes y aplicar el validador actualizado.
- `GET /users/by-username/:username/stats` es público y devuelve información
  no sensible del perfil junto con likes recibidos, amistades aceptadas, total
  de recuerdos, progreso y los recuerdos del jardín ordenados por slot. Cada
  recuerdo del jardín incluye su slot y datos públicos de la flor para mostrar
  una vista previa. No incluye correo, preferencias, mensajes ni datos del
  remitente.

### Likes

- `GET /likes/ranking` devuelve los usuarios ordenados por likes recibidos, con
  `{ "userId": "<id>", "username": "usuario", "count": 42 }`. Solo incluye
  usuarios con al menos un like recibido. En caso de empate, ordena por ID
  ascendente para mantener posiciones estables.
- `GET /likes/ranking?limit=5` limita los resultados a cinco usuarios como
  máximo. `limit` debe ser un entero positivo; si hay menos usuarios con likes,
  devuelve los que existan.
- `GET /likes/ranking/:userId` consulta la posición global de un usuario
  (desde 1) y devuelve `{ "userId": "<id>", "username": "usuario",
  "position": 1, "count": 42 }`. Para un usuario existente sin likes,
  `position` es `null` y `count` es `0`; para un usuario inexistente responde
  `404`.
- Al crear un like con `targetType: "user"`, el backend guarda una notificación
  `new_like` para el usuario destino. Los likes a jardines y recuerdos no generan
  notificaciones.

### Amistades

- `POST /friendships` crea una solicitud con `{ "recipientId": "<id de usuario>" }`.
- `PATCH /friendships/:id/status` acepta `{ "status": "accepted" }` o
  `{ "status": "blocked" }`. Solo el destinatario puede aceptar; cualquiera de
  los participantes puede bloquear la relación. El bloqueo guarda quién lo
  realizó en `blockedBy`.
- `DELETE /friendships/:id/request` cancela una solicitud `pending` de forma
  estricta: solo puede hacerlo el usuario que la envió. Responde `204` al
  cancelarla; devuelve `404` si la solicitud no existe o el usuario no
  participa, `403` si participa pero no es el solicitante y `409` si ya no está
  pendiente.
- `DELETE /friendships/:id` conserva el borrado de solicitudes pendientes y
  amistades `accepted` por cualquiera de sus participantes. Para relaciones
  `blocked`, solo quien bloqueó puede eliminarlas. Responde `204` si se eliminó
  correctamente. Al eliminar una relación `accepted` o `blocked`, también se
  eliminan las conversaciones entre ambos participantes y sus mensajes.
- `GET /friendships?status=pending&direction=sent|received` lista las
  solicitudes pendientes enviadas o recibidas por el usuario autenticado,
  ordenadas de más recientes a más antiguas.
- `GET /friendships/:userId/friends/count` devuelve
  `{ "count": 12 }` con la cantidad de relaciones `accepted` del perfil.
- `GET /friendships/:userId/friends?page=1&limit=15` devuelve un objeto con
  `friends`, `page`, `limit` y `hasMore`. Cada amigo incluye `friendshipId`
  (ID de la relación), `userId`, `username` y `avatarId`. `page` comienza en 1;
  `limit` usa 15 por defecto y admite valores entre 1 y 55. `friendshipId` se
  puede usar en `DELETE /friendships/:id`; el servidor valida que la persona
  autenticada participe en la relación.
- Las consultas de amigos requieren autenticación y permiten consultar
  cualquier perfil por ID. Si existe una relación `blocked` en cualquiera de
  las direcciones entre el usuario autenticado y el perfil consultado, tanto la
  lista como el conteo responden `404` genérico para no revelar el bloqueo.
- Todas las rutas bajo `/friendships` tienen un límite de 30 solicitudes por
  minuto y por usuario autenticado; al superarlo responden `429`.
- Las consultas requieren autenticación (`401` si falta o no es válida); los
  IDs o parámetros inválidos responden `422`, y un perfil inexistente responde
  `404`.
- Los cambios de estado que ya no coinciden con el estado esperado responden
  `409` con el mensaje `La solicitud de amistad cambió; vuelve a intentarlo`.
- Al crear una solicitud, el destinatario recibe una notificación
  `friend_request`. La notificación se elimina al cancelar, aceptar, bloquear
  o borrar la relación; si la limpieza falla, se registra el error sin cambiar
  la respuesta de la operación.
- Los documentos `blocked` creados antes de `blockedBy` requieren un backfill
  manual basado en información fiable para que su autor pueda eliminarlos. El
  comando `node --env-file=.env database/applySchemas.js` aplica el validador
  actualizado, pero no asigna `blockedBy` a documentos existentes.

### Notificaciones

- `GET /notifications?page=1&limit=20` devuelve notificaciones dirigidas al
  usuario autenticado y avisos globales, de más recientes a más antiguos. `page`
  comienza en 1 y `limit` acepta valores entre 1 y 100 (predeterminado: 20).
  La respuesta contiene `notifications`, `page`, `limit` y `hasMore`; cada
  notificación incluye `isRead` calculado para el usuario actual.
- `PATCH /notifications/:id/read` marca como leída una notificación personal o
  registra la lectura individual de un aviso global.
- `PATCH /notifications/read-all` marca como leídas todas las notificaciones
  visibles y devuelve `{ "updated": 3 }` con la cantidad actualizada.
- Las notificaciones se guardan aunque `notificationsEnabled` esté desactivado,
  para conservar el historial in-app. La entrega push no forma parte de este
  endpoint.
- La creación manual `POST /admin/notifications` sigue reservada a
  administración.

### Conversaciones

- `GET /conversations?page=1&limit=20` lista las conversaciones del usuario
  autenticado, ordenadas por actividad reciente. Responde con `conversations`,
  `page`, `limit` y `hasMore`; `limit` admite valores de 1 a 100.
- `POST /conversations` crea o recupera una conversación con
  `{ "participantId": "<id de usuario>" }`. Responde `201` al crearla y `200`
  si ya existía.
- `GET /conversations/:id/messages` devuelve los mensajes visibles para el
  participante autenticado.
- `DELETE /conversations/:id` borra el chat solo para el usuario autenticado:
  guarda su `deletedBeforeTimestamp` y no elimina mensajes ni afecta al otro
  participante. Al volver a consultar los mensajes, solo se muestran los
  creados después de ese momento. Responde `204` si se actualizó.

### Mensajes

- `POST /messages` envía un mensaje con `{ "conversationId": "<id>", "text": "..." }`.
- `PATCH /messages/:id/deletion` recibe `{ "scope": "me" }` para ocultar el
  mensaje al usuario autenticado, o `{ "scope": "everyone" }` para que su
  remitente lo anule para ambos. La anulación conserva el mensaje en la base
  de datos y el historial devuelve `isDeleted: true` con el texto
  `Este mensaje fue eliminado`.

## Comandos disponibles

- `npm start`: inicia la API.
- `npm run seed`: carga o actualiza los datos de demostración.
- `npm run q:login`, `npm run q:register`, `npm run q:inventario`,
  `npm run q:detalle`, `npm run q:favorito`, `npm run q:plantar`,
  `npm run q:quitar`, `npm run q:agregacion`, `npm run q:invalido` y
  `npm run q:explain`: ejecutan las consultas documentadas en
  `database/queries/` contra la base configurada en `.env`.
- `node --env-file=.env database/applySchemas.js`: aplica los validadores de
  MongoDB sin cargar los datos de demostración.
- `npm test`: ejecuta las pruebas con Vitest y MongoDB aislado.

Para más detalle sobre colecciones, relaciones y validaciones, consulta
[docs/bd-nosql.md](./docs/bd-nosql.md).
