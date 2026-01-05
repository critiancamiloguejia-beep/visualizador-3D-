// src/auth/index.js
import { Autenticacion } from './Autenticacion.js';
import { Permisos } from './Permisos.js';
import { EventosAuth } from './EventosAuth.js';

// Crear instancias
const autenticacion = new Autenticacion();
const permisos = new Permisos(autenticacion);
const eventosAuth = new EventosAuth(autenticacion, permisos);

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    eventosAuth.inicializar();
});

// Exportar para uso en otros módulos
export { autenticacion, permisos, eventosAuth };

// También exportar utilidades para uso rápido
export const estaAutenticado = () => autenticacion.estaAutenticado();
export const obtenerUsuario = () => autenticacion.obtenerUsuarioActual();
export const esAdmin = () => permisos.esAdmin();
export const esEditor = () => permisos.esEditor();
export const esUsuario = () => permisos.esUsuario();
export const cambiarTipoUsuario = (tipo) => permisos.cambiarTipoUsuario(tipo);