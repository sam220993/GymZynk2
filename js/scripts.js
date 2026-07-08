function redirigirPagina(event, urlDestino) {
    // 1. Evitamos que el href="#" nos salte a la parte superior de la página actual
    event.preventDefault(); 
    
    // 2. Redirigimos al usuario al nuevo archivo
    window.location.href = urlDestino; 
}

// Función para hacer visible el modal
function abrirModalApariencia() {
    document.getElementById('modalMascota').style.display = 'flex';
}

// Función para volver a ocultar el modal
function cerrarModalApariencia() {
    document.getElementById('modalMascota').style.display = 'none';
}
// Abrir y cerrar ventana de inventario
function abrirModalProducto() {
    document.getElementById('modalNuevoProducto').style.display = 'flex';
}

function cerrarModalProducto() {
    document.getElementById('modalNuevoProducto').style.display = 'none';
}