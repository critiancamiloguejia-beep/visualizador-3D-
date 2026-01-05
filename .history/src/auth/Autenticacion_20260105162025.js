// src/auth/Autenticacion.js
export class Autenticacion {
    constructor() {
        this.usuarios = JSON.parse(localStorage.getItem('usuarios')) || this.crearUsuariosIniciales();
        this.usuarioActual = JSON.parse(localStorage.getItem('usuarioActual')) || {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };
    }
    
    crearUsuariosIniciales() {
        const usuariosIniciales = {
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
        localStorage.setItem('usuarios', JSON.stringify(usuariosIniciales));
        return usuariosIniciales;
    }

    // Iniciar sesión
    iniciarSesion(email, password) {
        console.log("🔐 Intentando login:", email);
        
        // Validaciones básicas
        if (!email || !password) {
            return { exito: false, mensaje: "Por favor completa todos los campos" };
        }

        if (!this.validarEmail(email)) {
            return { exito: false, mensaje: "Email no válido. Use formato: usuario@udenar.edu.co" };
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
                
                console.log("✅ Login exitoso:", this.usuarioActual);
                return { exito: true, mensaje: "Login exitoso", usuario: this.usuarioActual };
            } else {
                return { exito: false, mensaje: "Contraseña incorrecta" };
            }
        } else {
            return { exito: false, mensaje: "Usuario no encontrado. ¿Quieres crear una cuenta?" };
        }
    }

    // Crear nueva cuenta
    crearCuenta(nombre, email, password, confirmarPassword) {
        console.log("📝 Creando cuenta:", email);
        
        // Validaciones
        if (!nombre || !email || !password || !confirmarPassword) {
            return { exito: false, mensaje: "Todos los campos son obligatorios" };
        }

        if (!this.validarEmail(email)) {
            return { exito: false, mensaje: "Email no válido. Use: usuario@udenar.edu.co" };
        }

        if (password.length < 6) {
            return { exito: false, mensaje: "La contraseña debe tener al menos 6 caracteres" };
        }

        if (password !== confirmarPassword) {
            return { exito: false, mensaje: "Las contraseñas no coinciden" };
        }

        // Verificar si el usuario ya existe
        if (this.usuarios[email]) {
            return { exito: false, mensaje: "Este email ya está registrado" };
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

        // Guardar en localStorage
        localStorage.setItem('usuarios', JSON.stringify(this.usuarios));
        
        return { 
            exito: true, 
            mensaje: "✅ Cuenta creada. Ahora puedes iniciar sesión.",
            usuario: this.usuarios[email]
        };
    }

    // Recuperar contraseña (simulado)
    recuperarContraseña(email) {
        if (!this.validarEmail(email)) {
            return { exito: false, mensaje: "Email no válido" };
        }

        if (!this.usuarios[email]) {
            return { exito: false, mensaje: "Email no registrado" };
        }

        // Simular envío de email
        console.log(`📧 Enviando enlace de recuperación a: ${email}`);
        
        return { 
            exito: true, 
            mensaje: `✅ Enlace de recuperación enviado a ${email}. Revisa tu correo.`
        };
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
        
        console.log("👋 Entrando como invitado");
        return { 
            exito: true, 
            mensaje: "Modo invitado activado",
            usuario: this.usuarioActual
        };
    }

    // Cerrar sesión COMPLETO
    cerrarSesion() {
        console.log("👋 Cerrando sesión de:", this.usuarioActual.email);
        
        // Limpiar localStorage
        localStorage.removeItem('sesion_udenar_3d');
        
        // Resetear usuario
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };
        
        return { 
            exito: true, 
            mensaje: "✅ Sesión cerrada completamente"
        };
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

    obtenerUsuarioActual() {
        return this.usuarioActual;
    }

    estaAutenticado() {
        return this.usuarioActual.autenticado;
    }
}