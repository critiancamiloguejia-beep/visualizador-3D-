// ============================================
// 🔐 SISTEMA DE PERMISOS
// ============================================

class SistemaPermisos {
    constructor() {
        this.tipos = {
            USUARIO: 'usuario',
            EDITOR: 'editor', 
            ADMIN: 'admin',
            INVITADO: 'invitado'
        };
        
        this.usuarioActual = {
            tipo: 'invitado',
            nombre: 'Invitado',
            puedeEditarNombres: false,
            puedeCrearPuertas: false,
            puedeCrearVentanas: false
        };
    }
    
    cambiarTipoUsuario(nuevoTipo) {
        this.usuarioActual.tipo = nuevoTipo;
        this.usuarioActual.puedeEditarNombres = (nuevoTipo === 'admin');
        this.usuarioActual.puedeCrearPuertas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        this.usuarioActual.puedeCrearVentanas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        console.log(`🔐 Usuario cambiado a: ${nuevoTipo}`);
        return this.usuarioActual;
    }
    
    getUsuarioActual() {
        return this.usuarioActual;
    }
    
    puedeEditar() {
        return this.usuarioActual.puedeEditarNombres;
    }
    
    puedeCrearPuertas() {
        return this.usuarioActual.puedeCrearPuertas;
    }
}

export const permisos = new SistemaPermisos();