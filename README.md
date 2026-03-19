# Laboratorio 4: Sistema de Abastecimiento y Entregas para Ollas Comunes de Villa El Salvador

## Contexto

En Villa El Salvador, diversas ollas comunes y comedores populares solicitan de forma periódica insumos como arroz, lentejas, aceite, leche, conservas y productos de higiene para atender a familias en situación vulnerable. Cuando la coordinación se realiza por llamadas, mensajes de WhatsApp y hojas de cálculo aisladas, se presentan problemas frecuentes: solicitudes duplicadas, falta de control de stock, lotes vencidos, demoras en las entregas y poca trazabilidad de qué productos fueron aprobados, despachados y recibidos.

## Objetivo del proyecto

Construir una aplicación Vue que permita registrar y gestionar ollas comunes, productos, ingresos de lotes al almacén, solicitudes de abastecimiento, entregas y movimientos de stock, manteniendo trazabilidad completa del proceso desde la solicitud hasta la entrega final.

## Alcance

Se trabajará con las siguientes entidades relacionadas:

- OllaComun
- Producto
- LoteIngreso
- SolicitudAbastecimiento
- Entrega
- MovimientoStock

---

# Entidad OllaComun

Representa una olla comun registrada en el sistema.

## Campos

- `id` numerico, lo maneja JSON Server
- `codigo` autogenerado con formato `OC-YYYY-NNNN`
- `nombre` obligatorio
- `sector` lista fija: `Sector 1`, `Sector 2`, `Sector 3`, `Sector 4`, `Sector 5`, `Sector 6`
- `direccion` obligatoria
- `responsable` obligatorio
- `contacto` obligatorio, telefono o correo
- `personasAtendidas` obligatorio, mayor a 0
- `estado` lista fija: `Activa`, `Inactiva`, `Suspendida`
- `fechaRegistro` formato `YYYY-MM-DD`

---

# Entidad Producto

Representa un producto disponible para solicitudes y despacho.

## Campos

- `id` numerico, lo maneja JSON Server
- `sku` autogenerado con formato `PR-YYYY-NNNN`
- `nombre` obligatorio
- `categoria` lista fija: `Granos`, `Aceites`, `Lacteos`, `Conservas`, `Higiene`, `Otros`
- `unidadMedida` lista fija: `kg`, `litro`, `unidad`, `paquete`, `caja`
- `stockMinimo` obligatorio, mayor o igual a 0
- `perecible` booleano
- `activo` booleano

## Campo derivado

- `stockDisponible` se puede calcular sumando la `cantidadDisponible` de los lotes disponibles del producto

---

# Entidad LoteIngreso

Representa el ingreso de un lote al almacen.

## Campos

- `id` numerico, lo maneja JSON Server
- `codigoLote` autogenerado con formato `LT-YYYY-NNNN`
- `productoId` clave foranea hacia `Producto`
- `fechaIngreso` formato `YYYY-MM-DD`
- `fechaVencimiento` obligatoria si el producto es perecible
- `cantidadIngresada` obligatoria, mayor a 0
- `cantidadDisponible` obligatoria, inicia igual a `cantidadIngresada`
- `proveedor` obligatorio
- `costoUnitario` opcional
- `estado` lista fija: `Disponible`, `Agotado`, `Vencido`

---

# Entidad SolicitudAbastecimiento

Representa una solicitud realizada por una olla comun. Esta entidad contiene un detalle de items.

## Campos

- `id` numerico, lo maneja JSON Server
- `codigo` autogenerado con formato `SOL-YYYY-NNNN`
- `ollaId` clave foranea hacia `OllaComun`
- `fechaSolicitud` formato `YYYY-MM-DD`
- `periodo` formato `YYYY-MM`
- `prioridad` lista fija: `Normal`, `Alta`, `Urgente`
- `estado` lista fija: `Borrador`, `Enviada`, `Observada`, `Aprobada`, `Despachada`, `Entregada`, `Parcial`, `Cancelada`
- `fechaLimiteRevision` formato `YYYY-MM-DD`, calculada segun prioridad
- `comentarioSolicitud` opcional
- `comentarioRevision` opcional
- `detalles` arreglo de items

## Estructura de `detalles`

Cada item del detalle tendrá:

- `productoId`
- `cantidadSolicitada`
- `cantidadAprobada`
- `comentarioItem` opcional

## Regla de fecha limite de revision

La `fechaLimiteRevision` se calcula automaticamente segun la prioridad:

- `Urgente`: 1 dia
- `Alta`: 2 dias
- `Normal`: 4 dias

---

# Entidad Entrega

Representa el despacho y la entrega de una solicitud aprobada.

## Campos

- `id` numerico, lo maneja JSON Server
- `codigo` autogenerado con formato `ENT-YYYY-NNNN`
- `solicitudId` clave foranea hacia `SolicitudAbastecimiento`
- `fechaProgramada` formato `YYYY-MM-DD`
- `fechaDespacho` opcional
- `fechaEntrega` opcional
- `estadoEntrega` lista fija: `Programada`, `Despachada`, `En ruta`, `Entregada`, `Con incidencia`
- `responsableAlmacen` obligatorio
- `responsableRecepcion` opcional
- `comentario` opcional
- `itemsEntregados` arreglo de items

## Estructura de `itemsEntregados`

Cada item entregado tendrá:

- `productoId`
- `loteId`
- `cantidad`

---

# Entidad MovimientoStock

Permite mantener trazabilidad de todos los ingresos y salidas de almacen.

## Campos

- `id` numerico, lo maneja JSON Server
- `productoId` clave foranea hacia `Producto`
- `loteId` clave foranea hacia `LoteIngreso`
- `fecha` formato `YYYY-MM-DD`
- `tipoMovimiento` lista fija: `Ingreso`, `Salida`, `Ajuste`
- `cantidad` obligatoria
- `referenciaTipo` lista fija: `Lote`, `Solicitud`, `Entrega`, `Ajuste`
- `referenciaId` id relacionado
- `comentario` opcional

---

# Funcionalidades

## 1. Dashboard principal

La aplicacion debe mostrar un dashboard con indicadores generales.

### Indicadores sugeridos

- total de ollas comunes activas
- total de personas atendidas
- solicitudes pendientes de revision
- solicitudes vencidas
- entregas realizadas en el mes
- productos con stock bajo
- lotes por vencer en los proximos 15 dias

### Visualizaciones sugeridas

- grafico por estado de solicitudes
- grafico por categoria de productos
- ranking de ollas comunes con mayor cantidad de solicitudes

---

## 2. Modulo de ollas comunes

### Listado de ollas comunes

Tabla con columnas sugeridas:

- codigo
- nombre
- sector
- responsable
- personasAtendidas
- estado
- fechaRegistro

### Funcionalidades

- buscador por codigo, nombre o responsable
- filtros por sector
- filtros por estado
- boton Nueva olla comun
- acciones por fila:
  - Ver detalle
  - Editar
  - Eliminar con confirmacion

### Formulario de olla comun

Mismo formulario para crear y editar.

---

## 3. Modulo de productos

### Listado de productos

Tabla con columnas sugeridas:

- sku
- nombre
- categoria
- unidadMedida
- stockMinimo
- stockDisponible
- perecible
- activo

### Funcionalidades

- buscador por sku o nombre
- filtros por categoria
- filtros por perecible
- filtros por activo
- indicador visual de stock bajo
- boton Nuevo producto
- acciones por fila:
  - Ver detalle
  - Editar
  - Eliminar con confirmacion

### Formulario de producto

Mismo formulario para crear y editar.

---

## 4. Modulo de lotes de ingreso

### Listado de lotes

Tabla con columnas sugeridas:

- codigoLote
- producto
- proveedor
- fechaIngreso
- fechaVencimiento
- cantidadIngresada
- cantidadDisponible
- estado

### Funcionalidades

- buscador por codigoLote o proveedor
- filtros por producto
- filtro de lotes por vencer
- filtro por estado
- boton Nuevo lote
- acciones por fila:
  - Ver detalle
  - Editar
  - Eliminar con confirmacion

### Formulario de lote

Al crear un lote se debe:

- guardar el lote
- registrar automaticamente un `MovimientoStock` con:
  - `tipoMovimiento`: `Ingreso`
  - `referenciaTipo`: `Lote`
  - `referenciaId`: id del lote creado

---

## 5. Modulo de solicitudes de abastecimiento

### Listado de solicitudes

Tabla con columnas sugeridas:

- codigo
- olla comun
- periodo
- prioridad
- estado
- fechaSolicitud
- fechaLimiteRevision
- total de items

### Funcionalidades

- buscador por codigo o nombre de olla
- filtros por estado
- filtros por prioridad
- filtros por periodo
- filtros por sector de la olla comun
- boton Nueva solicitud
- acciones por fila:
  - Ver detalle
  - Editar
  - Eliminar con confirmacion

### Formulario de solicitud

Mismo formulario para crear y editar mientras el estado sea `Borrador` u `Observada`.

Debe incluir:

- seleccion de olla comun
- fecha de solicitud
- periodo
- prioridad
- comentario de solicitud
- detalle dinamico de items

### Cada item del detalle debe permitir

- seleccionar producto
- ingresar cantidad solicitada
- ingresar cantidad aprobada
- comentario opcional
- eliminar item

### Al crear una solicitud

Se debe:

- generar codigo `SOL-YYYY-NNNN`
- calcular `fechaLimiteRevision`
- guardar la solicitud
- iniciar con estado `Borrador` o `Enviada` segun la estrategia definida

### Reglas del detalle

- debe existir al menos 1 item
- no se permiten productos repetidos
- `cantidadSolicitada` debe ser mayor a 0
- `cantidadAprobada` no puede ser negativa
- `cantidadAprobada` no puede ser mayor a `cantidadSolicitada`

---

## 6. Revision de solicitudes

Pantalla de detalle de la solicitud con tarjeta resumen y tabla de items.

### Debe mostrar

- datos de la olla comun
- datos de la solicitud
- estado actual
- fecha limite de revision
- detalle de productos solicitados y aprobados
- stock disponible por producto
- boton Aprobar
- boton Observar
- boton Cancelar
- boton Generar entrega, solo si la solicitud fue aprobada

### Reglas de revision

#### Al aprobar

- la solicitud cambia a estado `Aprobada`
- debe existir al menos un item con `cantidadAprobada > 0`
- no se puede aprobar una cantidad mayor al stock disponible actual del producto

#### Al observar

- la solicitud cambia a estado `Observada`
- `comentarioRevision` es obligatorio

#### Al cancelar

- la solicitud cambia a estado `Cancelada`
- `comentarioRevision` recomendado

---

## 7. Modulo de entregas

### Flujo general

Una entrega representa el proceso de despacho y recepcion de una solicitud aprobada.

### Estados sugeridos

- `Programada`
- `Despachada`
- `En ruta`
- `Entregada`
- `Con incidencia`

### Listado de entregas

Tabla con columnas sugeridas:

- codigo
- solicitud
- olla comun
- fechaProgramada
- fechaDespacho
- fechaEntrega
- estadoEntrega
- responsableAlmacen

### Funcionalidades

- buscador por codigo o solicitud
- filtros por estadoEntrega
- filtros por rango de fechas
- acciones por fila:
  - Ver detalle
  - Editar
  - Registrar despacho
  - Registrar entrega

### Crear entrega

Solo se puede crear desde una solicitud `Aprobada`.

Al crear la entrega se debe:

- generar codigo `ENT-YYYY-NNNN`
- guardar la entrega con estado `Programada`

### Registrar despacho

Al registrar despacho se debe:

- seleccionar los lotes que abasteceran cada producto
- registrar `fechaDespacho`
- actualizar `estadoEntrega` a `Despachada`
- descontar `cantidadDisponible` de cada lote usado
- si la `cantidadDisponible` de un lote llega a 0, cambiar estado del lote a `Agotado`
- registrar un `MovimientoStock` tipo `Salida` por cada item o lote afectado
- actualizar la solicitud a estado `Despachada`

### Registrar entrega final

Al registrar recepcion se debe:

- guardar `fechaEntrega`
- actualizar `responsableRecepcion`
- registrar comentario si corresponde
- si todo fue entregado correctamente:
  - `estadoEntrega = Entregada`
  - solicitud pasa a `Entregada`
- si hubo faltantes o problemas:
  - `estadoEntrega = Con incidencia`
  - solicitud pasa a `Parcial`

---

## 8. Modulo de movimientos de stock

### Listado de movimientos

Tabla con columnas sugeridas:

- fecha
- producto
- lote
- tipoMovimiento
- cantidad
- referenciaTipo
- referenciaId
- comentario

### Funcionalidades

- filtro por producto
- filtro por tipoMovimiento
- filtro por rango de fechas
- vista de historial o kardex simple

---

# Autogeneracion de codigos

## Formatos

### Olla comun

`OC-YYYY-NNNN`

Ejemplos:

- `OC-2026-0001`
- `OC-2026-0002`

### Producto

`PR-YYYY-NNNN`

Ejemplos:

- `PR-2026-0001`
- `PR-2026-0002`

### Lote

`LT-YYYY-NNNN`

Ejemplos:

- `LT-2026-0001`
- `LT-2026-0002`

### Solicitud

`SOL-YYYY-NNNN`

Ejemplos:

- `SOL-2026-0001`
- `SOL-2026-0002`

### Entrega

`ENT-YYYY-NNNN`

Ejemplos:

- `ENT-2026-0001`
- `ENT-2026-0002`

## Regla general

El correlativo incrementa dentro del mismo año. Al cambiar el año, vuelve a `0001`.

## Implementacion sugerida

Al presionar Guardar en crear:

1. obtener el ultimo registro desde la API ordenado por `id` descendente
2. revisar si el codigo corresponde al mismo año actual
3. si es del mismo año, sumar 1 al correlativo
4. si no existe o es de otro año, iniciar en `0001`

### Ejemplo de endpoint sugerido

```http
GET /solicitudes?_sort=id&_order=desc&_limit=1
```

La misma logica aplica para las demas entidades que manejan codigo.

---

# Reglas de negocio

## Reglas generales

1. una olla comun con estado `Inactiva` o `Suspendida` no puede crear nuevas solicitudes
2. una solicitud debe tener al menos un item
3. no se permiten productos repetidos dentro del detalle de una solicitud
4. no se puede aprobar mas cantidad de la solicitada
5. no se puede despachar mas stock del disponible
6. un lote vencido no puede usarse en un despacho
7. si el producto es perecible, el lote debe tener fecha de vencimiento
8. si `cantidadDisponible` llega a 0, el lote pasa a estado `Agotado`
9. si la fecha actual supera la fecha de vencimiento, el lote debe considerarse `Vencido`
10. no se puede crear una solicitud duplicada para la misma olla y el mismo periodo si ya existe una solicitud no cancelada
11. una entrega solo puede generarse desde una solicitud `Aprobada`
12. una solicitud `Cancelada` ya no debe permitir nuevas acciones operativas

## Regla FEFO simplificada

Para productos perecibles, al momento del despacho el sistema debe sugerir primero los lotes con fecha de vencimiento mas proxima.

---

# Validaciones

## Validaciones de OllaComun

- `nombre` obligatorio
- `sector` obligatorio
- `direccion` obligatoria, minimo 5 caracteres
- `responsable` obligatorio
- `contacto` obligatorio
- `personasAtendidas` obligatorio, mayor a 0
- `estado` obligatorio
- `fechaRegistro` obligatoria

## Validaciones de Producto

- `nombre` obligatorio
- `categoria` obligatoria
- `unidadMedida` obligatoria
- `stockMinimo` obligatorio, mayor o igual a 0

## Validaciones de LoteIngreso

- `productoId` obligatorio
- `fechaIngreso` obligatoria
- `cantidadIngresada` obligatoria, mayor a 0
- `cantidadDisponible` obligatoria, mayor o igual a 0
- `cantidadDisponible` no puede ser mayor a `cantidadIngresada`
- si el producto es perecible, `fechaVencimiento` es obligatoria
- `fechaVencimiento` debe ser mayor o igual a `fechaIngreso`
- `proveedor` obligatorio

## Validaciones de SolicitudAbastecimiento

- `ollaId` obligatorio
- `fechaSolicitud` obligatoria
- `periodo` obligatorio
- `prioridad` obligatoria
- `estado` obligatorio
- debe existir al menos 1 item en `detalles`
- cada item debe tener `productoId` obligatorio
- `cantidadSolicitada` mayor a 0
- `cantidadAprobada` mayor o igual a 0
- no repetir `productoId` dentro de `detalles`

## Validaciones de Entrega

- `solicitudId` obligatorio
- `fechaProgramada` obligatoria
- `responsableAlmacen` obligatorio
- para registrar despacho debe existir al menos 1 item entregado
- no permitir usar lotes agotados
- no permitir usar lotes vencidos

## Validaciones de MovimientoStock

- `productoId` obligatorio
- `loteId` obligatorio
- `fecha` obligatoria
- `tipoMovimiento` obligatorio
- `cantidad` obligatoria, mayor a 0
- `referenciaTipo` obligatorio
- `referenciaId` obligatorio

---

# Regla anti duplicados

## Solicitudes duplicadas

No permitir crear si ya existe una solicitud con el mismo:

- `ollaId`
- `periodo`

y cuyo estado sea distinto de `Cancelada`.

## Implementacion sugerida

Consultar primero:

```http
GET /solicitudes?ollaId=...&periodo=...
```

Si retorna uno o mas registros no cancelados, mostrar error y no guardar.

---

# Instalacion y ejecucion

## Instalar dependencias

```bash
npm install
```

## Levantar la API JSON Server

```bash
npx json-server --watch db.json --port 3000
```

API disponible en:

```text
http://localhost:3000
```

## Levantar Vue

```bash
npm run dev
```

Aplicacion disponible en:

```text
http://localhost:5173
```

---

# Endpoints esperados

## Ollas comunes

- `GET /ollas`
- `GET /ollas/:id`
- `POST /ollas`
- `PUT /ollas/:id`
- `PATCH /ollas/:id`
- `DELETE /ollas/:id`
- `GET /ollas?_sort=id&_order=desc&_limit=1`

## Productos

- `GET /productos`
- `GET /productos/:id`
- `POST /productos`
- `PUT /productos/:id`
- `PATCH /productos/:id`
- `DELETE /productos/:id`
- `GET /productos?_sort=id&_order=desc&_limit=1`

## Lotes

- `GET /lotes`
- `GET /lotes/:id`
- `GET /lotes?productoId=:id`
- `POST /lotes`
- `PUT /lotes/:id`
- `PATCH /lotes/:id`
- `DELETE /lotes/:id`
- `GET /lotes?_sort=id&_order=desc&_limit=1`

## Solicitudes

- `GET /solicitudes`
- `GET /solicitudes/:id`
- `GET /solicitudes?ollaId=:id`
- `POST /solicitudes`
- `PUT /solicitudes/:id`
- `PATCH /solicitudes/:id`
- `DELETE /solicitudes/:id`
- `GET /solicitudes?_sort=id&_order=desc&_limit=1`

## Entregas

- `GET /entregas`
- `GET /entregas/:id`
- `GET /entregas?solicitudId=:id`
- `POST /entregas`
- `PUT /entregas/:id`
- `PATCH /entregas/:id`
- `DELETE /entregas/:id`
- `GET /entregas?_sort=id&_order=desc&_limit=1`

## Movimientos

- `GET /movimientos`
- `GET /movimientos/:id`
- `GET /movimientos?productoId=:id`
- `GET /movimientos?loteId=:id`
- `POST /movimientos`

---

# Estructura sugerida del proyecto

```text
src/
  api/
    ollas.service.js
    productos.service.js
    lotes.service.js
    solicitudes.service.js
    entregas.service.js
    movimientos.service.js
  models/
    olla-comun.model.js
    producto.model.js
    lote-ingreso.model.js
    solicitud-abastecimiento.model.js
    entrega.model.js
    movimiento-stock.model.js
  utils/
    codigo.util.js
    fechas.util.js
    stock.util.js
    validators.util.js
  components/
    shared/
      ConfirmDialog.vue
      StatCard.vue
      EmptyState.vue
      TableFilters.vue
  views/
    dashboard/
      DashboardView.vue
    ollas/
      OllasListView.vue
      OllaFormView.vue
      OllaDetailView.vue
    productos/
      ProductosListView.vue
      ProductoFormView.vue
      ProductoDetailView.vue
    lotes/
      LotesListView.vue
      LoteFormView.vue
      LoteDetailView.vue
    solicitudes/
      SolicitudesListView.vue
      SolicitudFormView.vue
      SolicitudDetailView.vue
    entregas/
      EntregasListView.vue
      EntregaFormView.vue
      EntregaDetailView.vue
    movimientos/
      MovimientosListView.vue
  router/
    index.js
  stores/
    ollas.store.js
    productos.store.js
    lotes.store.js
    solicitudes.store.js
    entregas.store.js
    movimientos.store.js
  App.vue
  main.js
```

---

# Criterios de aceptacion

- se puede crear una olla comun y se guarda en JSON Server
- el sistema autogenera codigo de olla comun con formato `OC-YYYY-NNNN`
- se puede crear un producto y se guarda en JSON Server
- el sistema autogenera SKU con formato `PR-YYYY-NNNN`
- se puede crear un lote de ingreso
- al crear un lote se registra automaticamente un movimiento de ingreso
- se puede listar productos con indicador de stock disponible
- se puede identificar productos con stock bajo
- se puede crear una solicitud con multiples items
- la solicitud usa detalle dinamico de items en Vue
- no se permiten productos repetidos en una misma solicitud
- se calcula `fechaLimiteRevision` segun prioridad
- se aplica la regla anti duplicados por olla y periodo
- se puede revisar una solicitud y cambiar su estado
- no se puede aprobar mas cantidad que la disponible
- se puede generar una entrega desde una solicitud aprobada
- al registrar despacho se descuenta stock de lotes
- al agotarse un lote, su estado cambia a `Agotado`
- no se pueden usar lotes vencidos en despacho
- se registran movimientos de salida automaticamente
- se puede registrar la entrega final
- la solicitud cambia a `Entregada` o `Parcial` segun corresponda
- existe una pantalla de dashboard con indicadores
- se puede buscar y filtrar en los modulos principales

---

# Recomendaciones

## Vue

Se recomienda trabajar con:

- Vue 3
- Composition API
- Vue Router
- Pinia
- Axios o Fetch API
- componentes reutilizables
- composables para logica compartida
- vistas separadas por modulo

## Sugerencias de implementacion

- centralizar reglas de stock en un utilitario o composable
- usar `Promise.all` cuando se necesite cargar varias entidades relacionadas
- separar servicios, modelos, vistas, stores y utilitarios para mantener orden
- usar componentes hijos para formularios complejos o tablas reutilizables
- manejar formularios dinamicos con arreglos reactivos en `ref` o `reactive`
