// src/auth/Permisos.js
export class Permisos {
    constructor(autenticacion) {
        this.auth = autenticacion;
        this.usuarioActual = {
            tipo: 'invitado',
            nombre: 'Invitado',
            puedeEditarNombres: false,
            puedeCrearPuertas: false,
            puedeCrearVentanas: false
        };
    }

    // Cambiar tipo de usuario (para sincronizar con autenticación)
    cambiarTipoUsuario(nuevoTipo) {
        this.usuarioActual.tipo = nuevoTipo;
        this.usuarioActual.puedeEditarNombres = (nuevoTipo === 'admin');
        this.usuarioActual.puedeCrearPuertas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        this.usuarioActual.puedeCrearVentanas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        console.log(`🔐 Usuario cambiado a: ${nuevoTipo}`);
        
        // Actualizar nombre si hay usuario autenticado
        const usuarioAuth = this.auth.obtenerUsuarioActual();
        if (usuarioAuth && usuarioAuth.nombre) {
            this.usuarioActual.nombre = usuarioAuth.nombre;
        }
    }

    tieneRol(rol) {
        const usuario = this.auth.obtenerUsuarioActual();
        return usuario && usuario.tipo === rol;
    }

    esAdmin() {
        return this.tieneRol('admin');
    }

    esEditor() {
        return this.tieneRol('editor');
    }

    esUsuario() {
        return this.tieneRol('usuario');
    }

    puedeVerSeccion(seccion) {
        const usuario = this.auth.obtenerUsuarioActual();
        
        if (!usuario) return false;

        const permisosPorRol = {
            admin: ['dashboard', 'configuracion', 'reportes', 'perfil', 'edicion'],
            editor: ['dashboard', 'edicion', 'perfil'],
            usuario: ['dashboard', 'perfil'],
            invitado: ['dashboard']
        };

        return permisosPorRol[usuario.tipo]?.includes(seccion) || false;
    }
}