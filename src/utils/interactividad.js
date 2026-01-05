// src/utils/interactividad.js
export function configurarInteractividad(edificiosMesh, camara, renderizador) {
    console.log("🖱️ Configurando interactividad...");
    
    const rayo = new THREE.Raycaster();
    const raton = new THREE.Vector2();
    
    function manejarClick(evento) {
        raton.x = (evento.clientX / window.innerWidth) * 2 - 1;
        raton.y = -(evento.clientY / window.innerHeight) * 2 + 1;
        
        rayo.setFromCamera(raton, camara);
        const intersecciones = rayo.intersectObjects(edificiosMesh);
        
        if (intersecciones.length > 0) {
            const edificioClickeado = intersecciones[0].object;
            const datos = edificioClickeado.userData;
            
            // Efecto visual
            edificioClickeado.material.emissive.setHex(0x333333);
            setTimeout(() => {
                edificioClickeado.material.emissive.setHex(datos.color);
            }, 300);
            
            // Información
            alert(`🏢 ${datos.nombre}\n\n📚 ${datos.descripcion}\n\n🏗️ Pisos: ${datos.pisos}\n🎨 Color: #${datos.color.toString(16).padStart(6, '0')}`);
            
            console.log(`🎯 Edificio seleccionado: ${datos.nombre}`);
        }
    }
    
    renderizador.domElement.addEventListener('click', manejarClick);
    console.log("✅ Interactividad configurada");
}