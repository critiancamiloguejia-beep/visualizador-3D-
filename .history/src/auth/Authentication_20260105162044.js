// ============================================
// 🔐 SISTEMA DE AUTENTICACIÓN COMPLETO
// ============================================

import { permisos } from './Permissions.js';

export class SistemaAutenticacion {
    constructor() {
        // Base de datos de usuarios (en producción esto va en backend)
        this.usuarios = {
            "admin@udenar.edu.co": {
                password: "admin123",
                tipo: "admin",
                nombre: "Administrador Principal",
                email: "admin@udenar.edu.co",
                fechaRegistro: "2024-01-01",
                ultimoAcceso: null
            },
            "editor@udenar.edu.co": {
                password: "editor123",
                tipo: "editor",
                nombre: "Editor General",
                email: "editor@udenar.edu.co",
                fechaRegistro: "2024-01-15",
                ultimoAcceso: null
            },
            "usuario@udenar.edu.co": {
                password: "user123",
                tipo: "usuario",
                nombre: "Usuario Demo",
                email: "usuario@udenar.edu.co",
                fechaRegistro: "2024-02-01",
                ultimoAcceso: null
            }
        };

        // Usuario actual (inicia como invitado)
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };
    }

    // ==================== MÉTODOS PRINCIPALES ====================

    // Iniciar sesión
    iniciarSesion(email, password) {
        console.log("🔐 Intentando login:", email);
        
        // Validaciones básicas
        if (!email || !password) {
            this.mostrarError("Por favor completa todos los campos");
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarError("Email no válido. Use formato: usuario@udenar.edu.co");
            return false;
        }

        // Verificar usuario
        if (this.usuarios[email]) {
            if (this.usuarios[email].password === password) {
                // ¡Login exitoso!
                this.usuarioActual = {
                    autenticado: true,
                    tipo: this.usuarios[email].tipo,
                    nombre: this.usuarios[email].nombre,
                    email: email,
                    token: this.generarToken(),
                    fechaLogin: new Date().toISOString()
                };

                // Actualizar último acceso
                this.usuarios[email].ultimoAcceso = new Date().toISOString();
                
                // Guardar en localStorage
                this.guardarSesion();
                
                // Actualizar sistema de permisos
                permisos.cambiarTipoUsuario(this.usuarioActual.tipo);
                
                console.log("✅ Login exitoso:", this.usuarioActual);
                return true;
            } else {
                this.mostrarError("Contraseña incorrecta");
                return false;
            }
        } else {
            this.mostrarError("Usuario no encontrado. ¿Quieres crear una cuenta?");
            return false;
        }
    }

    // Crear nueva cuenta
    crearCuenta(nombre, email, password, confirmarPassword) {
        console.log("📝 Creando cuenta:", email);
        
        // Validaciones
        if (!nombre || !email || !password || !confirmarPassword) {
            this.mostrarErrorRegistro("Todos los campos son obligatorios");
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarErrorRegistro("Email no válido. Use: usuario@udenar.edu.co");
            return false;
        }

        if (password.length < 6) {
            this.mostrarErrorRegistro("La contraseña debe tener al menos 6 caracteres");
            return false;
        }

        if (password !== confirmarPassword) {
            this.mostrarErrorRegistro("Las contraseñas no coinciden");
            return false;
        }

        // Verificar si el usuario ya existe
        if (this.usuarios[email]) {
            this.mostrarErrorRegistro("Este email ya está registrado");
            return false;
        }

        // Crear nuevo usuario (tipo 'usuario' por defecto)
        this.usuarios[email] = {
            password: password,
            tipo: "usuario",
            nombre: nombre,
            email: email,
            fechaRegistro: new Date().toISOString(),
            ultimoAcceso: null
        };

        console.log("✅ Cuenta creada exitosamente:", email);
        return true;
    }

    // Recuperar contraseña (simulado)
    recuperarContraseña(email) {
        if (!this.validarEmail(email)) {
            this.mostrarErrorRecuperacion("Email no válido");
            return false;
        }

        if (!this.usuarios[email]) {
            this.mostrarErrorRecuperacion("Email no registrado");
            return false;
        }

        console.log(`📧 Enviando enlace de recuperación a: ${email}`);
        return true;
    }

    // Entrar como invitado
    entrarComoInvitado() {
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };

        permisos.cambiarTipoUsuario('invitado');
        console.log("👋 Entrando como invitado");
        return true;
    }

    // Cerrar sesión
    cerrarSesion() {
        console.log("👋 Cerrando sesión de:", this.usuarioActual.email);
        
        // Limpiar localStorage
        localStorage.removeItem('sesion_udenar_3d');
        
        // Resetear usuario actual
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };
        
        permisos.cambiarTipoUsuario('invitado');
        console.log("✅ Sesión cerrada");
        return true;
    }

    // ==================== MÉTODOS AUXILIARES ====================

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    generarToken() {
        return 'token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    }

    guardarSesion() {
        const sesionData = {
            email: this.usuarioActual.email,
            token: this.usuarioActual.token,
            fecha: new Date().toISOString()
        };
        localStorage.setItem('sesion_udenar_3d', JSON.stringify(sesionData));
    }

    verificarSesionGuardada() {
        const sesionGuardada = localStorage.getItem('sesion_udenar_3d');
        if (sesionGuardada) {
            try {
                const sesion = JSON.parse(sesionGuardada);
                if (this.usuarios[sesion.email]) {
                    console.log("🔄 Sesión guardada encontrada:", sesion.email);
                    return true;
                }
            } catch (e) {
                console.warn("❌ Error al leer sesión guardada:", e);
            }
        }
        return false;
    }

    getUsuarioActual() {
        return this.usuarioActual;
    }

    // ==================== INTERFAZ ====================

    mostrarError(mensaje) {
        const errorElement = document.getElementById('mensaje-error');
        if (errorElement) {
            errorElement.textContent = mensaje;
            errorElement.style.display = 'block';
        }
        console.error("❌ Error login:", mensaje);
    }

    mostrarErrorRegistro(mensaje) {
        const errorElement = document.getElementById('mensaje-registro');
        if (errorElement) {
            errorElement.textContent = mensaje;
            errorElement.style.display = 'block';
        }
        console.error("❌ Error registro:", mensaje);
    }

    mostrarErrorRecuperacion(mensaje) {
        const errorElement = document.getElementById('mensaje-recuperacion');
        if (errorElement) {
            errorElement.textContent = mensaje;
            errorElement.style.display = 'block';
            errorElement.style.color = '#d32f2f';
            errorElement.style.background = '#ffebee';
        }
        console.error("❌ Error recuperación:", mensaje);
    }
}

// Exportar instancia única
export const auth = new SistemaAutenticacion();