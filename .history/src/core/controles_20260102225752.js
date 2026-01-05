// src/core/controles.js
export function crearControles(camara, renderizador) {
    console.log("🎮 Configurando controles de cámara...");
    
    const controles = new THREE.OrbitControls(camara, renderizador.domElement);
    
    // Configuración profesional
    controles.enableDamping = true;
    controles.dampingFactor = 0.05;
    controles.screenSpacePanning = false;
    controles.minDistance = 5;
    controles.maxDistance = 100;
    controles.maxPolarAngle = Math.PI / 2;
    
    console.log("✅ Controles OrbitControls configurados");
    return controles;
}