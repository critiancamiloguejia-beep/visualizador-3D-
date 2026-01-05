// ============================================
// 🔐 SISTEMA DE AUTENTICACIÓN
// ============================================

import { permisos } from './Permisos.js';

class SistemaAutenticacion {
    constructor() {
        this.usuarios = {
            "admin@udenar.edu.co": {
                password: "admin123",
                tipo: "admin",
                nombre: "Administrador Principal",
                email: "admin@udenar.edu.co"
            },
            "editor@udenar.edu.co": {
                password: "editor123",
                tipo: "editor",
                nombre: "Editor General",
                email: "editor@udenar.edu.co"
            },
            "usuario@udenar.edu.co": {
                password: "user123",
                tipo: "usuario",
                nombre: "Usuario Demo",
                email: "usuario@udenar.edu.co"
            }
        };

        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null
        };
    }

    iniciarSesion(email, password) {
        console.log("🔐 Login:", email);
        
        if (!email || !password) {
            this.mostrarError("Completa todos los campos");
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarError("Email no válido");
            return false;
        }

        if (this.usuarios[email]) {
            if (this.usuarios[email].password === password) {
                this.usuarioActual = {
                    autenticado: true,
                    tipo: this.usuarios[email].tipo,
                    nombre: this.usuarios[email].nombre,
                    email: email
                };

                permisos.cambiarTipoUsuario(this.usuarioActual.tipo);
                localStorage.setItem('sesion_udenar_3d', JSON.stringify({email: email}));
                
                console.log("✅ Login exitoso");
                return true;
            } else {
                this.mostrarError("Contraseña incorrecta");
                return false;
            }
        } else {
            this.mostrarError("Usuario no encontrado");
            return false;
        }
    }

    crearCuenta(nombre, email, password, confirmarPassword) {
        console.log("📝 Creando cuenta:", email);
        
        if (!nombre || !email || !password || !confirmarPassword) {
            this.mostrarErrorRegistro("Todos los campos son obligatorios");
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarErrorRegistro("Email no válido");
            return false;
        }

        if (password.length < 6) {
            this.mostrarErrorRegistro("Mínimo 6 caracteres");
            return false;
        }

        if (password !== confirmarPassword) {
            this.mostrarErrorRegistro("Las contraseñas no coinciden");
            return false;
        }

        if (this.usuarios[email]) {
            this.mostrarErrorRegistro("Email ya registrado");
            return false;
        }

        this.usuarios[email] = {
            password: password,
            tipo: "usuario",
            nombre: nombre,
            email: email
        };

        console.log("✅ Cuenta creada");
        return true;
    }

    entrarComoInvitado() {
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null
        };

        permisos.cambiarTipoUsuario('invitado');
        console.log("👋 Entrando como invitado");
        return true;
    }

    cerrarSesion() {
        console.log("👋 Cerrando sesión");
        localStorage.removeItem('sesion_udenar_3d');
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null
        };
        permisos.cambiarTipoUsuario('invitado');
        return true;
    }

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    getUsuarioActual() {
        return this.usuarioActual;
    }

    mostrarError(mensaje) {
        const errorElement = document.getElementById('mensaje-error');
        if (errorElement) {
            errorElement.textContent = mensaje;
            errorElement.style.display = 'block';
        }
    }

    mostrarErrorRegistro(mensaje) {
        const errorElement = document.getElementById('mensaje-registro');
        if (errorElement) {
            errorElement.textContent = mensaje;
            errorElement.style.display = 'block';
        }
    }
}

export const autenticacion = new SistemaAutenticacion();