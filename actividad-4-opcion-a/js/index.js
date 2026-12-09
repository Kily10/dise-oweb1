$(function () {
  var $enlaces = $("#lift a[data-destino]");
  var $secciones = $("section.seccion");
  var $btnArriba = $("#btn-arriba");
  var $btnTema = $("#btn-tema");

  function actualizarEnlaceActivo() {
    var scrollActual = $(window).scrollTop();
    var indiceActivo = 0;

    $secciones.each(function (i) {
      var inicioSeccion = $(this).offset().top - 200;
      if (scrollActual >= inicioSeccion) {
        indiceActivo = i;
      }
    });

    $enlaces.removeClass("active-color");
    $enlaces.eq(indiceActivo).addClass("active-color");

    if (scrollActual > 300) {
      $btnArriba.fadeIn(200);
    } else {
      $btnArriba.fadeOut(200);
    }
  }

  $enlaces.on("click", function (e) {
    e.preventDefault();
    var destino = $(this).data("destino");
    var $objetivo = $(destino);
    if ($objetivo.length) {
      $("html, body").stop().animate(
        { scrollTop: $objetivo.offset().top },
        500
      );
    }
  });

  $btnArriba.on("click", function () {
    $("html, body").stop().animate({ scrollTop: 0 }, 500);
  });

  $btnTema.on("click", function () {
    $("body").toggleClass("modo-oscuro");
    var oscuroActivo = $("body").hasClass("modo-oscuro");
    $(this).text(oscuroActivo ? "Modo claro" : "Modo oscuro");
    $(this).attr("aria-pressed", oscuroActivo ? "true" : "false");
  });

  $btnArriba.hide();
  actualizarEnlaceActivo();
  $(window).on("scroll", actualizarEnlaceActivo);
});
