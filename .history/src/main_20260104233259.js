// src/main.js
import { crearEscena, configurarRedimension } from './core/escena.js';
import { crearControles } from './core/controles.js';
import { cargarDatosEdificios } from './utils/cargador.js';
import { gestionarEdificios } from './edificios/manager.js';
import { configurarInteractividad } from './utils/interactividad.js';

// Variables globales
let escena, camara, renderizador, controles, edificiosMesh;

async function iniciarSistema() {
    console.log("=".repeat(60));
    console.log("🚀 CAMPUS UDENAR 3D - SISTEMA MODULAR");
    console.log("=".repeat(60));
    
    try {
        // 1. Configurar escena 3D
        ({ escena, camara, renderizador } = crearEscena());
        configurarRedimension(camara, renderizador);
        
        // 2. Cargar datos
        const datosEdificios = await cargarDatosEdificios();
        
        // 3. Crear edificios
        edificiosMesh = gestionarEdificios(datosEdificios, escena);
        
        // 4. Configurar controles
        controles = crearControles(camara, renderizador);
        
        // 5. Configurar interactividad
        configurarInteractividad(edificiosMesh, camara, renderizador);
        
        // 6. Desplegar primer edificio
        setTimeout(() => {
            if (datosEdificios.length > 0) {
                window.toggleEdificio(datosEdificios[0].id);
            }
        }, 800);
        
        // 7. Iniciar animación
        iniciarAnimacion();
        
        // 8. Estado final
        setTimeout(() => {
            document.getElementById('estado').textContent = "✅ SISTEMA MODULAR";
        }, 1500);
        
        console.log("🎉 SISTEMA MODULAR INICIADO");
        console.log("=".repeat(60));
        
    } catch (error) {
        console.error("💥 ERROR:", error);
        document.getElementById('texto-estado').textContent = "❌ Error de sistema";
    }
}

function iniciarAnimacion() {
    function animar() {
        requestAnimationFrame(animar);
        if (controles) controles.update();
        renderizador.render(escena, camara);
    }
    animar();
    console.log("🎞️ Animación iniciada");
}

// Iniciar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarSistema);
} else {
    iniciarSistema();
}