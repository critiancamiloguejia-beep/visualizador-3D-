// ============================================
// 🎮 EVENTOS DE AUTENTICACIÓN
// ============================================

import { autenticacion } from './Autenticacion.js';

class ManejadorEventosAuth {
    constructor() {
        console.log("🎮 Manejador de eventos listo");
    }
    
    inicializar() {
        console.log("🔗 Configurando eventos...");
        
        // Login
        document.getElementById('btn-iniciar-sesion')?.addEventListener('click', (e) => {
            e.preventDefault();
            const email = document.getElementById('input-email')?.value;
            const password = document.getElementById('input-password')?.value;
            if (email && password) {
                const resultado = autenticacion.iniciarSesion(email, password);
                if (resultado && window.onAuthSuccess) {
                    window.onAuthSuccess();
                }
            }
        });

        // Registro
        document.getElementById('btn-crear-cuenta')?.addEventListener('click', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('input-nombre')?.value;
            const email = document.getElementById('input-email-registro')?.value;
            const password = document.getElementById('input-password-registro')?.value;
            const confirmarPassword = document.getElementById('input-confirmar-password')?.value;
            if (nombre && email && password && confirmarPassword) {
                const resultado = autenticacion.crearCuenta(nombre, email, password, confirmarPassword);
                if (resultado) {
                    this.mostrarMensajeExito("✅ Cuenta creada. Ahora puedes iniciar sesión.");
                    setTimeout(() => this.mostrarFormulario('login'), 2000);
                }
            }
        });

        // Invitado
        document.getElementById('btn-invitado')?.addEventListener('click', (e) => {
            e.preventDefault();
            autenticacion.entrarComoInvitado();
            if (window.onAuthSuccess) {
                window.onAuthSuccess();
            }
        });

        // Navegación entre formularios
        document.getElementById('btn-mostrar-registro')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarFormulario('registro');
        });

        document.getElementById('btn-volver-login')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarFormulario('login');
        });

        console.log("✅ Eventos configurados");
    }
    
    mostrarFormulario(tipo) {
        document.getElementById('formulario-login').style.display = 'none';
        document.getElementById('formulario-registro').style.display = 'none';
        document.getElementById('formulario-recuperacion').style.display = 'none';
        
        if (tipo === 'login') {
            document.getElementById('formulario-login').style.display = 'block';
        } else if (tipo === 'registro') {
            document.getElementById('formulario-registro').style.display = 'block';
        }
        
        this.limpiarMensajes();
    }
    
    limpiarMensajes() {
        document.getElementById('mensaje-error').style.display = 'none';
        document.getElementById('mensaje-registro').style.display = 'none';
    }
    
    mostrarMensajeExito(mensaje) {
        const elemento = document.getElementById('mensaje-registro');
        if (elemento) {
            elemento.textContent = mensaje;
            elemento.style.display = 'block';
            elemento.style.color = '#2E7D32';
            elemento.style.background = '#e8f5e9';
        }
    }
}

export const eventosAuth = new ManejadorEventosAuth();