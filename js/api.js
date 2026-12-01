var listaRecetas = [];
var listaUsuarios = [];
var versionCatalogoRecetas = "2";

async function cargarRecetas() {
  var guardadas = localStorage.getItem("recetasCocina");
  var versionGuardada = localStorage.getItem("recetasCocinaVersion");
  if (guardadas && versionGuardada === versionCatalogoRecetas) {
    listaRecetas = JSON.parse(guardadas);
    return listaRecetas;
  }

  var respuesta = await fetch("../data/recetas.json");
  var datos = await respuesta.json();
  if (!guardadas) {
    listaRecetas = datos.products;
  } else {
    listaRecetas = JSON.parse(guardadas);
    var productosGuardadosPorId = new Map();
    var siguienteId = datos.products.length;

    for (let i = 0; i < listaRecetas.length; i++) {
      var idGuardado = Number(listaRecetas[i].id);
      productosGuardadosPorId.set(idGuardado, listaRecetas[i]);
      if (idGuardado > siguienteId) {
        siguienteId = idGuardado;
      }
    }

    for (let i = 0; i < datos.products.length; i++) {
      var productoNuevo = datos.products[i];
      var productoExistente = productosGuardadosPorId.get(Number(productoNuevo.id));

      if (!productoExistente) {
        listaRecetas.push(productoNuevo);
      } else if (productoExistente.title === productoNuevo.title) {
        productoExistente.image = productoNuevo.image;
        productoExistente.imageSource = productoNuevo.imageSource;
        productoExistente.imageCredit = productoNuevo.imageCredit;
        productoExistente.imageLicense = productoNuevo.imageLicense;
        productoExistente.imageLicenseUrl = productoNuevo.imageLicenseUrl;
      } else {
        siguienteId++;
        listaRecetas.push(Object.assign({}, productoNuevo, { id: siguienteId }));
      }
    }
  }

  localStorage.setItem("recetasCocina", JSON.stringify(listaRecetas));
  localStorage.setItem("recetasCocinaVersion", versionCatalogoRecetas);
  return listaRecetas;
}

function guardarRecetasLocal() {
  localStorage.setItem("recetasCocina", JSON.stringify(listaRecetas));
}

async function cargarUsuarios() {
  var respuesta = await fetch("../data/usuarios.json");
  var datos = await respuesta.json();
  listaUsuarios = datos.users;
  return listaUsuarios;
}