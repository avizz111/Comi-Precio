var sesion = null;
var categoriaActual = "Todas";

window.onload = function () {
  cargarTemaGuardado();
  agregarBotonTema();

  if (document.getElementById("listaPlatillos")) {
    cargarMenu();
  }

  if (document.getElementById("detalleReceta")) {
    cargarDetalleReceta();
  }

  if (document.getElementById("formLogin")) {
    var datosSesion = localStorage.getItem("sesionUsuario");
    if (datosSesion) {
      window.location.href = "admin.html";
    }
  }

  if (document.getElementById("formRegistro")) {
    var datosSesionAdmin = localStorage.getItem("sesionUsuario");
    if (!datosSesionAdmin) {
      window.location.href = "login.html";
      return;
    }
    sesion = JSON.parse(datosSesionAdmin);
    document.getElementById("infoUsuario").innerText = (sesion.firstName || "") + " (" + sesion.username + ")";
    mostrarFotoPerfil();
    mostrarTabla();
  }
};

function mostrarFotoPerfil() {
  var foto = document.getElementById("fotoPerfil");
  if (!foto || !sesion || !sesion.image) return;

  foto.src = sesion.image;
  foto.alt = "Foto de perfil de " + (sesion.firstName || sesion.username);
  foto.title = (sesion.firstName || "") + " " + (sesion.lastName || "") + " · " + (sesion.role || "");
  foto.onerror = function () {
    foto.classList.add("d-none");
  };
  foto.classList.remove("d-none");
}

function cargarTemaGuardado() {
  var tema = localStorage.getItem("temaCocina");
  if (tema === "dark" || tema === "light") {
    document.documentElement.setAttribute("data-theme", tema);
    document.documentElement.setAttribute("data-bs-theme", tema);
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.setAttribute("data-bs-theme", "light");
  }
}

function alternarTema() {
  var actual = document.documentElement.getAttribute("data-theme");
  var nuevoTema = actual === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nuevoTema);
  document.documentElement.setAttribute("data-bs-theme", nuevoTema);
  localStorage.setItem("temaCocina", nuevoTema);
  actualizarTextoBotonTema();
}

function actualizarTextoBotonTema() {
  var btn = document.getElementById("btnTema");
  if (!btn) return;
  var actual = document.documentElement.getAttribute("data-theme");
  btn.innerText = actual === "dark" ? "Modo claro" : "Modo oscuro";
}

function agregarBotonTema() {
  var navs = document.getElementsByTagName("nav");
  if (navs.length === 0 || document.getElementById("btnTema")) return;

  var divs = navs[0].getElementsByTagName("div");
  if (divs.length === 0) return;

  var btn = document.createElement("button");
  btn.type = "button";
  btn.id = "btnTema";
  btn.className = "btn btn-sm btn-outline-secondary ms-2";
  btn.onclick = alternarTema;

  divs[0].appendChild(btn);
  actualizarTextoBotonTema();
}

async function cargarMenu() {
  await cargarRecetas();
  crearCarrusel();
  crearBotonesCategorias();
  agregarFiltroPrecio();
  filtrarMenu();

  var buscador = document.getElementById("buscador");
  if (buscador) {
    buscador.oninput = filtrarMenu;
  }
}

function crearCarrusel() {
  var contenedorItems = document.getElementById("carruselItems");
  var contenedorIndicadores = document.getElementById("carruselIndicadores");
  var seccion = document.getElementById("seccionCarrusel");
  if (!contenedorItems || !contenedorIndicadores) return;

  var destacados = [];
  var categoriasVistas = [];
  for (let i = 0; i < listaRecetas.length; i++) {
    var cat = listaRecetas[i].category || "General";
    if (categoriasVistas.indexOf(cat) === -1) {
      categoriasVistas.push(cat);
      destacados.push(listaRecetas[i]);
    }
  }

  if (destacados.length === 0) {
    if (seccion) seccion.classList.add("d-none");
    return;
  }

  contenedorItems.innerHTML = "";
  contenedorIndicadores.innerHTML = "";

  for (let j = 0; j < destacados.length; j++) {
    var r = destacados[j];

    var indicador = document.createElement("button");
    indicador.type = "button";
    indicador.setAttribute("data-bs-target", "#carruselPlatillos");
    indicador.setAttribute("data-bs-slide-to", j);
    indicador.setAttribute("aria-label", "Platillo " + (j + 1));
    if (j === 0) {
      indicador.className = "active";
      indicador.setAttribute("aria-current", "true");
    }
    contenedorIndicadores.appendChild(indicador);

    var item = document.createElement("div");
    item.className = "carousel-item" + (j === 0 ? " active" : "");
    item.innerHTML =
      '<div class="row g-0 align-items-center">' +
      '<div class="col-12 col-md-5 text-center p-3">' +
      '<img class="carrusel-img" alt="">' +
      '<small class="image-credit d-block text-muted mt-2"></small>' +
      "</div>" +
      '<div class="col-12 col-md-7 p-4 pb-5">' +
      '<span class="badge bg-secondary mb-2"></span>' +
      '<h2 class="h4 carrusel-titulo"></h2>' +
      '<p class="text-muted carrusel-desc"></p>' +
      '<div class="d-flex align-items-center gap-3">' +
      '<strong class="carrusel-precio"></strong>' +
      '<a class="btn btn-sm btn-verde">Ver receta</a>' +
      "</div>" +
      "</div>" +
      "</div>";

    var img = item.querySelector(".carrusel-img");
    img.src = r.image || "";
    img.alt = r.title;
    item.querySelector(".badge").textContent = r.category || "General";
    item.querySelector(".carrusel-titulo").textContent = r.title;
    item.querySelector(".carrusel-desc").textContent = r.description || "";
    item.querySelector(".carrusel-precio").textContent = "$" + Number(r.price || 0).toFixed(2);

    var enlace = item.querySelector("a.btn");
    enlace.href = "recetas.html?id=" + r.id;
    enlace.setAttribute("data-id", r.id);
    enlace.onclick = function () {
      prepararRecetaPost(this.getAttribute("data-id"));
    };

    mostrarCreditoImagen(item.querySelector(".image-credit"), r);
    contenedorItems.appendChild(item);
  }
}

function crearBotonesCategorias() {
  var contenedorCat = document.getElementById("filtroCategorias");
  if (!contenedorCat) return;

  var categorias = ["Todas"];
  for (let i = 0; i < listaRecetas.length; i++) {
    var cat = listaRecetas[i].category || listaRecetas[i].categoria || "General";
    if (categorias.indexOf(cat) === -1) {
      categorias.push(cat);
    }
  }

  contenedorCat.innerHTML = "";
  for (let j = 0; j < categorias.length; j++) {
    var nombreCat = categorias[j];
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm btn-categoria" + (nombreCat === categoriaActual ? " active" : "");
    btn.innerText = nombreCat;
    btn.setAttribute("data-cat", nombreCat);
    btn.onclick = function () {
      categoriaActual = this.getAttribute("data-cat");
      crearBotonesCategorias();
      filtrarMenu();
    };
    contenedorCat.appendChild(btn);
  }
}

function agregarFiltroPrecio() {
  var contenedorCat = document.getElementById("filtroCategorias");
  if (!contenedorCat || !contenedorCat.parentNode || document.getElementById("precioMaximo")) return;

  var barraPrecio = document.createElement("div");
  barraPrecio.className = "d-flex flex-wrap align-items-center gap-2 mt-2";
  barraPrecio.innerHTML =
    '<label for="precioMaximo" class="small text-muted mb-0">Precio máximo ($):</label>' +
    '<input type="number" id="precioMaximo" class="form-control form-control-sm" placeholder="Ej. 100" min="0" step="1" style="max-width: 140px;">' +
    '<button type="button" id="btnLimpiarPrecio" class="btn btn-sm btn-outline-secondary">Limpiar precio</button>';

  contenedorCat.parentNode.insertBefore(barraPrecio, contenedorCat.nextSibling);

  document.getElementById("precioMaximo").oninput = filtrarMenu;
  document.getElementById("btnLimpiarPrecio").onclick = function () {
    document.getElementById("precioMaximo").value = "";
    filtrarMenu();
  };
}

function filtrarMenu() {
  var buscador = document.getElementById("buscador");
  var texto = buscador ? buscador.value.toLowerCase().trim() : "";
  var inputPrecio = document.getElementById("precioMaximo");
  var maxPrecio = inputPrecio && inputPrecio.value !== "" ? parseFloat(inputPrecio.value) : null;

  var filtrados = [];

  for (let i = 0; i < listaRecetas.length; i++) {
    var item = listaRecetas[i];
    var nombre = (item.title || item.nombre || "").toLowerCase();
    var cat = item.category || item.categoria || "General";
    var precio = Number(item.price || item.precio || 0);

    var coincideCat = categoriaActual === "Todas" || cat === categoriaActual;
    var coincideTexto =
      texto === "" ||
      nombre.indexOf(texto) !== -1 ||
      cat.toLowerCase().indexOf(texto) !== -1 ||
      String(precio).indexOf(texto) !== -1;
    var coincidePrecio = maxPrecio === null || isNaN(maxPrecio) || precio <= maxPrecio;

    if (coincideCat && coincideTexto && coincidePrecio) {
      filtrados.push(item);
    }
  }

  mostrarTarjetas(filtrados);
}

function prepararRecetaPost(id) {
  localStorage.setItem("recetaSeleccionadaId", id);
}

function mostrarCreditoImagen(contenedor, receta) {
  contenedor.innerHTML = "";

  if (!receta.imageSource || !receta.imageCredit || !receta.imageLicenseUrl) {
    contenedor.classList.add("d-none");
    return;
  }

  contenedor.classList.remove("d-none");
  var fuente = document.createElement("a");
  fuente.href = receta.imageSource;
  fuente.target = "_blank";
  fuente.rel = "noopener noreferrer";
  fuente.textContent = receta.imageCredit;

  var licencia = document.createElement("a");
  licencia.href = receta.imageLicenseUrl;
  licencia.target = "_blank";
  licencia.rel = "noopener noreferrer";
  licencia.textContent = receta.imageLicense;

  contenedor.appendChild(document.createTextNode("Foto: "));
  contenedor.appendChild(fuente);
  contenedor.appendChild(document.createTextNode(" · "));
  contenedor.appendChild(licencia);
}

function mostrarTarjetas(arreglo) {
  var contenedor = document.getElementById("listaPlatillos");
  contenedor.innerHTML = "";

  if (arreglo.length === 0) {
    contenedor.innerHTML = '<div class="col-12"><p class="text-muted text-center py-4">No se encontraron platillos.</p></div>';
    return;
  }

  for (let i = 0; i < arreglo.length; i++) {
    var item = arreglo[i];
    var nombre = item.title;
    var precio = item.price;
    var categoria = item.category;
    var stock = item.stock;
    var imagen = item.image;

    var imgHtml = imagen
      ? '<img src="' + imagen + '" class="card-img-top p-3" alt="' + nombre + '" loading="lazy" decoding="async" style="height: 150px; object-fit: contain;">'
      : "";

    var col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";
    col.innerHTML =
      '<div class="card card-platillo h-100">' +
      imgHtml +
      '<small class="image-credit px-3 pb-2 text-muted"></small>' +
      '<div class="card-body d-flex flex-column">' +
      '<div class="d-flex justify-content-between align-items-start gap-2 mb-2">' +
      '<h2 class="h5 mb-0">' + nombre + "</h2>" +
      '<span class="badge bg-secondary">' + categoria + "</span>" +
      "</div>" +
      '<p class="text-muted small mb-3">' + stock + " porciones disponibles</p>" +
      '<div class="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">' +
      "<strong>$" + Number(precio).toFixed(2) + "</strong>" +
      '<a href="recetas.html?id=' + item.id + '" class="btn btn-sm btn-verde" onclick="prepararRecetaPost(' + item.id + ')">Ver receta</a>' +
      "</div>" +
      "</div>" +
      "</div>";

    mostrarCreditoImagen(col.querySelector(".image-credit"), item);
    contenedor.appendChild(col);
  }
}

async function cargarDetalleReceta() {
  await cargarRecetas();
  var parametros = new URLSearchParams(window.location.search);
  var id = parametros.get("id") || localStorage.getItem("recetaSeleccionadaId");
  var encontrada = false;

  for (let i = 0; i < listaRecetas.length; i++) {
    if (listaRecetas[i].id == id) {
      encontrada = true;
      var r = listaRecetas[i];
      document.getElementById("detalleReceta").classList.remove("d-none");
      document.getElementById("recetaTitulo").innerText = r.title || r.nombre || "";
      document.getElementById("recetaPrecio").innerText = "$" + Number(r.price || r.precio || 0).toFixed(2);
      document.getElementById("recetaCategoria").innerText = r.category || r.categoria || "";
      document.getElementById("recetaDescripcion").innerText = r.description || r.descripcion || "";
      document.getElementById("recetaTiempo").innerText = r.tiempo || "30 min";
      document.getElementById("recetaPorciones").innerText = r.stock || r.porciones || "1";
      document.getElementById("recetaDificultad").innerText = r.dificultad || "Media";

      var badge = document.getElementById("recetaDisponibilidad");
      if ((r.stock || 0) > 0) {
        badge.innerText = "Disponible";
        badge.className = "badge bg-success";
      } else {
        badge.innerText = "Agotado";
        badge.className = "badge bg-secondary";
      }

      var img = document.getElementById("recetaImagen");
      if (r.image || r.imagen) {
        img.src = r.image || r.imagen;
        img.alt = r.title || r.nombre || "Platillo";
        img.style.objectFit = "contain";
        img.classList.add("p-4");
      }
      mostrarCreditoImagen(document.getElementById("recetaImagenCredito"), r);

      var ul = document.getElementById("recetaIngredientes");
      ul.innerHTML = "";
      var ing = r.ingredientes || [];
      for (let j = 0; j < ing.length; j++) {
        var li = document.createElement("li");
        li.className = "list-group-item";
        li.innerText = ing[j];
        ul.appendChild(li);
      }

      var ol = document.getElementById("recetaPreparacion");
      ol.innerHTML = "";
      var prep = r.preparacion || [];
      for (let k = 0; k < prep.length; k++) {
        var paso = document.createElement("li");
        paso.className = "mb-2";
        paso.innerText = prep[k];
        ol.appendChild(paso);
      }
      break;
    }
  }

  if (!encontrada) {
    document.getElementById("mensajeReceta").innerHTML =
      '<div class="alert alert-warning">No se encontró la receta solicitada. <a href="index.html">Volver al menú</a></div>';
  }
}

async function iniciarSesion() {
  var usuarioInput = document.getElementById("usuario").value;
  var contraseniaInput = document.getElementById("contrasenia").value;
  var etiquetaError = document.getElementById("alertaLogin");

  if (usuarioInput.trim() === "" || contraseniaInput.trim() === "") {
    etiquetaError.innerText = "Completa usuario y contraseña";
    return;
  }

  try {
    await cargarUsuarios();
    var encontrado = null;
    for (let i = 0; i < listaUsuarios.length; i++) {
      var u = listaUsuarios[i];
      if (u.username == usuarioInput && u.password == contraseniaInput) {
        encontrado = u;
        break;
      }
    }

    if (!encontrado) {
      etiquetaError.innerText = "Credenciales incorrectas";
      return;
    }

    if (encontrado.activo === false) {
      etiquetaError.innerText = "Este usuario está inactivo";
      return;
    }

    localStorage.setItem("sesionUsuario", JSON.stringify(encontrado));
    window.location.href = "admin.html";
  } catch (error) {
    etiquetaError.innerText = "Error al leer usuarios";
  }
}

async function mostrarTabla() {
  await cargarRecetas();
  renderizarTablaLocal();
}

function guardarRegistro() {
  var id = document.getElementById("registroId").value;
  var nombre = document.getElementById("nombre").value;
  var precio = document.getElementById("precio").value;
  var stock = document.getElementById("stock").value;
  var categoria = document.getElementById("categoria").value;
  var ingredientes = document.getElementById("ingredientes").value;
  var preparacion = document.getElementById("preparacion").value;

  if (nombre.trim() === "" || isNaN(precio) || precio === "") {
    alert("Captura valores correctos y no vacios");
    return;
  }

  var ingArreglo = ingredientes.trim() === "" ? [] : ingredientes.split(",");
  var prepArreglo = preparacion.trim() === "" ? [] : preparacion.split(",");

  if (id === "") {
    var nuevoId = listaRecetas.length > 0 ? listaRecetas[listaRecetas.length - 1].id + 1 : 1;
    var nuevoItem = {
      id: nuevoId,
      title: nombre,
      price: parseFloat(precio),
      stock: parseInt(stock, 10) || 0,
      category: categoria || "General",
      tiempo: "30 min",
      dificultad: "Media",
      description: "Platillo registrado en el panel administrativo.",
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Mexican_Torta_534757.jpg/1280px-Mexican_Torta_534757.jpg",
      ingredientes: ingArreglo,
      preparacion: prepArreglo
    };
    listaRecetas.push(nuevoItem);
    guardarRecetasLocal();
    alert("Se registro con exito");
  } else {
    for (let i = 0; i < listaRecetas.length; i++) {
      if (listaRecetas[i].id == id) {
        listaRecetas[i].title = nombre;
        listaRecetas[i].price = parseFloat(precio);
        listaRecetas[i].stock = parseInt(stock, 10) || 0;
        listaRecetas[i].category = categoria || "General";
        listaRecetas[i].ingredientes = ingArreglo;
        listaRecetas[i].preparacion = prepArreglo;
        break;
      }
    }
    guardarRecetasLocal();
    alert("Se actualizo con exito");
  }

  renderizarTablaLocal();
  limpiarFormulario();
}

function renderizarTablaLocal() {
  var tbody = document.getElementById("tablaRegistros");
  tbody.innerHTML = "";
  for (let i = 0; i < listaRecetas.length; i++) {
    var prod = listaRecetas[i];
    var fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + prod.id + "</td>" +
      "<td>" + (prod.title || prod.nombre) + "</td>" +
      "<td>" + (prod.category || prod.categoria || "") + "</td>" +
      "<td>$" + Number(prod.price || prod.precio).toFixed(2) + "</td>" +
      "<td>" + (prod.stock || 0) + "</td>" +
      '<td class="text-end">' +
      '<button type="button" class="btn btn-sm btn-editar me-1" onclick="cargarEditar(' + prod.id + ')">Editar</button>' +
      '<button type="button" class="btn btn-sm btn-eliminar" onclick="eliminar(' + prod.id + ')">Eliminar</button>' +
      "</td>";
    tbody.appendChild(fila);
  }
}

function cargarEditar(id) {
  for (let i = 0; i < listaRecetas.length; i++) {
    if (listaRecetas[i].id == id) {
      var item = listaRecetas[i];
      document.getElementById("registroId").value = item.id;
      document.getElementById("nombre").value = item.title || item.nombre || "";
      document.getElementById("precio").value = item.price || item.precio || "";
      document.getElementById("stock").value = item.stock || 0;
      document.getElementById("categoria").value = item.category || item.categoria || "";
      document.getElementById("ingredientes").value = (item.ingredientes || []).join(", ");
      document.getElementById("preparacion").value = (item.preparacion || []).join(", ");
      document.getElementById("tituloForm").innerText = "Editar Platillo";
      break;
    }
  }
}

function eliminar(id) {
  var confirmar = confirm("¿Seguro que deseas eliminar el registro: " + id + "?");
  if (!confirmar) return;

  var nuevoArreglo = [];
  for (let i = 0; i < listaRecetas.length; i++) {
    if (listaRecetas[i].id != id) {
      nuevoArreglo.push(listaRecetas[i]);
    }
  }
  listaRecetas = nuevoArreglo;
  guardarRecetasLocal();
  renderizarTablaLocal();
  alert("El registro se elimino");
}

function limpiarFormulario() {
  document.getElementById("registroId").value = "";
  document.getElementById("nombre").value = "";
  document.getElementById("precio").value = "";
  document.getElementById("stock").value = "10";
  document.getElementById("categoria").value = "";
  document.getElementById("ingredientes").value = "";
  document.getElementById("preparacion").value = "";
  document.getElementById("tituloForm").innerText = "Agregar Platillo";
}

function cerrarSesion() {
  localStorage.removeItem("sesionUsuario");
  window.location.href = "login.html";
}