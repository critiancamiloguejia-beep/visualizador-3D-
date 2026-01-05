// src/edificios/creador.js
const ALTURA_METROS_POR_PISO = 4;

export function crearEdificio3D(datos, escena) {
    const alturaTotal = datos.pisos * ALTURA_METROS_POR_PISO;
    const profundidadReal = datos.dimensiones.ancho * 0.7;
    
    // Geometría
    const geometria = new THREE.BoxGeometry(
        datos.dimensiones.ancho,
        alturaTotal,
        profundidadReal
    );
    
    // Material
    const material = new THREE.MeshStandardMaterial({ 
        color: datos.color,
        roughness: 0.8,
        metalness: 0.2,
        emissive: datos.color,
        emissiveIntensity: 0.05
    });
    
    const edificio = new THREE.Mesh(geometria, material);
    
    // Posición
    edificio.position.set(
        datos.posicion.x,
        alturaTotal / 2,
        datos.posicion.z
    );
    
    // Sombras
    edificio.castShadow = true;
    edificio.receiveShadow = true;
    
    // Datos para interactividad
    edificio.userData = {
        tipo: 'edificio',
        id: datos.id,
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        pisos: datos.pisos,
        color: datos.color,
        altura: alturaTotal
    };
    
    escena.add(edificio);
    console.log(`✅ ${datos.nombre}: ${alturaTotal.toFixed(1)}m de alto`);
    
    return edificio;
}