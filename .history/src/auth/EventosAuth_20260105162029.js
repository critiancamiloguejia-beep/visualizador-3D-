// src/auth/EventosAuth.js
export class EventosAuth {
    constructor(autenticacion, permisos) {
        this.auth = autenticacion;
        this.permisos = permisos;
    }

    inicializar() {
        console.log("🔐 Sistema de eventos de autenticación inicializando...");
        
        this.setupEventosLogin();
        this.setupEventosRegistro();
        this.setupEventosRecuperacion();
        this.setupEventosInvitado();
        
        // Verificar sesión guardada
        if (this.auth.verificarSesionGuardada()) {
            console.log("ℹ️ Hay sesión guardada.");
        }

        console.log("✅ Eventos de autenticación listos");
    }

    setupEventosLogin() {
        const btnIniciarSesion = document.getElementById('btn-iniciar-sesion');
        if (btnIniciarSesion) {
            btnIniciarSesion.addEventListener('click', (e) => {
                e.preventDefault();
                this.manejarLogin();
            });
        }

        // Enter en password
        const inputPassword = document.getElementById('input-password');
        if (inputPassword) {
            inputPassword.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.manejarLogin();
                }
            });
        }
    }

    setupEventosRegistro() {
        const btnMostrarRegistro = document.getElementById('btn-mostrar-registro');
        if (btnMostrarRegistro) {
            btnMostrarRegistro.addEventListener('click', (e) => {
                e.preventDefault();
                this.mostrarFormulario('registro');
            });
        }

        const btnCrearCuenta = document.getElementById('btn-crear-cuenta');
        if (btnCrearCuenta) {
            btnCrearCuenta.addEventListener('click', (e) => {
                e.preventDefault();
                this.manejarRegistro();
            });
        }

        const btnVolverLogin = document.getElementById('btn-volver-login');
        if (btnVolverLogin) {
            btnVolverLogin.addEventListener('click', (e) => {
                e.preventDefault();
                this.mostrarFormulario('login');
            });
        }
    }

    setupEventosRecuperacion() {
        const btnOlvideContrasena = document.getElementById('btn-olvide-contrasena');
        if (btnOlvideContrasena) {
            btnOlvideContrasena.addEventListener('click', (e) => {
                e.preventDefault();
                this.mostrarFormulario('recuperacion');
            });
        }

        const btnEnviarRecuperacion = document.getElementById('btn-enviar-recuperacion');
        if (btnEnviarRecuperacion) {
            btnEnviarRecuperacion.addEventListener('click', (e) => {
                e.preventDefault();
                this.manejarRecuperacion();
            });
        }

        const btnVolverLoginRecuperacion = document.getElementById('btn-volver-login-recuperacion');
        if (btnVolverLoginRecuperacion) {
            btnVolverLoginRecuperacion.addEventListener('click', (e) => {
                e.preventDefault();
                this.mostrarFormulario('login');
            });
        }
    }

    setupEventosInvitado() {
        const btnInvitado = document.getElementById('btn-invitado');
        if (btnInvitado) {
            btnInvitado.addEventListener('click', (e) => {
                e.preventDefault();
                this.manejarInvitado();
            });
        }
    }

    manejarLogin() {
        const email = document.getElementById('input-email').value;
        const password = document.getElementById('input-password').value;

        const resultado = this.auth.iniciarSesion(email, password);
        
        this.mostrarMensaje('login', resultado.mensaje, resultado.exito ? 'success' : 'error');
        
        if (resultado.exito) {
            // Actualizar permisos
            this.permisos.cambiarTipoUsuario(resultado.usuario.tipo);
            
            // Mostrar página principal
            this.mostrarPaginaPrincipal();
            
            // Disparar evento personalizado
            window.dispatchEvent(new CustomEvent('auth:login', { 
                detail: resultado.usuario 
            }));
        }
    }

    manejarRegistro() {
        const nombre = document.getElementById('input-nombre').value;
        const email = document.getElementById('input-email-registro').value;
        const password = document.getElementById('input-password-registro').value;
        const confirmarPassword = document.getElementById('input-confirmar-password').value;

        const resultado = this.auth.crearCuenta(nombre, email, password, confirmarPassword);
        
        this.mostrarMensaje('registro', resultado.mensaje, resultado.exito ? 'success' : 'error');
        
        if (resultado.exito) {
            // Volver al login después de 2 segundos
            setTimeout(() => {
                this.mostrarFormulario('login');
            }, 2000);
        }
    }

    manejarRecuperacion() {
        const email = document.getElementById('input-email-recuperacion').value;
        
        const resultado = this.auth.recuperarContraseña(email);
        
        this.mostrarMensaje('recuperacion', resultado.mensaje, resultado.exito ? 'success' : 'error');
    }

    manejarInvitado() {
        const resultado = this.auth.entrarComoInvitado();
        
        if (resultado.exito) {
            // Actualizar permisos
            this.permisos.cambiarTipoUsuario('invitado');
            
            // Mostrar página principal
            this.mostrarPaginaPrincipal();
            
            // Disparar evento
            window.dispatchEvent(new CustomEvent('auth:invitado'));
        }
    }

    mostrarFormulario(tipo) {
        document.getElementById('formulario-login').style.display = 'none';
        document.getElementById('formulario-registro').style.display = 'none';
        document.getElementById('formulario-recuperacion').style.display = 'none';
        
        if (tipo === 'login') {
            document.getElementById('formulario-login').style.display = 'block';
            document.getElementById('input-email').focus();
        } else if (tipo === 'registro') {
            document.getElementById('formulario-registro').style.display = 'block';
            document.getElementById('input-nombre').focus();
        } else if (tipo === 'recuperacion') {
            document.getElementById('formulario-recuperacion').style.display = 'block';
            document.getElementById('input-email-recuperacion').focus();
        }
        
        this.limpiarMensajes();
    }

    mostrarPaginaPrincipal() {
        document.getElementById('pagina-login').style.display = 'none';
        document.getElementById('contenedor-principal').style.display = 'block';
        
        const usuario = this.auth.obtenerUsuarioActual();
        const estadoElement = document.getElementById('estado');
        if (estadoElement) {
            estadoElement.textContent = "👋 Bienvenido, " + usuario.nombre;
        }
        
        console.log("🏠 Mostrando página principal para:", usuario.nombre);
        
        // Disparar evento para iniciar 3D
        window.dispatchEvent(new CustomEvent('auth:paginaPrincipalLista'));
    }

    mostrarMensaje(tipoFormulario, mensaje, tipo = 'error') {
        const elementoId = `mensaje-${tipoFormulario}`;
        const elemento = document.getElementById(elementoId);
        
        if (elemento) {
            elemento.textContent = mensaje;
            elemento.style.display = 'block';
            
            if (tipo === 'success') {
                elemento.style.color = '#2E7D32';
                elemento.style.background = '#e8f5e9';
            } else {
                elemento.style.color = '#d32f2f';
                elemento.style.background = '#ffebee';
            }
            
            console.log(`${tipo.toUpperCase()} ${tipoFormulario}:`, mensaje);
        }
    }

    limpiarMensajes() {
        ['error', 'registro', 'recuperacion'].forEach(tipo => {
            const elemento = document.getElementById(`mensaje-${tipo}`);
            if (elemento) {
                elemento.style.display = 'none';
            }
        });
    }
}