# Reporte — Proyecto final de Programación 2

## Mini-tienda en el navegador: “Abarrotes La Esquina”

---

## a) Portada

| Campo | Información |
|---|---|
| **Materia** | Programación 2 (24COP-3103) |
| **Proyecto** | Mini-tienda en el navegador |
| **Tema de la tienda** | Abarrotes La Esquina |
| **Tipo de tienda** | Abarrotes / despensa básica |
| **Nombre 1** | Alejandro Ramírez Torres |
| **Matrícula 1** | 33233 |
| **Nombre 2** | Jaime Jesus Antúnez Sanchez |
| **Matrícula 2** | 33616 |
| **Fecha de entrega** | Viernes 4 de diciembre de 2026 |
| **Repositorios de GitHub** | https://github.com/aleramireztor19-commits    https://github.com/jaimeantunezdev |

---

## b) Desarrollo por requisito de la sección 2

### 2.1 Catálogo

**Qué hace:**  
Muestra al menos 8 productos desde un arreglo de objetos con la forma `{id, nombre, categoria, precio, stock}`. En este proyecto se incluyeron **12 productos** distribuidos en **6 categorías** (Despensa, Panadería, Lácteos, Bebidas, Botanas y Limpieza). Las tarjetas se construyen dinámicamente con `createElement`, se agregan al DOM con un `DocumentFragment` y cada tarjeta incluye su `data-id`.

**Archivo y función:**  
- `index.html` — contenedor del catálogo: `<div id="catalogo" class="grid-productos"></div>`
- `app.js` — arreglo `productos` (líneas 17-30)
- `app.js` — función `crearTarjeta(producto)` (líneas 132-156)
- `app.js` — función `dibujarCatalogo(lista)` (líneas 158-167)

**Fragmento de código:**

```js
const productos = [
  { id: 1, nombre: "Café molido 250 g", categoria: "Despensa", precio: 48.50, stock: 6 },
  { id: 2, nombre: "Pan de caja integral", categoria: "Panadería", precio: 42.00, stock: 5 },
  { id: 3, nombre: "Leche entera 1 L", categoria: "Lácteos", precio: 26.50, stock: 8 },
  /* ... hasta 12 productos ... */
];

function crearTarjeta(producto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "producto";
  tarjeta.dataset.id = producto.id;
  // ... se crean etiqueta, stock, nombre, precio y botón con createElement ...
  const boton = crearElemento("button", "btn btn-agregar", "Agregar al carrito");
  boton.type = "button";
  boton.dataset.accion = "agregar";
  boton.dataset.id = producto.id;
  tarjeta.append(cabecera, nombre, precio, boton);
  return tarjeta;
}

function dibujarCatalogo(lista) {
  limpiarContenedor(contenedorCatalogo);
  const fragmento = document.createDocumentFragment();
  lista.forEach((producto) => {
    fragmento.append(crearTarjeta(producto));
  });
  contenedorCatalogo.append(fragmento);
}
```

**Captura de pantalla:**  
![Catálogo completo](capturas/01-catalogo.png)

---

### 2.2 Búsqueda y filtro

**Qué hace:**  
Permite buscar productos por texto y filtrarlos por categoría. El campo de búsqueda usa el evento `input` y el selector usa `change`. La función `filtrarProductos(productos, texto, categoria = "todas")` normaliza el texto con `trim()`, `toLowerCase()` e `includes()`, además de ignorar acentos para mejorar la búsqueda. Si no hay coincidencias, se muestra un mensaje visible.

**Archivo y función:**  
- `index.html` — campo `#busqueda` y selector `#categoria`
- `app.js` — función `filtrarProductos(productos, texto, categoria = "todas")` (líneas 104-111)
- `app.js` — función `manejarBusqueda()` (líneas 126-129)
- `app.js` — listeners de `input` y `change` (líneas 483-484)

**Fragmento de código:**

```js
function filtrarProductos(productos, texto, categoria = "todas") {
  const busqueda = normalizarTexto(texto);
  return productos.filter((producto) => {
    const coincideTexto = normalizarTexto(producto.nombre).includes(busqueda);
    const coincideCategoria = categoria === "todas" || producto.categoria === categoria;
    return coincideTexto && coincideCategoria;
  });
}

function manejarBusqueda() {
  const filtrados = filtrarProductos(productos, campoBusqueda.value, selectorCategoria.value);
  dibujarCatalogo(filtrados);
}
```

**Captura de pantalla:**  
![Búsqueda por texto](capturas/02-busqueda.png)  
![Filtro por categoría](capturas/03-filtro-categoria.png)  
![Sin resultados](capturas/04-sin-resultados.png)

---

### 2.3 Carrito

**Qué hace:**  
Permite agregar y quitar productos del carrito. Se usa **un solo escuchador por delegación** en el contenedor principal `#tienda`, detectando botones con `data-accion`. Cada línea muestra producto, cantidad y subtotal. No se permite pasar del stock disponible; si el usuario intenta agregar más unidades, aparece un mensaje de error. El total se calcula con `calcularTotal(carrito, descuento = 0)`.

**Archivo y función:**  
- `app.js` — función `agregarAlCarrito(id)` (líneas 170-192)
- `app.js` — función `quitarDelCarrito(id)` (líneas 194-213)
- `app.js` — función `crearLineaCarrito(linea)` (líneas 215-242)
- `app.js` — función `calcularTotal(carrito, descuento = 0)` (líneas 262-266)
- `app.js` — función `manejarClick(evento)` con delegación (líneas 465-480)
- `app.js` — listener: `app.addEventListener("click", manejarClick)` (línea 485)

**Fragmento de código:**

```js
function agregarAlCarrito(id) {
  const producto = buscarProducto(id);
  const linea = carrito.find((item) => item.producto.id === producto.id);
  const cantidadActual = linea ? linea.cantidad : 0;
  if (cantidadActual >= producto.stock) {
    mostrarMensaje(
      "No puedes agregar más de " + producto.nombre +
      ": el stock disponible es " + producto.stock + ".",
      "error"
    );
    return;
  }
  if (linea) {
    linea.cantidad += 1;
  } else {
    carrito.push({ producto, cantidad: 1 });
  }
  mostrarMensaje(producto.nombre + " se agregó al carrito.", "ok");
  refrescarCarrito();
}

function calcularTotal(carrito, descuento = 0) {
  const subtotal = calcularSubtotal(carrito);
  const total = subtotal * (1 - descuento / 100);
  return redondear(total);
}
```

**Captura de pantalla:**  
![Carrito con productos](capturas/05-carrito.png)  
![Intento de pasar el stock](capturas/06-error-stock.png)

---

### 2.4 Cupones

**Qué hace:**  
Permite aplicar un cupón de descuento desde un campo de texto y un botón. La función `descuentoPorCupon(codigo)` usa un `switch` con al menos 3 cupones y un `default` que devuelve 0. El código se normaliza con `trim()` y mayúsculas. Si el cupón está vacío o es inválido, se muestra un mensaje de error; si es válido, se muestra un mensaje de éxito y el total se actualiza.

**Archivo y función:**  
- `index.html` — campo `#cupon` y botón `#aplicar-cupon`
- `app.js` — función `descuentoPorCupon(codigo)` (líneas 298-309)
- `app.js` — función `aplicarCupon()` (líneas 311-328)

**Cupones disponibles:**

| Cupón | Descuento |
|---|---:|
| `BIENVENIDO10` | 10% |
| `PROGRAMACION15` | 15% |
| `MINITIENDA20` | 20% |

**Fragmento de código:**

```js
function descuentoPorCupon(codigo) {
  switch (String(codigo).trim().toUpperCase()) {
    case "BIENVENIDO10":
      return 10;
    case "PROGRAMACION15":
      return 15;
    case "MINITIENDA20":
      return 20;
    default:
      return 0;
  }
}

function aplicarCupon() {
  const codigo = campoCupon.value.trim().toUpperCase();
  if (codigo === "") {
    mostrarMensaje("Escribe un cupón antes de aplicar.", "error");
    return;
  }
  const descuento = descuentoPorCupon(codigo);
  if (descuento === 0) {
    mostrarMensaje("El cupón \"" + codigo + "\" no es válido.", "error");
    return;
  }
  descuentoActual = descuento;
  mostrarMensaje("Cupón " + codigo + " aplicado: " + descuento + "% de descuento.", "ok");
  refrescarCarrito();
}
```

**Captura de pantalla:**  
![Cupón válido](capturas/07-cupon-valido.png)  
![Cupón inválido](capturas/08-cupon-invalido.png)

---

### 2.5 Código de pedido

**Qué hace:**  
Al presionar “Finalizar pedido”, se genera un código con formato `PED-0000` usando `Math.random()` y un ciclo `do...while` que repite mientras el código ya exista en el arreglo `codigosGenerados`. Si el carrito está vacío, no se puede finalizar y se muestra un mensaje de error. Al finalizar, se muestra el código, se guarda el resumen del pedido y el carrito se vacía con un ciclo `while`.

**Archivo y función:**  
- `app.js` — arreglo `codigosGenerados` (línea 35)
- `app.js` — función `generarCodigoPedido()` (líneas 339-347)
- `app.js` — función `vaciarCarrito()` con `while` (líneas 349-354)
- `app.js` — función `finalizarPedido()` (líneas 356-380)

**Fragmento de código:**

```js
function generarCodigoPedido() {
  let codigo = "";
  do {
    const numero = Math.floor(Math.random() * 10000);
    codigo = "PED-" + String(numero).padStart(4, "0");
  } while (codigosGenerados.includes(codigo));
  codigosGenerados.push(codigo);
  return codigo;
}

function vaciarCarrito() {
  while (carrito.length > 0) {
    carrito.pop();
  }
  refrescarCarrito();
}

function finalizarPedido() {
  if (carrito.length === 0) {
    mostrarMensaje("No puedes finalizar un pedido con el carrito vacío.", "error");
    return;
  }
  // ... calcula resumen, genera código, vacía carrito y muestra mensaje ...
}
```

**Captura de pantalla:**  
![Pedido finalizado con código](capturas/09-pedido-finalizado.png)  
![Segundo pedido con código distinto](capturas/10-segundo-pedido.png)

---

### 2.6 Resumen por categoría

**Qué hace:**  
Genera una tabla con `createElement` que muestra, por categoría, las unidades y el subtotal del pedido. La tabla se construye con `thead`, `tbody` y `tfoot`. La lógica usa **ciclos anidados**: un ciclo recorre las categorías y, dentro, otro recorre las líneas del carrito para sumar unidades y subtotal. Después de finalizar un pedido, la tabla conserva el resumen del último pedido realizado.

**Archivo y función:**  
- `index.html` — contenedor `#resumen`
- `app.js` — función `resumenPorCategoria(carrito)` (líneas 383-408)
- `app.js` — función `crearFilaTabla(valores, esEncabezado = false)` (líneas 410-418)
- `app.js` — función `dibujarResumen()` (líneas 420-462)

**Fragmento de código:**

```js
function resumenPorCategoria(carrito) {
  const categorias = [...new Set(productos.map((producto) => producto.categoria))];
  const filas = [];

  for (const categoria of categorias) {
    let unidades = 0;
    let subtotal = 0;

    for (const linea of carrito) {
      const coincide = linea.producto.categoria === categoria;
      const cantidad = coincide ? linea.cantidad : 0;
      unidades += cantidad;
      subtotal += cantidad * linea.producto.precio;
    }

    if (unidades > 0) {
      filas.push({ categoria, unidades, subtotal: redondear(subtotal) });
    }
  }

  return filas;
}
```
**Captura de pantalla:**  
![Resumen por categoría con código](capturas/11-resumen-por-categoria.png)  


### 2.7 Funcionalidad adicional: cambio de tema claro/oscuro

**Qué hace:**
El botón `#tema` del encabezado alterna la clase `Oscuro` en el `<body>`.
El tema se controla con variables CSS definidas en `:root` y `body.Oscuro`.
Además, el botón actualiza su texto, su icono y `aria-pressed`, y guarda
la preferencia en `localStorage`.

**Archivo y función:**
- `index.html` — botón `#tema` en el encabezado.
- `estilos.css` — variables de `:root` y regla `body.Oscuro`.
- `app.js` — funciones `alternarTema()`, `actualizarBotonTema()` y `aplicarTemaInicial()`.

**Fragmento de código:**

```js
function alternarTema() {
  const esOscuro = document.body.classList.toggle("Oscuro");
  actualizarBotonTema();
  guardarTema(esOscuro);
  return esOscuro;
}

---

## c) Tabla de cumplimiento de la rúbrica

| Criterio | Puntos | Evidencia / dónde se cumple |
|---|---:|---|
| **Funciones propias con retorno** | 12.5 | `app.js`: `normalizarTexto`, `redondear`, `formatearPrecio`, `crearElemento`, `buscarProducto`, `filtrarProductos`, `calcularSubtotal`, `calcularTotal(carrito, descuento = 0)`, `contarUnidades`, `descuentoPorCupon`, `generarCodigoPedido`, `resumenPorCategoria`, `crearTarjeta`, `crearLineaCarrito`, `crearFilaTabla`. Cada función tiene una responsabilidad clara, recibe parámetros y usa `return` cuando corresponde. |
| **Funciones predefinidas** | 7.5 | Texto: `trim`, `toLowerCase`, `toUpperCase`, `includes`, `normalize`, `replace`, `padStart`, `localeCompare`. Arreglos: `filter`, `find`, `findIndex`, `forEach`, `map`, `reduce`, `push`, `pop`, `splice`, `includes`, `sort`, `Set`. Números/Math: `Number`, `toFixed`, `Math.random`, `Math.floor`. DOM: `createElement`, `append`, `remove`, `closest`, `addEventListener`, `querySelectorAll`. |
| **Switch o while bien aplicado** | 10 | `switch` en `descuentoPorCupon()` (líneas 298-309) con 3 cupones y `default`. `do...while` en `generarCodigoPedido()` (líneas 339-347) para no repetir códigos. `while` en `vaciarCarrito()` (líneas 349-354) para vaciar el carrito con `pop()`. `while` también en `limpiarContenedor()` (líneas 85-89). |
| **Ámbito y sin globales innecesarias** | 10 | Todo el programa está dentro de `function iniciar()` (línea 15) y se ejecuta con `iniciar()` al final (línea 496). Las variables de estado (`productos`, `carrito`, `descuentoActual`, `ultimoResumen`, `codigosGenerados`) quedan dentro del ámbito de `iniciar()`. |
| **Legibilidad y comentarios** | 10 | Nombres descriptivos en español, sangría consistente, comentarios de sección, funciones pequeñas y ordenadas por bloques: datos, elementos, utilidades, búsqueda/filtro, catálogo, carrito, cupones, pedido, resumen y eventos. |
| **Manipulación del DOM** | 10.5 | `createElement` para tarjetas, líneas, tabla y celdas. `DocumentFragment` en catálogo, categorías y carrito. `classList` para `ok`, `error`, `stock-bajo`. `dataset` para `id` y `accion`. `remove()` en `limpiarContenedor()`. |
| **Eventos y respuesta al usuario** | 10.5 | `input` en búsqueda, `change` en categoría, `click` por delegación en `#tienda`, `click` en cupón y finalizar, `keydown` en cupón (Enter). La página responde sin recargar. |
| **Validación y mensajes de error** | 7 | Stock insuficiente, cupón vacío, cupón inválido, carrito vacío al finalizar y producto inexistente en carrito. Mensajes claros con clases `error` y `ok`. |
| **Texto del usuario con textContent** | 7 | No se usa `innerHTML`. Los textos de productos, búsqueda, cupón, mensajes, totales, líneas del carrito y celdas de tabla se asignan con `textContent`. |
| **Demostración** | 15 | Se mostrará en vivo con Live Server siguiendo el orden de la sección 4.2. Ambos integrantes explicarán su parte y responderán preguntas. |

---

## d) Pruebas

| # | Caso | Entrada / acción | Resultado esperado | Resultado obtenido | Estado |
|---:|---|---|---|---|---|
| 1 | Cargar catálogo | Abrir `index.html` con Live Server | Se muestran 12 productos en 6 categorías, sin errores en consola | [Completar después de probar] | ⬜ |
| 2 | Búsqueda por texto | Escribir `cafe` en el buscador | Aparece “Café molido 250 g” aunque se escriba sin acento | [Completar] | ⬜ |
| 3 | Filtro por categoría | Seleccionar `Bebidas` | Se muestran solo los productos de Bebidas | [Completar] | ⬜ |
| 4 | Búsqueda sin resultados | Escribir `zzzz` | Aparece mensaje “No se encontraron productos...” | [Completar] | ⬜ |
| 5 | Agregar producto | Clic en “Agregar al carrito” en un producto | Se agrega la línea al carrito, cambia total y mensaje `ok` | [Completar] | ⬜ |
| 6 | Quitar producto | Clic en “Quitar” en una línea del carrito | Disminuye cantidad o se elimina la línea; total actualizado | [Completar] | ⬜ |
| 7 | **Pasarse del stock** | Agregar “Detergente 1 kg” 4 veces (stock = 3) | Las primeras 3 se agregan; la 4ª muestra mensaje de error y no aumenta cantidad | [Completar] | ⬜ |
| 8 | **Cupón vacío** | Dejar campo vacío y presionar “Aplicar” | Mensaje de error: “Escribe un cupón antes de aplicar.” | [Completar] | ⬜ |
| 9 | **Cupón inválido** | Escribir `NOEXISTE` y aplicar | Mensaje de error: cupón no válido; total sin cambio | [Completar] | ⬜ |
| 10 | Cupón válido | Escribir `minitienda20` (minúsculas/espacios) y aplicar | Se normaliza, aplica 20%, muestra mensaje `ok` y actualiza total | [Completar] | ⬜ |
| 11 | **Carrito vacío al finalizar** | Clic en “Finalizar pedido” sin productos | Mensaje de error: no se puede finalizar con carrito vacío | [Completar] | ⬜ |
| 12 | Finalizar pedido | Agregar productos y finalizar | Se genera código `PED-0000`, se muestra mensaje de éxito y el carrito queda vacío | [Completar] | ⬜ |
| 13 | Códigos distintos | Finalizar dos pedidos seguidos | Los dos códigos generados son diferentes | [Completar] | ⬜ |
| 14 | Resumen por categoría | Agregar productos de distintas categorías | La tabla muestra categoría, unidades y subtotal; la suma coincide | [Completar] | ⬜ |
| 15 | Consola sin errores | Abrir F12 durante toda la demostración | No aparecen errores en la consola | [Completar] | ⬜ |

---

## e) Conclusión breve

**¿Qué fue lo más difícil y cómo se resolvió?**

> Lo más difícil fue coordinar varias partes que dependen del mismo estado: el catálogo filtrado, el carrito, el descuento del cupón, el total y el resumen por categoría. También fue un reto evitar pasar del stock y mantener el código sin `innerHTML`.
> 
> Lo resolvimos separando la lógica en funciones pequeñas con una sola responsabilidad, como `filtrarProductos`, `calcularTotal`, `descuentoPorCupon`, `generarCodigoPedido` y `resumenPorCategoria`. Usamos `textContent` y `createElement` para construir la interfaz de forma segura, `classList` para los mensajes, y un solo escuchador por delegación para los botones Agregar/Quitar. Al final probamos casos normales e inválidos para confirmar que la consola no mostrara errores.

**Aprendizajes del proyecto:**

Qué aprendímos al programar este proyecto?:
1. Manejo del DOM
• Crear elementos sin HTML en texto. crearElemento() usa createElement, className y textContent. Enseña que el DOM es un árbol de nodos que se construye pieza por pieza.
• DocumentFragment. El catálogo o el carrito se arma fuera del documento y se inserta de una sola vez, lo que reduce los reflujos del navegador.
• Seguridad. Usar siempre textContent en lugar de innerHTML evita la inyección de HTML/XSS. Es un hábito profesional importante.
• Limpiar contenedores con un while (firstChild) remove().
• Mostrar u ocultar con el atributo hidden (sinResultados.hidden, carritoVacio.hidden).
• classList (add, remove, toggle) para estados visuales como ok, error, stock-bajo y Oscuro.
• data-* y dataset. Los botones guardan su acción y su id en el propio HTML.
• Tablas dinámicas con thead, tbody y tfoot en dibujarResumen().
2. Delegación de eventos
• Un solo escuchador en #tienda atiende todos los botones Agregar y Quitar. Los botones se destruyen y se recrean en cada dibujado, así que poner un listener en cada uno sería frágil y costoso.
• evento.target.closest("button[data-accion]") encuentra el botón aunque el clic caiga en un hijo. Si no hay botón con data-accion, la función sale con return. Por eso los otros botones (cupón, finalizar, tema) no interfieren.
• dataset.id siempre es texto. Hay que convertirlo con Number(), porque "3" === 3 es false. Es un error muy típico de principiantes.
• Otros eventos: input para la búsqueda en vivo, change para el selector y keydown con preventDefault() para Enter en el cupón.
3. Validación
Aquí hay sobre todo validación de reglas de negocio:
• Stock máximo por producto.
• Carrito vacío al finalizar.
• Cupón vacío y cupón inválido.
• Producto inexistente o que no está en el carrito.
También se practica la normalización de entradas antes de comparar: trim(), toUpperCase() en los cupones, y normalize("NFD") más una regex para quitar acentos en la búsqueda ("cafe" encuentra "Café").
Otro aprendizaje es el patrón de retorno temprano (guard clauses): se valida, se muestra el error y se hace return, en lugar de anidar if dentro de if.
4. Organización del código
• Encapsulación. Todo vive dentro de iniciar(), así que no hay variables globales. Es el principio de los closures y los módulos.
• Secciones claras: datos, elementos, utilidades, lógica, eventos y arranque.
• Funciones pequeñas con una sola responsabilidad. Por ejemplo, crearTarjeta solo construye una tarjeta y calcularSubtotal solo calcula.
• Funciones puras frente a funciones con efectos. filtrarProductos, calcularTotal y resumenPorCategoria reciben datos y devuelven datos, sin tocar el DOM, por lo que son fáciles de probar. Las funciones dibujar* sí modifican el DOM.
• Un "orquestador": refrescarCarrito() llama a dibujar carrito, contador y resumen, para que no se olvide actualizar algo.
• "use strict" y nombres descriptivos.
5. Estado y renderizado
Este es quizás el aprendizaje más valioso. Las variables carrito, descuentoActual y ultimoResumen son el estado, y la pantalla se vuelve a dibujar a partir de él. Primero se modifican los datos y después se refresca la vista. Es la misma idea en la que se basan React y Vue.
El orden de operaciones importa. En finalizarPedido() se guarda ultimoResumen y se reinicia el descuento antes de vaciar el carrito, para que el redibujado muestre lo correcto.
6. Lógica y estructuras de datos
• Métodos de arreglos: filter, find, findIndex, map, reduce, splice, includes y sort con localeCompare("es").
• Set más spread para obtener categorías únicas.
• Objetos y composición: { producto, cantidad } en cada línea del carrito.
• switch para los cupones y do...while para generar un código que no se repita (con padStart).
• Parámetros por defecto y operador ternario.
• Aritmética con decimales. redondear() con toFixed enseña que en JavaScript 0.1 + 0.2 !== 0.3.
7. Robustez
El tema oscuro usa localStorage dentro de try/catch, porque el navegador puede bloquearlo. También se usan aria-pressed y title para accesibilidad.
Cosas que el código deja abiertas (también enseñan)
• El stock no baja al finalizar un pedido.
• El descuento sigue activo si se vacía el carrito quitando productos uno por uno.
• Algunas funciones usan parámetros con el mismo nombre que variables externas (productos, carrito). Es intencional, porque las hace puras, pero puede confundir.
• No se practican pruebas, módulos ni persistencia del carrito.
