// src/core/escena.js
export function crearEscena() {
    console.log("🌍 Creando escena 3D...");
    
    // 1. Escena
    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0x001122);
    
    // 2. Cámara
    const camara = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camara.position.set(0, 15, 25);
    camara.lookAt(0, 0, 0);
    
    // 3. Renderizador
    const renderizador = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: true
    });
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.shadowMap.enabled = true;
    renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderizador.domElement);
    
    // 4. Iluminación
    const luzAmbiental = new THREE.AmbientLight(0xffffff, 0.6);
    escena.add(luzAmbiental);
    
    const luzDireccional = new THREE.DirectionalLight(0xffffff, 0.8);
    luzDireccional.position.set(10, 20, 5);
    luzDireccional.castShadow = true;
    luzDireccional.shadow.camera.left = -50;
    luzDireccional.shadow.camera.right = 50;
    luzDireccional.shadow.camera.top = 50;
    luzDireccional.shadow.camera.bottom = -50;
    escena.add(luzDireccional);
    
    // 5. Suelo
    const geometriaSuelo = new THREE.PlaneGeometry(100, 100);
    const materialSuelo = new THREE.MeshStandardMaterial({ 
        color: 0x2d5016,
        roughness: 0.8,
        metalness: 0.2
    });
    const suelo = new THREE.Mesh(geometriaSuelo, materialSuelo);
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    escena.add(suelo);
    
    // 6. Cuadrícula
    const cuadricula = new THREE.GridHelper(100, 20, 0x444444, 0x222222);
    cuadricula.position.y = 0.01;
    escena.add(cuadricula);
    
    console.log("✅ Escena 3D creada");
    
    return { escena, camara, renderizador };
}

export function configurarRedimension(camara, renderizador) {
    function manejarRedimension() {
        camara.aspect = window.innerWidth / window.innerHeight;
        camara.updateProjectionMatrix();
        renderizador.setSize(window.innerWidth, window.innerHeight);
    }
    
    window.addEventListener('resize', manejarRedimension);
    console.log("🖥️ Manejador de redimensión configurado");
}