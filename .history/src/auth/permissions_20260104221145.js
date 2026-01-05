// ============================================
// 🔐 SISTEMA DE PERMISOS
// ============================================

export class SistemaPermisos {
    constructor() {
        // Tipos de usuario
        this.tipos = {
            USUARIO: 'usuario',
            EDITOR: 'editor', 
            ADMIN: 'admin',
            INVITADO: 'invitado'
        };
        
        // Usuario actual (inicia como invitado)
        this.usuarioActual = {
            tipo: 'invitado',
            nombre: 'Invitado',
            puedeEditarNombres: false,
            puedeCrearPuertas: false,
            puedeCrearVentanas: false
        };
    }
    
    // Cambiar tipo de usuario
    cambiarTipoUsuario(nuevoTipo) {
        this.usuarioActual.tipo = nuevoTipo;
        this.usuarioActual.puedeEditarNombres = (nuevoTipo === 'admin');
        this.usuarioActual.puedeCrearPuertas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        this.usuarioActual.puedeCrearVentanas = (nuevoTipo === 'admin' || nuevoTipo === 'editor');
        console.log(`🔐 Usuario cambiado a: ${nuevoTipo}`);
        return this.usuarioActual;
    }
    
    // Obtener usuario actual
    getUsuarioActual() {
        return this.usuarioActual;
    }
    
    // Verificar permisos
    puedeEditar() {
        return this.usuarioActual.puedeEditarNombres;
    }
    
    puedeCrearPuertas() {
        return this.usuarioActual.puedeCrearPuertas;
    }
}

// Exportar instancia única (opcional)
export const permisos = new SistemaPermisos();