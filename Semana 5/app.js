"use strict";

/* ====================================================================
   ABARROTES LA ESQUINA · app.js
   Proyecto final de Programación 2

   Reglas que sigue este archivo:
   - Todo el programa vive dentro de iniciar().
   - Ningún texto se inserta como HTML: siempre textContent.
   - El catálogo se dibuja con createElement y DocumentFragment.
   - Los botones Agregar y Quitar usan un solo escuchador por delegación.
   - Los mensajes usan las clases "ok" y "error" con classList.
   ==================================================================== */

function iniciar() {
  /* ================================ DATOS ================================ */
  const productos = [
    { id: 1, nombre: "Café molido 250 g", categoria: "Despensa", precio: 48.50, stock: 6 },
    { id: 2, nombre: "Pan de caja integral", categoria: "Panadería", precio: 42.00, stock: 5 },
    { id: 3, nombre: "Leche entera 1 L", categoria: "Lácteos", precio: 26.50, stock: 8 },
    { id: 4, nombre: "Refresco de cola 600 ml", categoria: "Bebidas", precio: 19.00, stock: 10 },
    { id: 5, nombre: "Agua mineral 1 L", categoria: "Bebidas", precio: 14.50, stock: 12 },
    { id: 6, nombre: "Galletas de avena", categoria: "Botanas", precio: 18.00, stock: 4 },
    { id: 7, nombre: "Papas fritas 45 g", categoria: "Botanas", precio: 16.50, stock: 7 },
    { id: 8, nombre: "Chocolate en barra", categoria: "Botanas", precio: 22.00, stock: 5 },
    { id: 9, nombre: "Arroz 1 kg", categoria: "Despensa", precio: 32.00, stock: 6 },
    { id: 10, nombre: "Atún en agua 140 g", categoria: "Despensa", precio: 21.50, stock: 9 },
    { id: 11, nombre: "Jabón de baño", categoria: "Limpieza", precio: 17.00, stock: 8 },
    { id: 12, nombre: "Detergente 1 kg", categoria: "Limpieza", precio: 55.00, stock: 3 }
  ];

  let carrito = [];
  let descuentoActual = 0;
  let ultimoResumen = null;
  const codigosGenerados = [];

  /* ============================== ELEMENTOS ============================== */
  const app = document.getElementById("tienda");
  const contenedorCatalogo = document.getElementById("catalogo");
  const conteoCatalogo = document.getElementById("conteo-catalogo");
  const campoBusqueda = document.getElementById("busqueda");
  const selectorCategoria = document.getElementById("categoria");
  const sinResultados = document.getElementById("sin-resultados");
  const listaCarrito = document.getElementById("carrito");
  const carritoVacio = document.getElementById("carrito-vacio");
  const mensaje = document.getElementById("mensaje");
  const contadorCarrito = document.getElementById("contador-carrito");
  const subtotalTexto = document.getElementById("subtotal");
  const descuentoTexto = document.getElementById("descuento");
  const totalTexto = document.getElementById("total");
  const etiquetaDescuento = document.getElementById("etiqueta-descuento");
  const campoCupon = document.getElementById("cupon");
  const botonCupon = document.getElementById("aplicar-cupon");
  const botonFinalizar = document.getElementById("finalizar");
  const codigoPedido = document.getElementById("codigo-pedido");
  const contenedorResumen = document.getElementById("resumen");
  const notaResumen = document.getElementById("resumen-nota");
  const botonTema = document.getElementById("tema");
  const textoTema = botonTema ? botonTema.querySelector(".tema-texto") : null;

  /* ============================== UTILIDADES ============================= */
  function normalizarTexto(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();
  }

  function redondear(valor, decimales = 2) {
    return Number(valor.toFixed(decimales));
  }

  function formatearPrecio(valor) {
    return "$" + Number(valor).toFixed(2);
  }

  function crearElemento(etiqueta, clase = "", texto = "") {
    const elemento = document.createElement(etiqueta);
    if (clase !== "") {
      elemento.className = clase;
    }
    elemento.textContent = texto;
    return elemento;
  }

  function limpiarContenedor(contenedor) {
    while (contenedor.firstChild) {
      contenedor.firstChild.remove();
    }
  }

  function mostrarMensaje(texto, tipo = "") {
    mensaje.textContent = texto;
    mensaje.classList.remove("ok", "error");
    if (tipo === "ok" || tipo === "error") {
      mensaje.classList.add(tipo);
    }
  }

  function buscarProducto(id) {
    return productos.find((producto) => producto.id === id);
  }

  /* ========================= BÚSQUEDA Y FILTRO ========================== */
  function filtrarProductos(productos, texto, categoria = "todas") {
    const busqueda = normalizarTexto(texto);
    return productos.filter((producto) => {
      const coincideTexto = normalizarTexto(producto.nombre).includes(busqueda);
      const coincideCategoria = categoria === "todas" || producto.categoria === categoria;
      return coincideTexto && coincideCategoria;
    });
  }

  function inicializarCategorias() {
    const categorias = [...new Set(productos.map((producto) => producto.categoria))];
    const ordenadas = categorias.sort((a, b) => a.localeCompare(b, "es"));
    const fragmento = document.createDocumentFragment();
    ordenadas.forEach((categoria) => {
      const opcion = document.createElement("option");
      opcion.value = categoria;
      opcion.textContent = categoria;
      fragmento.append(opcion);
    });
    selectorCategoria.append(fragmento);
  }

  function manejarBusqueda() {
    const filtrados = filtrarProductos(productos, campoBusqueda.value, selectorCategoria.value);
    dibujarCatalogo(filtrados);
  }

  /* =============================== CATÁLOGO ============================= */
  function crearTarjeta(producto) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "producto";
    tarjeta.dataset.id = producto.id;

    const cabecera = document.createElement("div");
    cabecera.className = "producto-cabecera";
    const etiqueta = crearElemento("span", "etiqueta", producto.categoria);
    const stock = crearElemento("span", "stock", "Stock: " + producto.stock);
    if (producto.stock <= 3) {
      stock.classList.add("stock-bajo");
    }
    cabecera.append(etiqueta, stock);

    const nombre = crearElemento("h3", "producto-nombre", producto.nombre);
    const precio = crearElemento("p", "producto-precio", formatearPrecio(producto.precio));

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
    sinResultados.hidden = lista.length > 0;
    conteoCatalogo.textContent = lista.length + " de " + productos.length + " productos";
  }

  /* =============================== CARRITO ============================== */
  function agregarAlCarrito(id) {
    const producto = buscarProducto(id);
    if (!producto) {
      mostrarMensaje("El producto ya no está disponible.", "error");
      return;
    }

    const linea = carrito.find((item) => item.producto.id === producto.id);
    const cantidadActual = linea ? linea.cantidad : 0;
    if (cantidadActual >= producto.stock) {
      mostrarMensaje("No puedes agregar más de " + producto.nombre + ": el stock disponible es " + producto.stock + ".", "error");
      return;
    }

    if (linea) {
      linea.cantidad += 1;
    } else {
      carrito.push({ producto, cantidad: 1 });
    }
    ultimoResumen = null;
    mostrarMensaje(producto.nombre + " se agregó al carrito.", "ok");
    refrescarCarrito();
  }

  function quitarDelCarrito(id) {
    const indice = carrito.findIndex((item) => item.producto.id === id);
    if (indice === -1) {
      mostrarMensaje("Ese producto no está en el carrito.", "error");
      return;
    }

    const linea = carrito[indice];
    linea.cantidad -= 1;
    const seElimino = linea.cantidad <= 0;
    if (seElimino) {
      carrito.splice(indice, 1);
    }
    ultimoResumen = null;
    const texto = seElimino
      ? linea.producto.nombre + " salió del carrito."
      : "Se quitó una unidad de " + linea.producto.nombre + ".";
    mostrarMensaje(texto, "ok");
    refrescarCarrito();
  }

  function crearLineaCarrito(linea) {
    const item = document.createElement("li");
    item.className = "linea";

    const info = document.createElement("div");
    info.className = "linea-info";
    const nombre = crearElemento("strong", "linea-nombre", linea.producto.nombre);
    const detalle = crearElemento(
      "span",
      "linea-detalle",
      linea.cantidad + " × " + formatearPrecio(linea.producto.precio) + " c/u"
    );
    info.append(nombre, detalle);

    const subtotal = crearElemento(
      "span",
      "linea-subtotal",
      formatearPrecio(linea.producto.precio * linea.cantidad)
    );

    const boton = crearElemento("button", "btn btn-quitar", "Quitar");
    boton.type = "button";
    boton.dataset.accion = "quitar";
    boton.dataset.id = linea.producto.id;

    item.append(info, subtotal, boton);
    return item;
  }

  function dibujarCarrito() {
    limpiarContenedor(listaCarrito);
    const fragmento = document.createDocumentFragment();
    carrito.forEach((linea) => {
      fragmento.append(crearLineaCarrito(linea));
    });
    listaCarrito.append(fragmento);
    carritoVacio.hidden = carrito.length > 0;
    actualizarTotales();
  }

  function calcularSubtotal(carrito) {
    const subtotal = carrito.reduce((acumulado, linea) => {
      return acumulado + linea.producto.precio * linea.cantidad;
    }, 0);
    return redondear(subtotal);
  }

  function calcularTotal(carrito, descuento = 0) {
    const subtotal = calcularSubtotal(carrito);
    const total = subtotal * (1 - descuento / 100);
    return redondear(total);
  }

  function contarUnidades(carrito) {
    return carrito.reduce((acumulado, linea) => acumulado + linea.cantidad, 0);
  }

  function actualizarTotales() {
    const subtotal = calcularSubtotal(carrito);
    const total = calcularTotal(carrito, descuentoActual);
    const ahorro = subtotal - total;
    subtotalTexto.textContent = formatearPrecio(subtotal);
    descuentoTexto.textContent = ahorro > 0 ? "-" + formatearPrecio(ahorro) : formatearPrecio(0);
    totalTexto.textContent = formatearPrecio(total);
    etiquetaDescuento.textContent = descuentoActual > 0
      ? "Descuento (" + descuentoActual + "%)"
      : "Descuento";
  }

  function actualizarContador() {
    const unidades = contarUnidades(carrito);
    contadorCarrito.textContent = unidades === 1
      ? "1 artículo"
      : unidades + " artículos";
  }

  function refrescarCarrito() {
    dibujarCarrito();
    actualizarContador();
    dibujarResumen();
  }

  /* =============================== CUPONES ============================== */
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
    campoCupon.value = codigo;
    mostrarMensaje("Cupón " + codigo + " aplicado: " + descuento + "% de descuento.", "ok");
    refrescarCarrito();
  }

  function manejarTeclaCupon(evento) {
    if (evento.key !== "Enter") {
      return;
    }
    evento.preventDefault();
    aplicarCupon();
  }

  /* =========================== CÓDIGO DE PEDIDO ========================= */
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

    const resumen = resumenPorCategoria(carrito);
    const unidades = contarUnidades(carrito);
    const total = calcularTotal(carrito, descuentoActual);
    const codigo = generarCodigoPedido();

    ultimoResumen = resumen;
    descuentoActual = 0;
    campoCupon.value = "";
    vaciarCarrito();

    codigoPedido.textContent = "Código del pedido: " + codigo;
    codigoPedido.hidden = false;
    mostrarMensaje(
      "Pedido " + codigo + " registrado: " + unidades +
      (unidades === 1 ? " artículo" : " artículos") +
      " por " + formatearPrecio(total) + ". ¡Gracias por tu compra!",
      "ok"
    );
  }

  /* ========================= RESUMEN POR CATEGORÍA ====================== */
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
        filas.push({
          categoria: categoria,
          unidades: unidades,
          subtotal: redondear(subtotal)
        });
      }
    }

    return filas;
  }

  function crearFilaTabla(valores, esEncabezado = false) {
    const fila = document.createElement("tr");
    valores.forEach((valor) => {
      const celda = document.createElement(esEncabezado ? "th" : "td");
      celda.textContent = valor;
      fila.append(celda);
    });
    return fila;
  }

  function dibujarResumen() {
    const esUltimoPedido = carrito.length === 0 && ultimoResumen !== null;
    const filas = esUltimoPedido ? ultimoResumen : resumenPorCategoria(carrito);
    notaResumen.textContent = esUltimoPedido
      ? "Resumen del último pedido finalizado."
      : "Unidades y subtotal por categoría del pedido actual.";

    limpiarContenedor(contenedorResumen);
    if (filas.length === 0) {
      notaResumen.textContent = "Agrega productos para ver el resumen del pedido.";
      contenedorResumen.append(
        crearElemento("p", "resumen-vacio", "Todavía no hay unidades en el carrito.")
      );
      return;
    }

    const tabla = document.createElement("table");
    const cabecera = document.createElement("thead");
    const cuerpo = document.createElement("tbody");
    const pie = document.createElement("tfoot");
    cabecera.append(crearFilaTabla(["Categoría", "Unidades", "Subtotal"], true));

    const fragmento = document.createDocumentFragment();
    filas.forEach((fila) => {
      fragmento.append(
        crearFilaTabla([
          fila.categoria,
          String(fila.unidades),
          formatearPrecio(fila.subtotal)
        ])
      );
    });
    cuerpo.append(fragmento);

    const totalUnidades = filas.reduce((acumulado, fila) => acumulado + fila.unidades, 0);
    const totalSubtotal = filas.reduce((acumulado, fila) => acumulado + fila.subtotal, 0);
    pie.append(
      crearFilaTabla(["Suma", String(totalUnidades), formatearPrecio(totalSubtotal)])
    );

    tabla.append(cabecera, cuerpo, pie);
    contenedorResumen.append(tabla);
  }

  /* =============================== EVENTOS ============================== */
  function manejarClick(evento) {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) {
      return;
    }

    const id = Number(boton.dataset.id);
    const accion = boton.dataset.accion;
    if (accion === "agregar") {
      agregarAlCarrito(id);
      return;
    }
    if (accion === "quitar") {
      quitarDelCarrito(id);
    }
  }

  /* ================================ TEMA ================================ */
  const CLAVE_TEMA = "abarrotes-tema";

  function leerTemaGuardado() {
    try {
      return localStorage.getItem(CLAVE_TEMA);
    } catch (error) {
      return null;
    }
  }

  function guardarTema(esOscuro) {
    try {
      localStorage.setItem(CLAVE_TEMA, esOscuro ? "oscuro" : "claro");
    } catch (error) {
      /* Si el navegador bloquea el almacenamiento, el tema sigue funcionando. */
    }
  }

  function actualizarBotonTema() {
    if (!botonTema) {
      return;
    }
    const esOscuro = document.body.classList.contains("Oscuro");
    botonTema.setAttribute("aria-pressed", String(esOscuro));
    botonTema.title = esOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    if (textoTema) {
      textoTema.textContent = esOscuro ? "Modo claro" : "Modo oscuro";
    }
  }

  function alternarTema() {
    const esOscuro = document.body.classList.toggle("Oscuro");
    actualizarBotonTema();
    guardarTema(esOscuro);
    return esOscuro;
  }

  function aplicarTemaInicial() {
    if (leerTemaGuardado() === "oscuro") {
      document.body.classList.add("Oscuro");
    }
    actualizarBotonTema();
  }

  /* ============================== ARRANQUE ============================== */
  campoBusqueda.addEventListener("input", manejarBusqueda);
  selectorCategoria.addEventListener("change", manejarBusqueda);
  app.addEventListener("click", manejarClick);
  botonCupon.addEventListener("click", aplicarCupon);
  campoCupon.addEventListener("keydown", manejarTeclaCupon);
  botonFinalizar.addEventListener("click", finalizarPedido);
  if (botonTema) {
    botonTema.addEventListener("click", alternarTema);
  }

  aplicarTemaInicial();
  inicializarCategorias();
  dibujarCatalogo(productos);
  refrescarCarrito();
  console.log("Mini-tienda iniciada:", document.title);
}
iniciar();
