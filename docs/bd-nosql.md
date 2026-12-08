# Base de datos NoSQL — Proyecto Flowers

## 1. Motor elegido y justificación

**Motor elegido:** MongoDB.

MongoDB fue elegido por su modelo documental y su flexibilidad para representar datos jerárquicos propios de la aplicación Flowers. Permite guardar dentro de cada obsequio los datos necesarios de la flor y del remitente, de manera que la app puede mostrar el inventario y el detalle sin reconstruir constantemente relaciones complejas.

El proyecto también mantiene datos reales en documentos JSON, tipos flexibles dentro de límites controlados y validación mediante esquemas Mongoose y `$jsonSchema`. Esto ofrece casi control total sobre la estructura y las restricciones de los datos, a la vez que permite evolucionar el modelo sin depender de tablas relacionales rígidas.

**Datos y consultas que justifican la elección:**

- El inventario de obsequios se consulta por usuario, fecha de recepción, ubicación y estado de favorito.
- El detalle requiere mostrar en una sola operación la flor embebida, el remitente y el estado del obsequio.
- El jardín necesita relacionar el usuario, una casilla y el obsequio plantado.
- Las agregaciones permiten agrupar obsequios por flor y remitente, y combinar el jardín con sus obsequios mediante `$lookup`.

**Comparación concreta con una base relacional:**

En una base relacional, el detalle del obsequio exigiría relaciones y consultas con varias tablas o múltiples `JOIN` para combinar usuario, obsequio, flor y remitente. En MongoDB, los datos que siempre se muestran juntos pueden embeberse en `obsequios`, mientras que el catálogo de flores y las relaciones de propiedad se mantienen mediante referencias. Así se reduce el trabajo de lectura para las pantallas de inventario y detalle, aunque se acepta cierta duplicación controlada de datos descriptivos.

---

## 2. Modelo de datos

### Colecciones principales

El modelo contiene al menos las siguientes colecciones:

| Colección | Propósito | Documento principal |
|---|---|---|
| `users` | Usuarios, perfil y configuración | Un usuario de la aplicación |
| `flowers` | Catálogo maestro de flores | Una flor disponible |
| `obsequios` | Flores recibidas por un usuario | Un regalo con datos de la flor |
| `gardens` | Ubicación de los obsequios plantados | Una casilla ocupada |

### Ejemplo JSON por colección

#### `users`

```json
{
  "_id": "ObjectId",
  "role": "user",
  "username": "lucia.rios",
  "usernameLower": "lucia.rios",
  "email": "lucia.rios@example.com",
  "emailVerified": true,
  "displayName": "Lucía",
  "bio": "Cultivo flores y buenos momentos.",
  "avatarId": "avatar-1",
  "level": 1,
  "xp": 0,
  "stats": {
    "memories": 1,
    "inGarden": 1
  },
  "settings": {
    "notifications": true,
    "sounds": true,
    "ambientMusic": false,
    "language": "es"
  },
  "terms": {
    "version": "1.2",
    "acceptedAt": "2026-11-29T00:00:00.000Z"
  },
  "lastLoginAt": null,
  "createdAt": "2026-11-30T00:00:00.000Z",
  "updatedAt": "2026-11-30T00:00:00.000Z"
}
```

Las cuentas nuevas reciben `role: "user"` por defecto. Solo las cuentas con
`role: "admin"` pueden crear flores mediante `POST /admin/flowers`; el registro
público no permite asignar ese rol. Para promover una cuenta, un operador debe
actualizarla directamente en MongoDB, por ejemplo:

```js
db.users.updateOne(
  { authUid: "UID_DE_LA_CUENTA" },
  { $set: { role: "admin" } },
);
```

La versión vigente de los términos y la política de privacidad es la **1.2**, publicada en [FlowersApp — Términos y Política de Privacidad](https://flowersapp-terminos.vercel.app/). El backend registra esa versión y la fecha en que cada usuario la aceptó.

> Completar con el tipo real de `_id` y explicar los campos calculados o derivados.

#### `flowers`

```json
{
  "_id": "ObjectId",
  "slug": "rosa-roja",
  "name": {
    "es": "Rosa roja",
    "en": "Red rose"
  },
  "imageUrl": "/images/flowers/rosa-roja.webp",
  "badge": "romance",
  "order": 1,
  "isActive": true,
  "createdAt": "2026-11-30T00:00:00.000Z",
  "updatedAt": "2026-11-30T00:00:00.000Z"
}
```

#### `obsequios`

```json
{
  "_id": "ObjectId",
  "ownerId": "ObjectId",
  "flower": {
    "flowerId": "ObjectId",
    "slug": "rosa-roja",
    "name": {
      "es": "Rosa roja",
      "en": "Red rose"
    },
    "imageUrl": "/images/flowers/rosa-roja.webp",
    "badge": "romance"
  },
  "message": "Que esta flor te recuerde cuánto te aprecio.",
  "sender": {
    "uid": null,
    "name": "Clara Méndez",
    "avatarId": "avatar-1"
  },
  "receivedAt": "2026-11-29T00:00:00.000Z",
  "isFavorite": true,
  "location": "garden"
}
```

#### `gardens`

```json
{
  "_id": "ObjectId",
  "ownerId": "ObjectId",
  "slot": 1,
  "obsequioId": "ObjectId",
  "plantedAt": "2026-11-29T00:00:00.000Z",
  "createdAt": "2026-11-30T00:00:00.000Z",
  "updatedAt": "2026-11-30T00:00:00.000Z"
}
```

### Diagrama de colecciones y relaciones

```mermaid
flowchart LR
    U[users]
    F[flowers]
    O[obsequios]
    G[gardens]

    U -->|ownerId| O
    F -->|referencia/flower.flowerId| O
    U -->|ownerId| G
    O -->|obsequioId| G
```


---

## 3. Decisiones de modelado

### Datos embebidos

| Dato embebido | Motivo |
|---|---|
| `obsequio.flower` | El catálogo `flowers` define la flor maestra, pero se embeber en el obsequio una copia de los datos visibles (`flowerId`, `slug`, nombre, imagen y badge). Así, el inventario y el detalle pueden mostrar la información de la flor sin consultar otra colección en cada lectura. |
| `obsequio.sender` | Mantiene junto el remitente y los datos usados por la tarjeta del obsequio, como nombre y avatar. |
| Contadores dentro de `users.stats` | Los campos `memories` e `inGarden` se mantienen como contadores calculados y no se duplica el arreglo completo de obsequios. Esto permite mostrar rápidamente el resumen del perfil sin cargar todos los documentos relacionados. |

### Datos referenciados

| Referencia | Motivo |
|---|---|
| `obsequio.ownerId -> users._id` | Cada obsequio pertenece a un usuario |
| `obsequio.flower.flowerId -> flowers._id` | Evita duplicar el registro maestro de la flor |
| `garden.ownerId -> users._id` | Asocia cada casilla al jardín del usuario |
| `garden.obsequioId -> obsequios._id` | Permite identificar el regalo plantado |

**Justificación general:**

Las pantallas de inventario, detalle y jardín leen juntas la información del obsequio, la flor embebida y el estado de ubicación o favorito. Por eso estos datos se conservan dentro de `obsequios`. `flowers` permanece como catálogo maestro para evitar crear duplicados de catálogo y conservar el identificador de referencia; `users` controla la propiedad y el perfil. El usuario y el jardín se referencian porque sus documentos tienen vida propia y pueden cambiar sin obligar a actualizar todos los obsequios. Los datos descriptivos copiados pueden sincronizarse al consultar o plantar el obsequio, mientras que las relaciones por identificador se usan para actualizaciones y agregaciones.

---

## 4. Esquema y validación

Se aplican validadores `$jsonSchema` a las cuatro colecciones mediante `database/seed/seed.js` y esquemas Mongoose.

- Archivos de esquema: [database/schema/](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/schema)
- Validadores: [database/seed/seed.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/seed.js)
- Esquema alternativo/compartido: [database/schema/validators.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/schema/validators.js)
- Prueba de inserción inválida: [database/queries/09-insert-invalido.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/queries/09-insert-invalido.js)

Campos obligatorios, tipos y restricciones principales:

- `users`: usuario, correo, hash de contraseña, nivel, XP, estadísticas, preferencias y términos.
- `flowers`: `slug`, nombres en español e inglés e imagen.
- `obsequios`: propietario, flor embebida, remitente, fecha, favorito y ubicación permitida.
- `gardens`: propietario, casilla entre 1 y 12 y obsequio.

### Evidencia de rechazo

Ejecutar:

```bash
npm run q:invalido
```

Captura del resultado:

![Inserciones inválidas rechazadas](./img/invalid-query.png)

Validaciones visuales de las colecciones:

![Validación de flores](./img/flowers-validation.png)

![Validación de usuarios](./img/users-validation.png)

![Validación de obsequios](./img/obsequios-validation.png)

![Validación de jardines](./img/garden-validation.png)

**Campos clave probados:**

- `location` solo acepta `inventory`, `home` o `garden`; se rechaza el valor `balcon`.
- `receivedAt` debe almacenarse como fecha BSON y no como texto.
- `slot` debe ser un entero entre `1` y `12`; se rechaza la casilla `13`.
- `username` debe tener al menos 3 caracteres, el correo debe tener formato válido y `displayName` no puede superar 16 caracteres.

**Acciones MongoDB resultantes:**

- Los intentos inválidos por Mongoose y por inserción directa de MongoDB muestran `RECHAZADO`.
- Las reglas actúan tanto en la aplicación como en la colección, por lo que no basta con omitir Mongoose.
- Si una inserción llega a aceptarse, el script la elimina inmediatamente para no dejar datos de prueba inválidos.

---

## 5. Datos de prueba

El script idempotente carga datos realistas:

- 10 flores en `flowers`.
- 10 usuarios en `users`.
- 10 obsequios relacionados en `obsequios`.
- 10 entradas en `gardens`.

Archivo principal:

- [database/seed/seed.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/seed.js)
- [database/seed/flowers.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/flowers.js)
- [database/seed/users.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/users.js)
- [database/seed/obsequios.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/obsequios.js)
- [database/seed/garden.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/garden.js)

El script usa índices únicos y actualiza o reemplaza los registros de prueba para evitar duplicados. Las relaciones se construyen con los documentos reales: cada obsequio pertenece a uno de los 10 usuarios, conserva la referencia de su flor embebida y puede aparecer en una casilla del jardín del propietario. La carga también sincroniza las estadísticas `memories` e `inGarden` después de crear los obsequios y jardines.

Las ejecuciones repetidas fueron comprobadas: al volver a ejecutar `npm run seed`, los datos principales siguen asociados entre sí y no generan duplicados gracias a las claves únicas y a la limpieza/reemplazo controlado de la colección `gardens`.

Capturas de carga:

![Carga general de datos](./img/Seed.png)

![Carga de flores](./img/Flowers-seed.png)

![Carga de usuarios](./img/user-seed.png)

![Carga de obsequios](./img/obsequios-seed.png)

![Carga de jardines](./img/garden-seed.png)
---

## 6. Consultas


| Pantalla | Operación | Script | Resultado/captura |
|---|---|---|---|
| Login | Buscar usuario, verificar contraseña y actualizar `lastLoginAt` | `npm run q:login` | ![Login](./img/login-query.png) |
| Registro | Crear cuenta y comprobar que el nombre de usuario no esté duplicado | `npm run q:register` | Captura pendiente: ejecutar el script y guardar el resultado como `docs/img/register-query.png` |
| Inventario | Listar, ordenar y filtrar obsequios | `npm run q:inventario` | ![Inventario](./img/inventario-query.png) |
| Detalle de flor | Buscar un obsequio por ID | `npm run q:detalle` | ![Detalle](./img/detalle-flor-query.png) |
| Favoritos | Actualizar `isFavorite` | `npm run q:favorito` | ![Favorito](./img/favorito-query.png) |
| Jardín | Plantar un obsequio, verificar la casilla y actualizar estadísticas | `npm run q:plantar` | Captura pendiente: no hay una imagen disponible en `docs/img` |
| Jardín | Quitar un obsequio y actualizar estadísticas | `npm run q:quitar` | ![Quitar del jardín](./img/quitar-flor-query.png) |
| Inventario o resumen | Agregación por tipo de flor, `$lookup` de jardín y agrupación de remitentes | `npm run q:agregacion` | ![Agregación](./img/agregaciom-query.png) |

### Operaciones CRUD incluidas

- **Crear:** registro de usuario y plantado de obsequio.
- **Leer:** login, inventario, detalle y consultas agregadas.
- **Actualizar:** favorito, último acceso y ubicación del obsequio.
- **Eliminar:** quitar un obsequio del jardín.

### Agregaciones

El script [database/queries/08-agregacion.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/queries/08-agregacion.js) incluye:

- `$match` y `$group`.
- `$lookup`.
- Segunda agrupación global por remitente.

### Capturas disponibles

#### Registro

La consulta verifica disponibilidad con `usernameLower`, elimina previamente el usuario de demostración si existe y crea `nuevo_jardinero`. Después intenta crear el mismo usuario otra vez para comprobar que el índice único rechaza el duplicado.

<!-- Insertar aquí después de ejecutar y guardar la captura: ![Consulta de registro](./img/register-query.png) -->

#### Inicio de sesión

![Consulta de login](./img/login-query.png)

#### Inventario

![Consulta de inventario](./img/inventario-query.png)

#### Detalle del obsequio

![Consulta de detalle](./img/detalle-flor-query.png)

#### Favorito

![Consulta para alternar favorito](./img/favorito-query.png)

#### Retiro del jardín

![Consulta para quitar una flor del jardín](./img/quitar-flor-query.png)

#### Agregación

![Resultado de las agregaciones](./img/agregaciom-query.png)

---

## 7. Índices

Ejecutar:

```bash
npm run q:explain
```

| Índice | Colección | Consulta acelerada | Tipo |
|---|---|---|---|
| `usernameLower: 1` | `users` | Buscar usuario al iniciar sesión | Único |
| `email: 1` | `users` | Validar correo disponible o localizar cuenta | Único |
| `slug: 1` | `flowers` | Buscar una flor por identificador | Único |
| `ownerId: 1, receivedAt: -1` | `obsequios` | Inventario ordenado por regalos recientes | Compuesto |
| `ownerId: 1, isFavorite: 1, receivedAt: -1` | `obsequios` | Listar favoritos recientes | Compuesto |
| `ownerId: 1, location: 1` | `obsequios` | Separar inventario, casa y jardín | Compuesto |
| `ownerId: 1, slot: 1` | `gardens` | Buscar la casilla de un usuario | Único compuesto |
| `obsequioId: 1` | `gardens` | Evitar plantar el mismo obsequio dos veces | Único |

### Evidencia con `explain()`

Se registró el resultado con 10 documentos en `obsequios`.

| Consulta | Plan antes | Documentos antes | Plan después | Documentos después | Índice creado |
|---|---|---:|---|---:|---|
| Recientes | `SORT > COLLSCAN` | 10 | `LIMIT > FETCH > IXSCAN` | 1 | `ownerId_1_receivedAt_-1` |
| Favoritos | `SORT > COLLSCAN` | 10 | `FETCH > IXSCAN` | 1 | `ownerId_1_isFavorite_1_receivedAt_-1` |

- Tiempo reportado antes: 0 ms para ambas consultas.
- Tiempo reportado después: 1 ms para ambas consultas.
- Documentos devueltos: 1 para cada consulta en la base actual.
- Claves de índice examinadas después: 1 para cada consulta.

Para ambas consultas se pasó de un recorrido completo de colección con ordenamiento (`COLLSCAN`) a una búsqueda indexada (`IXSCAN`). Este resultado muestra una reducción de 10 a 1 documento examinados por consulta.

Captura:

![Explain antes y después](./img/explain-query.png)

---

## 8. Cómo ejecutarlo

### Requisitos

- Node.js 18 o superior.
- Cuenta o instancia de MongoDB.
- Dependencias del proyecto instaladas.

### Configuración

1. Instalar dependencias:

```bash
npm install
```

2. Crear `.env` a partir de `.env.example`:

```bash
cp .env.example .env
```

3. Completar `MONGO_URI` en `.env` sin subir credenciales reales al repositorio:

```env
MONGO_URI=
```

### Crear y cargar la base

```bash
npm run seed
```

La ejecución puede repetirse; el script actualiza o reemplaza los datos de prueba relacionados.

### Ejecutar consultas

```bash
npm run q:login
npm run q:register
npm run q:inventario
npm run q:detalle
npm run q:favorito
npm run q:plantar
npm run q:quitar
npm run q:agregacion
npm run q:invalido
npm run q:explain
```

### Resultados esperados

- 
- 
- 

---

## 9. Uso de IA generativa

### Herramientas utilizadas

| Herramienta | Uso |
|---|---|
| GitHub Copilot en VS Code | Revisión del repositorio, identificación de apartados faltantes, corrección de la semilla y estructuración/completado del informe. |

### Prompts principales

1. "Revisa el repositorio y el PDF para identificar qué falta según la rúbrica."
2. "Arregla la semilla para que pueda ejecutarse de forma repetible sin duplicados."
3. "Crea la estructura de `docs/bd-nosql.md` y completa las capturas disponibles en `docs/img`."
4. "Completa el informe y haz preguntas paso a paso antes de modificar cada apartado."

### Correcciones realizadas

- Se detectó y corrigió la falla `E11000 duplicate key` de la colección `gardens` al repetir el seed.
- Se hizo que la carga elimine y reinserté los jardines de prueba asociados a los usuarios y obsequios semilla.
- Se estructuró el informe con las siete áreas exigidas por la rúbrica y se enlazaron las capturas existentes.
- Se añadieron descripciones de embebido, referencias, validación y repetibilidad.

### Validación humana

Los cambios fueron revisados y ejecutados manualmente. Se comprobó `npm run seed` dos veces consecutivas y se verificó que ambas ejecuciones finalizan correctamente. También se ejecutó `npm run q:agregacion` después de la carga y se revisó que las rutas de las imágenes enlazadas existieran en `docs/img`. Las indicaciones de la IA se contrastaron con la rúbrica y con el código real del repositorio; los comentarios pendientes se mantienen únicamente en apartados que requieren información personal o nueva evidencia visual.
