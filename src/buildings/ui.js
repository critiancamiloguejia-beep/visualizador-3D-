// src/edificios/ui.js
export function crearInterfazEdificios(datosEdificios) {
    const listaHTML = [];
    
    datosEdificios.forEach((datos) => {
        const colorHex = datos.color.toString(16).padStart(6, '0');
        const profundidadReal = (datos.dimensiones.ancho * 0.7).toFixed(1);
        const alturaTotal = (datos.pisos * 4).toFixed(1);
        
        listaHTML.push(`
            <div class="tarjeta-edificio" id="tarjeta-${datos.id}" 
                 style="border-left-color: #${colorHex}">
                <div class="encabezado-edificio" onclick="toggleEdificio('${datos.id}')">
                    <div class="nombre-edificio">🏢 ${datos.nombre}</div>
                    <button class="boton-desplegar">▼</button>
                </div>
                <div class="detalles-edificio" id="detalles-${datos.id}">
                    <div class="info-linea">
                        <span class="info-etiqueta">📚 Descripción:</span>
                        <span>${datos.descripcion}</span>
                    </div>
                    <div class="info-linea">
                        <span class="info-etiqueta">🏗️ Pisos:</span>
                        <span>${datos.pisos}</span>
                    </div>
                    <div class="info-linea">
                        <span class="info-etiqueta">🎨 Color:</span>
                        <span style="color: #${colorHex}">#${colorHex}</span>
                    </div>
                    <div class="info-linea">
                        <span class="info-etiqueta">📍 Posición:</span>
                        <span>X: ${datos.posicion.x}, Z: ${datos.posicion.z}</span>
                    </div>
                    <div class="info-linea">
                        <span class="info-etiqueta">📐 Dimensiones:</span>
                        <span>${datos.dimensiones.ancho}m × ${profundidadReal}m × ${alturaTotal}m</span>
                    </div>
                </div>
            </div>
        `);
    });
    
    document.getElementById('lista-edificios').innerHTML = listaHTML.join('');
    console.log(`📋 Interfaz creada: ${datosEdificios.length} tarjetas`);
}

// Función global para desplegar/ocultar
window.toggleEdificio = function(id) {
    const detalles = document.getElementById(`detalles-${id}`);
    const tarjeta = document.getElementById(`tarjeta-${id}`);
    const boton = tarjeta.querySelector('.boton-desplegar');
    
    const estaMostrando = detalles.classList.contains('mostrar');
    
    detalles.classList.toggle('mostrar');
    tarjeta.classList.toggle('abierto');
    boton.textContent = estaMostrando ? '▼' : '▲';
};