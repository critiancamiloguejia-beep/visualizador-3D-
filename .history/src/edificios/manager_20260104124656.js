// src/edificios/manager.js
import { crearEdificio3D } from './creador.js';
import { crearInterfazEdificios } from './ui.js';

export function gestionarEdificios(datosEdificios, escena) {
    console.log("🏗️ Gestionando edificios...");
    
    const edificiosMesh = [];
    
    // 1. Crear modelos 3D
    datosEdificios.forEach(datos => {
        const edificio = crearEdificio3D(datos, escena);
        edificiosMesh.push(edificio);
    });
    
    // 2. Crear interfaz HTML
    crearInterfazEdificios(datosEdificios);
    
    console.log(`✅ ${edificiosMesh.length} edificios gestionados`);
    return edificiosMesh;
}