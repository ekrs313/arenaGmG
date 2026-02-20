
$(document).ready(function() {
    
    /* ==========================================================================
       1. LÓGICA DE LA TIENDA (Añadir, borrar y finalizar compra)
       ========================================================================== */
    
    // Aquí creamos una "caja vacía" (un objeto) donde guardaremos lo que el usuario va comprando.
    let carrito = {};

    // 1.1 - AÑADIR AL CARRITO
    $('.btn-add-carrito').on('click', function() {
        // Sacamos el ID y el nombre del producto 
        let idProducto = $(this).data('id');
        let nombreProducto = $(this).data('nombre');
        
        // Buscamos cuánta cantidad ha elegido el usuario
        let inputCantidad = $(this).siblings('.input-cantidad');
        let cantidad = parseInt(inputCantidad.val());

        // Si la cantidad es mayor que cero se mete al carrito 
        if (cantidad > 0) {
            // Si el producto ya estaba en el carrito, solo le sumamos la nueva cantidad
            if (carrito[idProducto]) {
                carrito[idProducto].cantidad += cantidad;
            } else {
                // Si es la primera vez que lo añade, lo registramos como nuevo
                carrito[idProducto] = {
                    nombre: nombreProducto,
                    cantidad: cantidad
                };
            }

            // Llamamos a la función que redibuja el carrito en la pantalla
            actualizarCarritoUI();
            
            // el botón se pone verde un segundo para que sepas que ha funcionado
            $(this).text('¡Añadido!').css('background-color', '#22c55e');
            setTimeout(() => {
                $(this).text('Añadir al carrito').css('background-color', '');
            }, 1000);
        }
    });

    // 1.2 - BORRAR UN ARTÍCULO DEL CARRITO
    $('#lista-carrito').on('click', '.btn-borrar-item', function() {
        let idProducto = $(this).data('id'); // Vemos qué producto quiere borrar
        
        delete carrito[idProducto]; //borramos la caja 
        
        actualizarCarritoUI(); // actualizamos 
    });

    // 1.3 - FINALIZAR COMPRA
    $('#btn-comprar').on('click', function() {
        // si la caja esta vacia
        if (Object.keys(carrito).length === 0) {
            alert('¡El carrito está vacío! Añade algún producto antes de comprar.');
            return; 
        }

        // Si hay articulos manda una alerta 
        alert('🎉 ¡Compra realizada con éxito! Preparamos tu pedido para un envío rápido .');

        // Vaciamos el carrito 
        carrito = {};

        // Actualizamos 
        actualizarCarritoUI();
    });

    // 1.4 - FUNCIÓN PARA DIBUJAR EL CARRITO
    // Esta función coge los datos invisibles y los convierte en el HTML que ve el usuario en la cajita de la derecha
    function actualizarCarritoUI() {
        let listaCarrito = $('#lista-carrito');
        listaCarrito.empty(); // Primero borramos lo que haya dibujado para no duplicar cosas
        
        let totalArticulos = 0;

        // Recorremos todos los productos que hay en nuestra caja 
        $.each(carrito, function(id, producto) {
            // Y por cada uno, dibujamos una línea en la lista (con su botón de papelera)
            listaCarrito.append(`
                <li class="carrito-item">
                    <span class="item-info">${producto.nombre} <strong>x${producto.cantidad}</strong></span>
                    <button class="btn-borrar-item" data-id="${id}" title="Eliminar producto">🗑️</button>
                </li>
            `);
            totalArticulos += producto.cantidad; // Vamos sumando el total
        });

        // Si al final vemos que no hay nada, ponemos el mensaje de que está vacío
        if (totalArticulos === 0) {
            listaCarrito.append('<li class="carrito-vacio">El carrito está vacío.</li>');
        }

        // Actualizamos el numerito verde que dice "Artículos totales"
        $('#total-articulos').text(totalArticulos);
    }


    /* ==========================================================================
       2. LÓGICA DE EVENTOS (Área Privada interactiva)
       ========================================================================== */

    // 2.1 - ARRASTRAR (JQUERY UI SORTABLE)
    // Esto comprueba si estamos en la página de eventos y activa la función para ordenar torneos con el ratón
    if ($('#lista-eventos-usuario').length) {
        $('#lista-eventos-usuario').sortable({
            placeholder: "ui-state-highlight", // Pinta un hueco clarito para que veas dónde va a caer
            cursor: "grabbing" // Cambia la forma del ratón a una "mano agarrando"
        });
    }

    // 2.2 - APUNTARSE A UN TORNEO
    $('.btn-apuntar').on('click', function() {
        let nombreEvento = $(this).data('evento'); // Sacamos el nombre del torneo
        let colorClase = $(this).data('color'); // Cogemos su color 
        let listaUsuario = $('#lista-eventos-usuario');

        // para que no se apunte dos veces
        let yaInscrito = false;
        listaUsuario.find('.nombre-evento-registrado').each(function() {
            if ($(this).text() === nombreEvento) {
                yaInscrito = true;
            }
        });

        // Si le da nuevo al boton 
        if (yaInscrito) {
            alert('⚠️ Ya estás apuntado a este torneo');
            return;
        }

        // Si no esta apuntado a ningun torneo le ponemos  "Aún no te has inscrito..."
        listaUsuario.find('.evento-vacio').remove();

        // Construimos el HTML del torneo para su calendario personal
        let nuevoEvento = $(`
            <li class="item-evento-registrado" style="border-left-color: var(--${colorClase}, #3b82f6);">
                <span class="nombre-evento-registrado">${nombreEvento}</span>
                <button class="btn-eliminar">❌ Borrar</button>
            </li>
        `);

        // Hacemos que aparezca con una animación suave (fadeIn)
        nuevoEvento.hide().appendTo(listaUsuario).fadeIn(500);

        // Cambiamos el botón a verde 
        $(this).text('¡Inscrito!').css({
            'background-color': '#22c55e',
            'border-color': '#22c55e',
            'color': '#fff'
        });
    });

    // 2.3 - BORRAR UN TORNEO DEL CALENDARIO
    $('#lista-eventos-usuario').on('click', '.btn-eliminar', function() {
        let itemLista = $(this).parent();
        let nombreEventoBorrado = itemLista.find('.nombre-evento-registrado').text();

        // Hacemos que el torneo desaparezca difuminándose (fadeOut)
        itemLista.fadeOut(300, function() {
            $(this).remove(); // Lo borramos del HTML
            
            // al botón original de apuntarse le quitamos el color verde
            $('.btn-apuntar').each(function() {
                if ($(this).data('evento') === nombreEventoBorrado) {
                    $(this).text('Apuntarse').css({
                        'background-color': '',
                        'border-color': '',
                        'color': ''
                    });
                }
            });

            // Si se queda sin torneos, volvemos a poner el mensaje por defecto
            if ($('#lista-eventos-usuario li').length === 0) {
                $('#lista-eventos-usuario').append('<li class="evento-vacio">Aún no te has inscrito a ningún torneo.</li>');
            }
        });
    });


    /* ==========================================================================
       3. LÓGICA DE CONTACTO (jQuery UI y Validaciones)
       ========================================================================== */
    
    // 3.1 Datepicker (El calendario emergente)
    // Lo configuramos para que salga en español y no deje coger fechas del pasado
    if ($('#fecha').length) {
        $('#fecha').datepicker({
            dateFormat: "dd/mm/yy",
            minDate: 0, // No permite viajar al pasado
            firstDay: 1, // La semana empieza el lunes
            monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
            dayNamesMin: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá']
        });
    }

    // 3.2 Tooltip (El bocadillo de ayuda flotante)
    // Aparece cuando el usuario pasa el ratón por el icono de información "ℹ️"
    if ($('.icono-ayuda').length) {
        $('.icono-ayuda').tooltip({
            position: { my: "left+15 center", at: "right center" }
        });
    }

    // 3.3 Autocomplete 
    // Te ayuda a escribir rápido y sin faltas de ortografía
    if ($('#juego').length) {
        let juegosPopulares = [
            "Valorant",
            "League of Legends",
            "Counter-Strike 2 (CS2)",
            "Overwatch 2",
            "Rocket League",
            "Super Smash Bros. Ultimate",
            "Apex Legends",
            "Fortnite",
            "Dota 2",
            "EA Sports FC 24"
        ];
        
        $('#juego').autocomplete({
            source: juegosPopulares,
            minLength: 1 // Con que escribas una sola letra, ya te da sugerencias
        });
    }

    // 3.4 VALIDACIÓN DEL FORMULARIO DE CONTACTO
    $('#form-contacto').attr('novalidate', true);

    $('#form-contacto').on('submit', function(e) {
        e.preventDefault(); // Paramos el envío real para comprobar las cosas nosotros primero

        // se coje el texto y se quitan los espacios vacios 
        let nombre = $('#nombre').val().trim();
        let email = $('#email').val().trim();
        let mensaje = $('#mensaje').val().trim();

        // si se deja en blanco 
        if (nombre === '' || email === '' || mensaje === '') {
            alert('⚠️ Falta un apartado obligatorio por rellenar. Revísalo, por favor.');
        } 
        // si se deja el @
        else if (!email.includes('@')) {
            alert('⚠️ Ese correo no parece válido (le falta el símbolo "@").');
        } 
        // en caso contrario estara bien 
        else {
            alert('✅ ¡Mensaje enviado con éxito a nuestra sede de Zaragoza! En breve te responderemos.');
            
            // Y le dejamos el formulario vacío 
            $(this)[0].reset();
        }
    });

});