// src/utils/cargador.js
const DATOS_LOCALES = [
    {
        id: "edificio_verde",
        nombre: "Bloque Administrativo",
        descripcion: "Rectoría y administración central",
        color: 0x00aa55,
        pisos: 5,
        posicion: { x: -15, y: 0, z: 0 },
        dimensiones: { ancho: 12, profundidad: 8 }
    },
    {
        id: "edificio_blanco", 
        nombre: "Facultad de Ingeniería",
        descripcion: "Ingenierías y laboratorios tecnológicos",
        color: 0xffffff,
        pisos: 4,
        posicion: { x: 15, y: 0, z: -10 },
        dimensiones: { ancho: 15, profundidad: 10 }
    }
];

export async function cargarDatosEdificios() {
    try {
        console.log("📥 Intentando cargar datos desde JSON...");
        const respuesta = await fetch('./data/edificios.json');
        
        if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
        }
        
        const jsonData = await respuesta.json();
        let datosEdificios = jsonData.edificios || [];
        
        // Convertir colores HEX a número
        datosEdificios.forEach(edificio => {
            if (typeof edificio.color === 'string' && edificio.color.startsWith('#')) {
                edificio.color = parseInt(edificio.color.replace('#', '0x'));
            }
        });
        
        console.log(`✅ JSON cargado: ${datosEdificios.length} edificios`);
        document.getElementById('texto-estado').textContent = 
            `JSON: ${datosEdificios.length} edificios`;
        
        return datosEdificios;
    } catch (error) {
        console.log(`ℹ️ Usando datos locales: ${DATOS_LOCALES.length} edificios`);
        document.getElementById('texto-estado').textContent = 
            `Local: ${DATOS_LOCALES.length} edificios`;
        
        return DATOS_LOCALES;
    }
}