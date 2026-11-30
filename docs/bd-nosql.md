# Base de datos NoSQL — Proyecto Flowers

## 1. Motor elegido y justificación

**Motor elegido:**

- MongoDB
- MongoDB Fue elegido ya que en comparacion con otros como Firebase este me puede dar un control total de sobre los datos y su manejo en la aplicacion

**Datos y consultas que justifican la elección:**

- 
- 

**Comparación concreta con una base relacional:**

<!-- Ejemplo: explicar qué ventaja aporta MongoDB al almacenar la flor embebida dentro de cada obsequio frente a múltiples joins. -->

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
    "version": "1.0",
    "acceptedAt": "2026-11-29T00:00:00.000Z"
  },
  "lastLoginAt": null,
  "createdAt": "2026-11-30T00:00:00.000Z",
  "updatedAt": "2026-11-30T00:00:00.000Z"
}
```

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
| `obsequio.flower` | Permite mostrar inventario y detalles sin cargar siempre el catálogo completo |
| `obsequio.sender` | Mantiene junto el remitente y sus datos visibles en la tarjeta |
| `obsequios` dentro de `users.stats` no se embeben; solo se mantienen contadores | <!-- Completar justificación --> |

### Datos referenciados

| Referencia | Motivo |
|---|---|
| `obsequio.ownerId -> users._id` | Cada obsequio pertenece a un usuario |
| `obsequio.flower.flowerId -> flowers._id` | Evita duplicar el registro maestro de la flor |
| `garden.ownerId -> users._id` | Asocia cada casilla al jardín del usuario |
| `garden.obsequioId -> obsequios._id` | Permite identificar el regalo plantado |

**Justificación general:**

<!-- Explicar qué pantallas leen los datos juntos y qué datos cambian poco o con frecuencia. -->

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

- 
- 
- 

**Acciones MongoDB resultantes:**

- 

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

El script usa índices únicos y actualiza o reemplaza los registros de prueba para evitar duplicados.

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
| Registro | Crear cuenta y comprobar usuario duplicado | `npm run q:register` | Captura pendiente: no hay una imagen disponible en `docs/img` |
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

Se debe registrar el resultado antes y después de crear los índices:

- Consulta usada:
- Tipo de plan antes:
- Documentos examinados antes:
- Tiempo antes:
- Índice creado:
- Tipo de plan después:
- Documentos examinados después:
- Tiempo después:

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
| <!-- Nombre de la herramienta --> | <!-- Generación, revisión o corrección utilizada --> |

### Prompts principales

1. 
2. 
3. 

### Correcciones realizadas

- 
- 
- 

### Validación humana

<!-- Explicar qué respuestas se verificaron, cuáles se descartaron y qué cambios se probaron manualmente. -->
