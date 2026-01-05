// ============================================
// 📦 IMPORTAR MÓDULOS DE AUTENTICACIÓN
// ============================================

import { autenticacion, permisos, eventosAuth } from './src/auth/index.js';
// ============================================
// 🔐 SISTEMA DE PERMISOS (BASE PARA FUTURO)
// ============================================
const SistemaPermisos = {
    // Tipos de usuario
    tipos: {
        USUARIO: 'usuario',
        EDITOR: 'editor', 
        ADMIN: 'admin'
    },
    
    // Usuario actual (por defecto: admin para desarrollo)
    usuarioActual: {
        tipo: 'invitado', // CAMBIADO: ahora inicia como invitado
        nombre: 'Invitado',
        puedeEditarNombres: false,
        puedeCrearPuertas: false,
        puedeCrearVentanas: false
    },
    
    // Cambiar tipo de usuario
    cambiarTipoUsuario: function(nuevoTipo) {
        this.usuarioActual.tipo = nuevoTipo;
        this.usuarioActual.puedeEditarNombres = (nuevoTipo === 'admin');
        this.usuarioActual.puedeCrearPuertas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        this.usuarioActual.puedeCrearVentanas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        console.log(`🔐 Usuario cambiado a: ${nuevoTipo}`);
    }
};

// Mensaje inicial
console.log("✅ Sistema de permisos cargado. Usuario actual:", SistemaPermisos.usuarioActual.tipo);

// ============================================
// 🔐 SISTEMA DE AUTENTICACIÓN COMPLETO
// ============================================
const SistemaAutenticacion = {
    // Base de datos de usuarios (en producción esto va en backend)
    usuarios: {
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
    },

    // Usuario actual (inicia como invitado)
    usuarioActual: {
        autenticado: false,
        tipo: "invitado",
        nombre: "Invitado",
        email: null,
        token: null
    },

    // ==================== MÉTODOS PRINCIPALES ====================

    // Iniciar sesión
    iniciarSesion: function(email, password) {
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
                SistemaPermisos.cambiarTipoUsuario(this.usuarioActual.tipo);
                SistemaPermisos.usuarioActual.nombre = this.usuarioActual.nombre;
                
                console.log("✅ Login exitoso:", this.usuarioActual);
                this.mostrarPaginaPrincipal();
                return true;
            } else {
                this.mostrarError("Contraseña incorrecta");
                return false;
            }
        } else {
            this.mostrarError("Usuario no encontrado. ¿Quieres crear una cuenta?");
            return false;
        }
    },

    // Crear nueva cuenta
    crearCuenta: function(nombre, email, password, confirmarPassword) {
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
        
        // Mostrar mensaje de éxito
        document.getElementById('mensaje-registro').style.display = 'block';
        document.getElementById('mensaje-registro').style.color = '#2E7D32';
        document.getElementById('mensaje-registro').style.background = '#e8f5e9';
        document.getElementById('mensaje-registro').textContent = '✅ Cuenta creada. Ahora puedes iniciar sesión.';
        
        // Volver al formulario de login después de 2 segundos
        setTimeout(() => {
            this.mostrarFormulario('login');
        }, 2000);
        
        return true;
    },

    // Recuperar contraseña (simulado)
    recuperarContraseña: function(email) {
        if (!this.validarEmail(email)) {
            this.mostrarErrorRecuperacion("Email no válido");
            return false;
        }

        if (!this.usuarios[email]) {
            this.mostrarErrorRecuperacion("Email no registrado");
            return false;
        }

        // Simular envío de email
        console.log(`📧 Enviando enlace de recuperación a: ${email}`);
        
        document.getElementById('mensaje-recuperacion').style.display = 'block';
        document.getElementById('mensaje-recuperacion').textContent = `✅ Enlace de recuperación enviado a ${email}. Revisa tu correo.`;
        
        return true;
    },

    // Entrar como invitado
    entrarComoInvitado: function() {
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };

        SistemaPermisos.cambiarTipoUsuario('usuario');
        
        console.log("👋 Entrando como invitado");
        this.mostrarPaginaPrincipal();
        return true;
    },

       // Cerrar sesión COMPLETO
    cerrarSesion: function() {
        console.log("👋 Cerrando sesión de:", this.usuarioActual.email);
        
        // 1. Detener animación del visor 3D
        if (window.Campus3D && window.Campus3D.renderizador) {
            console.log("⏹️ Deteniendo animación 3D...");
            // Limpiar el canvas
            const canvas = window.Campus3D.renderizador.domElement;
            if (canvas && canvas.parentNode) {
                canvas.parentNode.removeChild(canvas);
            }
        }
        
        // 2. Eliminar panel admin si existe
        const panelAdmin = document.getElementById('panel-admin');
        if (panelAdmin) {
            panelAdmin.remove();
        }
        
        // 3. Eliminar botón desarrollo si existe
        const botonDesarrollo = document.querySelector('button[style*="9C27B0"]');
        if (botonDesarrollo) {
            botonDesarrollo.remove();
        }
        
        // 4. Limpiar localStorage
        localStorage.removeItem('sesion_udenar_3d');
        
        // 5. Resetear sistemas
        this.usuarioActual = {
            autenticado: false,
            tipo: "invitado",
            nombre: "Invitado",
            email: null,
            token: null
        };
        
        SistemaPermisos.cambiarTipoUsuario('invitado');
        
        // 6. Resetear Campus3D
        if (window.Campus3D) {
            window.Campus3D.escena = null;
            window.Campus3D.camara = null;
            window.Campus3D.renderizador = null;
            window.Campus3D.controles = null;
            window.Campus3D.edificiosMesh = [];
            window.Campus3D.puertasMesh = [];
            window.Campus3D.ventanasMesh = [];
        }
        
        // 7. Mostrar login y ocultar visor
        document.getElementById('pagina-login').style.display = 'flex';
        document.getElementById('contenedor-principal').style.display = 'none';
        
        // 8. Limpiar formularios
        document.getElementById('input-email').value = '';
        document.getElementById('input-password').value = '';
        this.mostrarFormulario('login');
        
        console.log("✅ Sesión cerrada completamente");
    },

    // ==================== MÉTODOS AUXILIARES ====================

    validarEmail: function(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    generarToken: function() {
        return 'token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    },

    guardarSesion: function() {
        const sesionData = {
            email: this.usuarioActual.email,
            token: this.usuarioActual.token,
            fecha: new Date().toISOString()
        };
        localStorage.setItem('sesion_udenar_3d', JSON.stringify(sesionData));
    },

    verificarSesionGuardada: function() {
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
    },

    // ==================== INTERFAZ ====================

    mostrarFormulario: function(tipo) {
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
    },

    mostrarPaginaPrincipal: function() {
        document.getElementById('pagina-login').style.display = 'none';
        document.getElementById('contenedor-principal').style.display = 'block';
        
        const estadoElement = document.getElementById('estado');
        if (estadoElement) {
            estadoElement.textContent = "👋 Bienvenido, " + this.usuarioActual.nombre;
        }
        
        console.log("🏠 Mostrando página principal para:", this.usuarioActual.nombre);
        
        // INICIAR EL VISOR 3D DESPUÉS DEL LOGIN
        iniciarVisor3D();
    },

    mostrarError: function(mensaje) {
        const errorElement = document.getElementById('mensaje-error');
        errorElement.textContent = mensaje;
        errorElement.style.display = 'block';
        console.error("❌ Error login:", mensaje);
    },

    mostrarErrorRegistro: function(mensaje) {
        const errorElement = document.getElementById('mensaje-registro');
        errorElement.textContent = mensaje;
        errorElement.style.display = 'block';
        console.error("❌ Error registro:", mensaje);
    },

    mostrarErrorRecuperacion: function(mensaje) {
        const errorElement = document.getElementById('mensaje-recuperacion');
        errorElement.textContent = mensaje;
        errorElement.style.display = 'block';
        errorElement.style.color = '#d32f2f';
        errorElement.style.background = '#ffebee';
        console.error("❌ Error recuperación:", mensaje);
    },

    limpiarMensajes: function() {
        document.getElementById('mensaje-error').style.display = 'none';
        document.getElementById('mensaje-registro').style.display = 'none';
        document.getElementById('mensaje-recuperacion').style.display = 'none';
    },

    inicializar: function() {
        console.log("🔐 Sistema de autenticación inicializando...");
        
        document.getElementById('btn-iniciar-sesion').addEventListener('click', (e) => {
            e.preventDefault();
            const email = document.getElementById('input-email').value;
            const password = document.getElementById('input-password').value;
            this.iniciarSesion(email, password);
        });

        document.getElementById('btn-mostrar-registro').addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarFormulario('registro');
        });

        document.getElementById('btn-crear-cuenta').addEventListener('click', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('input-nombre').value;
            const email = document.getElementById('input-email-registro').value;
            const password = document.getElementById('input-password-registro').value;
            const confirmarPassword = document.getElementById('input-confirmar-password').value;
            this.crearCuenta(nombre, email, password, confirmarPassword);
        });

        document.getElementById('btn-volver-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarFormulario('login');
        });

        document.getElementById('btn-olvide-contrasena').addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarFormulario('recuperacion');
        });

        document.getElementById('btn-enviar-recuperacion').addEventListener('click', (e) => {
            e.preventDefault();
            const email = document.getElementById('input-email-recuperacion').value;
            this.recuperarContraseña(email);
        });

        document.getElementById('btn-volver-login-recuperacion').addEventListener('click', (e) => {
            e.preventDefault();
            this.mostrarFormulario('login');
        });

        document.getElementById('btn-invitado').addEventListener('click', (e) => {
            e.preventDefault();
            this.entrarComoInvitado();
        });

        document.getElementById('input-password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('btn-iniciar-sesion').click();
            }
        });

        if (this.verificarSesionGuardada()) {
            console.log("ℹ️ Hay sesión guardada.");
        }

        console.log("✅ Sistema de autenticación listo");
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        SistemaAutenticacion.inicializar();
    });
} else {
    SistemaAutenticacion.inicializar();
}

// ============================================
// 🏗️ ESTRUCTURA PARA FUTURAS MEJORAS
// ============================================

class ModoEdicion {
    constructor() {
        console.log("🛠️ ModoEdicion: Estructura creada");
        this.activado = false;
    }
    
    activar() {
        if (SistemaPermisos.usuarioActual.tipo === 'admin') {
            this.activado = !this.activado;
            console.log(`🛠️ Modo edición ${this.activado ? 'ACTIVADO' : 'DESACTIVADO'}`);
            alert(`Modo edición ${this.activado ? 'ACTIVADO' : 'DESACTIVADO'}\n\nPróximamente podrás:\n• Mover edificios/puertas\n• Cambiar nombres\n• Rotar objetos`);
        }
    }
}

class GestorNombres {
    constructor() {
        console.log("📝 GestorNombres: Estructura creada");
        this.nombresPersonalizados = new Map();
    }
    
    cambiarNombre(objeto3D, nuevoNombre) {
        if (SistemaPermisos.usuarioActual.puedeEditarNombres) {
            const nombreAnterior = objeto3D.name;
            objeto3D.name = nuevoNombre;
            objeto3D.userData.nombre = nuevoNombre;
            console.log(`📝 Nombre cambiado: "${nombreAnterior}" → "${nuevoNombre}"`);
            return true;
        }
        return false;
    }
}

class GestorEscenas {
    constructor() {
        console.log("💾 GestorEscenas: Estructura creada");
    }
    
    guardar() {
        console.log("💾 Guardando escena... (simulación)");
        const datos = {
            edificios: window.Campus3D.edificiosMesh.length,
            puertas: window.Campus3D.puertasMesh.length,
            fecha: new Date().toLocaleString()
        };
        alert(`💾 Escena guardada (simulación)\n\n📊 Datos:\n• Edificios: ${datos.edificios}\n• Puertas: ${datos.puertas}\n• Fecha: ${datos.fecha}`);
    }
    
    cargar() {
        console.log("⚠️ GestorEscenas.cargar() - Por implementar");
    }
}

// ============================================
// 🏗️ CAMPUS UDENAR 3D - SISTEMA MODULAR
// ============================================

console.log("=".repeat(60));
console.log("🚀 CAMPUS UDENAR 3D - VERSIÓN MODULAR SINGLE FILE");
console.log("=".repeat(60));

class CampusUdenar3D {
    constructor() {
        this.escena = null;
        this.camara = null;
        this.renderizador = null;
        this.controles = null;
        this.edificiosMesh = [];
        this.puertasMesh = [];
        this.ventanasMesh = [];
        this.datosEdificios = [];
        
        this.ALTURA_METROS_POR_PISO = 4;
        
        this.modoEdicion = new ModoEdicion();
        this.gestorNombres = new GestorNombres();
        this.gestorEscenas = new GestorEscenas();
        
        console.log("🏗️ Sistema principal + estructuras futuras inicializadas");
    }
    
    async iniciar() {
        console.log("1. 🎪 Configurando escena 3D...");
        this.configurarEscena();
        
        console.log("2. 📥 Cargando datos de edificios...");
        await this.cargarDatosEdificios();
        
        console.log("3. 🏗️ Creando modelos 3D...");
        this.crearEdificios3D();
        
        console.log("4. 📊 Generando interfaz...");
        this.generarInterfazEdificios();
        
        console.log("5. 🎮 Configurando controles...");
        this.configurarControles();
        
        console.log("6. 🖱️ Activando interactividad...");
        this.configurarInteractividad();
        
        console.log("7. 🎞️ Iniciando animación...");
        this.iniciarAnimacion();
        
        console.log("8. ✅ Finalizando...");
        this.finalizarInicio();
        
        console.log("=".repeat(60));
        console.log("🎉 SISTEMA INICIADO CORRECTAMENTE");
        console.log("=".repeat(60));
    }
    
    configurarEscena() {
        this.escena = new THREE.Scene();
        this.escena.background = new THREE.Color(0x001122);
        
        window.debugEscena = this.escena;
        
        this.camara = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camara.position.set(0, 15, 25);
        this.camara.lookAt(0, 0, 0);
        
        this.renderizador = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true
        });
        this.renderizador.setSize(window.innerWidth, window.innerHeight);
        this.renderizador.shadowMap.enabled = true;
        this.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderizador.domElement);
        
        const luzAmbiental = new THREE.AmbientLight(0xffffff, 0.6);
        this.escena.add(luzAmbiental);
        
        const luzDireccional = new THREE.DirectionalLight(0xffffff, 0.8);
        luzDireccional.position.set(10, 20, 5);
        luzDireccional.castShadow = true;
        this.escena.add(luzDireccional);
        
        const geometriaSuelo = new THREE.PlaneGeometry(100, 100);
        const materialSuelo = new THREE.MeshStandardMaterial({ 
            color: 0x2d5016,
            roughness: 0.8,
            metalness: 0.2
        });
        const suelo = new THREE.Mesh(geometriaSuelo, materialSuelo);
        suelo.rotation.x = -Math.PI / 2;
        suelo.receiveShadow = true;
        this.escena.add(suelo);
        
        const cuadricula = new THREE.GridHelper(100, 20, 0x444444, 0x222222);
        cuadricula.position.y = 0.01;
        this.escena.add(cuadricula);
        
        window.addEventListener('resize', () => {
            this.camara.aspect = window.innerWidth / window.innerHeight;
            this.camara.updateProjectionMatrix();
            this.renderizador.setSize(window.innerWidth, window.innerHeight);
        });
        
        console.log("✅ Escena 3D configurada");
    }
    
    async cargarDatosEdificios() {
        const datosLocales = [
            {
                id: "edificio_verde",
                nombre: "Bloque Administrativo",
                descripcion: "Rectoría y administración central",
                color: 0x00aa55,
                pisos: 5,
                posicion: { x: -15, y: 0, z: 0 },
                dimensiones: { ancho: 12, profundidad: 8 },
                puertas: [
                    {
                        id: "puerta_principal_admin",
                        nombre: "Entrada Principal",
                        tipo: "principal",
                        color: "#8B4513",
                        posicion: { x: 0, y: 1.6, z: 6 },
                        dimensiones: { ancho: 2, alto: 3.2, profundo: 0.2 }
                    }
                ],
                ventanas: []
            },
            {
                id: "edificio_blanco", 
                nombre: "Facultad de Ingeniería",
                descripcion: "Ingenierías y laboratorios tecnológicos",
                color: 0xffffff,
                pisos: 4,
                posicion: { x: 15, y: 0, z: -10 },
                dimensiones: { ancho: 15, profundidad: 10 },
                puertas: [
                    {
                        id: "puerta_ingenieria",
                        nombre: "Acceso Ingeniería",
                        tipo: "academica",
                        color: "#8B4513",
                        posicion: { x: 0, y: 1.6, z: 7 },
                        dimensiones: { ancho: 2, alto: 3.2, profundo: 0.2 }
                    }
                ],
                ventanas: []
            },
            {
                id: "biblioteca",
                nombre: "Biblioteca Central",
                descripcion: "Biblioteca y salas de estudio 24/7",
                color: 0x8b4513,
                pisos: 3,
                posicion: { x: 0, y: 0, z: 15 },
                dimensiones: { ancho: 20, profundidad: 12 },
                puertas: [
                    {
                        id: "puerta_biblioteca",
                        nombre: "Entrada Biblioteca",
                        tipo: "publica",
                        color: "#8B4513",
                        posicion: { x: 0, y: 1.6, z: 8 },
                        dimensiones: { ancho: 2, alto: 3.2, profundo: 0.2 }
                    }
                ],
                ventanas: []
            },
            {
                id: "auditorio",
                nombre: "Auditorio Principal",
                descripcion: "Eventos, conferencias y ceremonias",
                color: 0x1e90ff,
                pisos: 2,
                posicion: { x: -25, y: 0, z: -15 },
                dimensiones: { ancho: 18, profundidad: 10 },
                puertas: [
                    {
                        id: "puerta_auditorio",
                        nombre: "Entrada Auditorio",
                        tipo: "eventos",
                        color: "#8B4513",
                        posicion: { x: 0, y: 1.6, z: 6 },
                        dimensiones: { ancho: 2, alto: 3.2, profundo: 0.2 }
                    }
                ],
                ventanas: []
            }
        ];
        
        try {
            const respuesta = await fetch('./data/edificios.json');
            if (!respuesta.ok) throw new Error('JSON no disponible');
            
            const jsonData = await respuesta.json();
            this.datosEdificios = jsonData.edificios || datosLocales;
            
            this.datosEdificios.forEach(edificio => {
                if (typeof edificio.color === 'string' && edificio.color.startsWith('#')) {
                    edificio.color = parseInt(edificio.color.replace('#', '0x'));
                }
            });
            
            console.log(`✅ Datos cargados desde JSON: ${this.datosEdificios.length} edificios`);
            document.getElementById('texto-estado').textContent = `JSON: ${this.datosEdificios.length} edificios`;
                
        } catch (error) {
            this.datosEdificios = datosLocales;
            console.log(`ℹ️ Usando datos locales: ${this.datosEdificios.length} edificios`);
            document.getElementById('texto-estado').textContent = `Local: ${this.datosEdificios.length} edificios`;
        }
    }
    
    crearEdificios3D() {
        this.edificiosMesh = [];
        this.puertasMesh = [];
        this.ventanasMesh = [];
        
        this.datosEdificios.forEach(datos => {
            const alturaTotal = datos.pisos * this.ALTURA_METROS_POR_PISO;
            const profundidadReal = datos.dimensiones.ancho * 0.7;
            
            const geometria = new THREE.BoxGeometry(
                datos.dimensiones.ancho,
                alturaTotal,
                profundidadReal
            );
            
            const material = new THREE.MeshStandardMaterial({ 
                color: datos.color,
                roughness: 0.8,
                metalness: 0.2,
                emissive: datos.color,
                emissiveIntensity: 0.05
            });
            
            const edificio = new THREE.Mesh(geometria, material);
            edificio.position.set(
                datos.posicion.x,
                alturaTotal / 2,
                datos.posicion.z
            );
            
            edificio.castShadow = true;
            edificio.receiveShadow = true;
            
            edificio.name = datos.nombre.replace(/\s+/g, '_');
            
            edificio.userData = {
                tipo: 'edificio',
                id: datos.id,
                nombre: datos.nombre,
                descripcion: datos.descripcion,
                pisos: datos.pisos,
                color: datos.color,
                altura: alturaTotal
            };
            
            this.escena.add(edificio);
            this.edificiosMesh.push(edificio);
            
            if (SistemaPermisos.usuarioActual.puedeCrearPuertas) {
                if (datos.puertas && datos.puertas.length > 0) {
                    this.crearPuertas(datos, edificio);
                } else {
                    this.crearPuertaPorDefecto(datos, edificio);
                }
            } else {
                console.log(`ℹ️ Sin permisos para crear puertas en: ${datos.nombre}`);
            }
            
            if (SistemaPermisos.usuarioActual.puedeCrearVentanas && datos.ventanas && datos.ventanas.length > 0) {
                this.crearVentanas(datos, edificio);
            }
            
            console.log(`✅ ${datos.nombre}: ${alturaTotal.toFixed(1)}m de alto`);
        });
        
        console.log(`🏗️ ${this.edificiosMesh.length} modelos 3D creados`);
        console.log(`🚪 ${this.puertasMesh.length} puertas creadas`);
        if (this.ventanasMesh.length > 0) {
            console.log(`🪟 ${this.ventanasMesh.length} ventanas creadas`);
        }
    }
    
    crearPuertas(datosEdificio, edificioMesh) {
        datosEdificio.puertas.forEach((puertaData, index) => {
            const posX = datosEdificio.posicion.x + puertaData.posicion.x;
            const posY = puertaData.posicion.y;
            const posZ = datosEdificio.posicion.z + puertaData.posicion.z;
            
            const color = typeof puertaData.color === 'string' 
                ? parseInt(puertaData.color.replace('#', '0x'))
                : 0x8B4513;
            
            const geometria = new THREE.BoxGeometry(
                puertaData.dimensiones.ancho,
                puertaData.dimensiones.alto,
                puertaData.dimensiones.profundo
            );
            
            const material = new THREE.MeshStandardMaterial({ 
                color: color,
                roughness: 0.6,
                metalness: 0.3
            });
            
            const puerta = new THREE.Mesh(geometria, material);
            puerta.position.set(posX, posY, posZ);
            
            puerta.name = "Puerta_" + datosEdificio.nombre.replace(/\s+/g, '_') + "_" + (index + 1);
            
            puerta.userData = {
                tipo: 'puerta',
                id: puertaData.id,
                nombre: puertaData.nombre,
                edificio: datosEdificio.nombre,
                tipoPuerta: puertaData.tipo,
                interactuable: true,
                color: color,
                edificioId: datosEdificio.id
            };
            
            puerta.castShadow = true;
            this.escena.add(puerta);
            this.puertasMesh.push(puerta);
            
            console.log(`  ✅ Puerta: ${puertaData.nombre} (${puertaData.tipo})`);
        });
    }
    
    crearPuertaPorDefecto(datosEdificio, edificioMesh) {
        const posX = datosEdificio.posicion.x;
        const posY = 1.6;
        const posZ = datosEdificio.posicion.z + (datosEdificio.dimensiones.ancho * 0.7 / 2) + 0.5;
        
        const geometria = new THREE.BoxGeometry(1.8, 3.2, 0.15);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x8B4513,
            roughness: 0.6,
            metalness: 0.3
        });
        
        const puerta = new THREE.Mesh(geometria, material);
        puerta.position.set(posX, posY, posZ);
        
        puerta.name = "Puerta_Default_" + datosEdificio.nombre.replace(/\s+/g, '_');
        
        puerta.userData = {
            tipo: 'puerta',
            id: "puerta_default_" + datosEdificio.id,
            nombre: "Entrada " + datosEdificio.nombre,
            edificio: datosEdificio.nombre,
            tipoPuerta: "principal",
            interactuable: true,
            color: 0x8B4513,
            edificioId: datosEdificio.id,
            esDefault: true
        };
        
        puerta.castShadow = true;
        this.escena.add(puerta);
        this.puertasMesh.push(puerta);
        
        console.log(`  ✅ Puerta por defecto creada para: ${datosEdificio.nombre}`);
    }
    
    crearVentanas(datosEdificio, edificioMesh) {
        datosEdificio.ventanas.forEach((ventanaData) => {
            const posX = datosEdificio.posicion.x + ventanaData.posicion.x;
            const posY = ventanaData.posicion.y;
            const posZ = datosEdificio.posicion.z + ventanaData.posicion.z;
            
            const color = typeof ventanaData.color === 'string'
                ? parseInt(ventanaData.color.replace('#', '0x'))
                : 0x87CEEB;
            
            const geometria = new THREE.BoxGeometry(
                ventanaData.dimensiones.ancho,
                ventanaData.dimensiones.alto,
                ventanaData.dimensiones.profundo
            );
            
            const material = new THREE.MeshStandardMaterial({ 
                color: color,
                transparent: true,
                opacity: 0.7,
                roughness: 0.2,
                metalness: 0.8
            });
            
            const ventana = new THREE.Mesh(geometria, material);
            ventana.position.set(posX, posY, posZ);
            
            ventana.name = "Ventana_" + datosEdificio.nombre.replace(/\s+/g, '_') + "_" + (ventanaData.piso || 'P0');
            
            ventana.userData = {
                tipo: 'ventana',
                piso: ventanaData.piso,
                edificio: datosEdificio.nombre,
                edificioId: datosEdificio.id
            };
            
            this.escena.add(ventana);
            this.ventanasMesh.push(ventana);
        });
    }
    
    generarInterfazEdificios() {
        const listaHTML = [];
        
        this.datosEdificios.forEach(datos => {
            const colorHex = datos.color.toString(16).padStart(6, '0');
            const profundidadReal = (datos.dimensiones.ancho * 0.7).toFixed(1);
            const alturaTotal = (datos.pisos * this.ALTURA_METROS_POR_PISO).toFixed(1);
            
            const numPuertas = datos.puertas ? datos.puertas.length : 1;
            
            listaHTML.push(`
                <div class="tarjeta-edificio" id="tarjeta-${datos.id}" 
                     style="border-left-color: #${colorHex}">
                    <div class="encabezado-edificio" onclick="Campus3DUI.toggleEdificio('${datos.id}')">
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
                        <div class="info-linea">
                            <span class="info-etiqueta">🚪 Puertas:</span>
                            <span>${numPuertas} puerta${numPuertas !== 1 ? 's' : ''}</span>
                        </div>
                    </div>
                </div>
            `);
        });
        
        document.getElementById('lista-edificios').innerHTML = listaHTML.join('');
        console.log(`📋 ${listaHTML.length} tarjetas de edificios creadas`);
    }
    
    configurarControles() {
        this.controles = new THREE.OrbitControls(this.camara, this.renderizador.domElement);
        
        this.controles.enableDamping = true;
        this.controles.dampingFactor = 0.05;
        this.controles.screenSpacePanning = false;
        this.controles.minDistance = 5;
        this.controles.maxDistance = 100;
        this.controles.maxPolarAngle = Math.PI / 2;
        
        console.log("✅ Controles OrbitControls configurados");
    }
    
    configurarInteractividad() {
        const rayo = new THREE.Raycaster();
        const raton = new THREE.Vector2();
        
        const manejarClick = (evento) => {
            raton.x = (evento.clientX / window.innerWidth) * 2 - 1;
            raton.y = -(evento.clientY / window.innerHeight) * 2 + 1;
            
            rayo.setFromCamera(raton, this.camara);
            
            const todosObjetos = [...this.edificiosMesh, ...this.puertasMesh, ...this.ventanasMesh];
            const intersecciones = rayo.intersectObjects(todosObjetos);
            
            if (intersecciones.length > 0) {
                const objetoClickeado = intersecciones[0].object;
                const datos = objetoClickeado.userData;
                
                if (datos.tipo === 'edificio') {
                    objetoClickeado.material.emissive.setHex(0x333333);
                    setTimeout(() => {
                        objetoClickeado.material.emissive.setHex(datos.color);
                    }, 300);
                    
                    alert("🏢 " + datos.nombre + "\n\n📚 " + datos.descripcion + "\n\n🏗️ Pisos: " + datos.pisos);
                    
                } else if (datos.tipo === 'puerta') {
                    const colorOriginal = datos.color || 0x8B4513;
                    objetoClickeado.material.color.setHex(0xFFFF00);
                    
                    setTimeout(() => {
                        objetoClickeado.material.color.setHex(colorOriginal);
                    }, 500);
                    
                    const mensajePuerta = datos.esDefault 
                        ? "🚪 " + datos.nombre + "\n\n🏢 Edificio: " + datos.edificio + "\n\n📍 Puerta automática creada por el sistema"
                        : "🚪 " + datos.nombre + "\n\n🏢 Edificio: " + datos.edificio + "\n\n🔒 Tipo: " + datos.tipoPuerta + "\n\n📍 Click para 'entrar'";
                    
                    alert(mensajePuerta);
                    console.log("🎯 Puerta seleccionada: " + datos.nombre + " (" + datos.edificio + ")");
                }
            }
        };
        
        this.renderizador.domElement.addEventListener('click', manejarClick);
        console.log("✅ Interactividad configurada (edificios + puertas + ventanas)");
    }
    
    iniciarAnimacion() {
        const animar = () => {
            requestAnimationFrame(animar);
            if (this.controles) this.controles.update();
            this.renderizador.render(this.escena, this.camara);
        };
        
        animar();
        console.log("✅ Bucle de animación iniciado");
    }
    
    finalizarInicio() {
        setTimeout(() => {
            if (this.datosEdificios.length > 0) {
                Campus3DUI.toggleEdificio(this.datosEdificios[0].id);
                console.log("📂 Primer edificio desplegado automáticamente");
            }
        }, 1000);
        
        setTimeout(() => {
            console.log("📊 RESUMEN FINAL:");
            console.log("   🏢 Edificios: " + this.edificiosMesh.length);
            console.log("   🚪 Puertas: " + this.puertasMesh.length);
            console.log("   🪟 Ventanas: " + this.ventanasMesh.length);
            console.log("   🔐 Usuario: " + SistemaPermisos.usuarioActual.tipo);
            
            this.puertasMesh.forEach(function(puerta, i) {
                console.log("     " + (i+1) + ". " + puerta.name + " (" + puerta.userData.nombre + ")");
            });
        }, 2000);
        
        setTimeout(() => {
            document.getElementById('estado').textContent = "✅ SISTEMA MODULAR CON PUERTAS";
            console.log("🏁 Sistema completamente inicializado");
        }, 1500);
        
        setTimeout(() => {
            this.mostrarPanelAdmin();
        }, 2500);
    }
    
    mostrarPanelAdmin() {
        // 1. ELIMINAR TODOS LOS PANELES ANTERIORES
        const panelesAnteriores = document.querySelectorAll('#panel-admin');
        panelesAnteriores.forEach(panel => {
            panel.remove();
        });
        
        // 2. Verificar permisos (solo admin y editor ven el panel)
        if (SistemaPermisos.usuarioActual.tipo === 'admin' || SistemaPermisos.usuarioActual.tipo === 'editor') {
            console.log("👑 Mostrando panel de administración para:", SistemaAutenticacion.usuarioActual.nombre);
            
            // 3. Crear panel nuevo
            const panel = document.createElement('div');
            panel.id = 'panel-admin';
            panel.style.cssText = 'position: fixed; top: 70px; right: 10px; background: rgba(255, 255, 255, 0.95); padding: 15px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); z-index: 1000; border: 2px solid #4CAF50; min-width: 200px; font-family: Arial, sans-serif;';
            
            panel.innerHTML = '<h3 style="margin: 0 0 15px 0; color: #2E7D32;">🔧 Panel Administrador</h3><button onclick="window.Campus3D.modoEdicion.activar()" style="margin: 5px; padding: 8px 15px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">🛠️ Modo Edición</button><button onclick="window.Campus3D.gestorEscenas.guardar()" style="margin: 5px; padding: 8px 15px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">💾 Guardar Escena</button><div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid #ddd; font-size: 12px; color: #666;">👑 Usuario: <strong>' + SistemaAutenticacion.usuarioActual.tipo + '</strong><br>📊 Edificios: <span id="contador-edificios">0</span><br>🚪 Puertas: <span id="contador-puertas">0</span></div>';
            
            document.body.appendChild(panel);
            
            // 4. Añadir botón de cerrar sesión
            const botonCerrarSesion = document.createElement('button');
            botonCerrarSesion.textContent = '👋 Cerrar Sesión';
            botonCerrarSesion.style.cssText = 'margin: 5px; padding: 8px 15px; background: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer; width: 100%;';
            botonCerrarSesion.onclick = () => {
                if (confirm('¿Seguro que quieres cerrar sesión?')) {
                    SistemaAutenticacion.cerrarSesion();
                }
            };
            panel.appendChild(botonCerrarSesion);
            
            // 5. Añadir información del usuario
            const infoUsuario = document.createElement('div');
            infoUsuario.className = 'info-usuario';
            infoUsuario.style.cssText = 'margin-top: 10px; padding: 8px; background: #f0f0f0; border-radius: 4px; font-size: 12px;';
            infoUsuario.innerHTML = 
                '<strong>👤 Usuario:</strong> ' + SistemaAutenticacion.usuarioActual.nombre + '<br>' +
                '<strong>📧 Email:</strong> ' + (SistemaAutenticacion.usuarioActual.email || 'Invitado') + '<br>' +
                '<strong>🔐 Tipo:</strong> ' + SistemaAutenticacion.usuarioActual.tipo + '<br>' +
                '<strong>🕐 Hora acceso:</strong> ' + new Date().toLocaleTimeString();
            panel.appendChild(infoUsuario);
            
            // 6. Actualizar contadores
            setTimeout(() => {
                if (document.getElementById('contador-edificios')) {
                    document.getElementById('contador-edificios').textContent = this.edificiosMesh.length;
                }
                if (document.getElementById('contador-puertas')) {
                    document.getElementById('contador-puertas').textContent = this.puertasMesh.length;
                }
            }, 1000);
        }
    }
}

// ============================================
// 🖼️ MÓDULO UI SEPARADO
// ============================================
const Campus3DUI = {
    toggleEdificio: function(id) {
        const detalles = document.getElementById('detalles-' + id);
        const tarjeta = document.getElementById('tarjeta-' + id);
        const boton = tarjeta.querySelector('.boton-desplegar');
        
        const estaMostrando = detalles.classList.contains('mostrar');
        
        detalles.classList.toggle('mostrar');
        tarjeta.classList.toggle('abierto');
        boton.textContent = estaMostrando ? '▼' : '▲';
        
        console.log("📂 " + (estaMostrando ? 'Ocultado' : 'Desplegado') + ": " + id);
    }
};

// ============================================
// 🚀 INICIAR APLICACIÓN
// ============================================
window.Campus3D = new CampusUdenar3D();

function iniciarVisor3D() {
    console.log("🎮 Iniciando visor 3D...");
    Campus3D.iniciar();
}

// ============================================
// 🎯 CONFIGURACIÓN INICIAL
// ============================================
console.log("=".repeat(60));
console.log("🏛️  CAMPUS UDENAR 3D - SISTEMA DE AUTENTICACIÓN ACTIVO");
console.log("=".repeat(60));

SistemaPermisos.cambiarTipoUsuario('invitado');

window.addEventListener('DOMContentLoaded', function() {
    const sesionGuardada = localStorage.getItem('sesion_udenar_3d');
    if (sesionGuardada) {
        try {
            const sesion = JSON.parse(sesionGuardada);
            console.log("🔄 Sesión guardada encontrada para:", sesion.email);
        } catch (e) {
            console.warn("❌ Error al leer sesión guardada:", e);
        }
    }
    
    console.log("✅ Sistema listo. Esperando autenticación...");
});

const botonDesarrollo = document.createElement('button');
botonDesarrollo.textContent = '🛠️ Modo Desarrollo (Admin)';
botonDesarrollo.style.cssText = 'position: fixed; bottom: 10px; left: 10px; padding: 8px 12px; background: #9C27B0; color: white; border: none; border-radius: 4px; cursor: pointer; z-index: 9999; font-size: 12px;';
botonDesarrollo.onclick = function() {
    if (confirm('¿Activar modo desarrollo como Administrador?\n\n(Esto omitirá el login para pruebas)')) {
        SistemaPermisos.cambiarTipoUsuario('admin');
        SistemaAutenticacion.usuarioActual = {
            autenticado: true,
            tipo: "admin",
            nombre: "Administrador Desarrollo",
            email: "dev@udenar.edu.co"
        };
        SistemaAutenticacion.mostrarPaginaPrincipal();
    }
};

if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    document.body.appendChild(botonDesarrollo);
}