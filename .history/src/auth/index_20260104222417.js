// ============================================
// 📦 ENTRADA DEL MÓDULO DE AUTENTICACIÓN
// ============================================

export { autenticacion } from './Autenticacion.js';
export { permisos } from './Permisos.js';
export { eventosAuth } from './EventosAuth.js';

// Inicialización automática
import { eventosAuth } from './EventosAuth.js';

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        eventosAuth.inicializar();
        console.log("✅ Módulo de autenticación cargado");
    });
} else {
    eventosAuth.inicializar();
    console.log("✅ Módulo de autenticación cargado");
}