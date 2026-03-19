export const SECTORES = ['Sector 1', 'Sector 2', 'Sector 3', 'Sector 4', 'Sector 5', 'Sector 6'];
export const ESTADOS_OLLA = ['Activa', 'Inactiva', 'Suspendida'];

export const createOllaComun = (data = {}) => ({
    id: data.id || null,
    codigo: data.codigo || '',
    nombre: data.nombre || '',
    sector: data.sector || '',
    direccion: data.direccion || '',
    responsable: data.responsable || '',
    contacto: data.contacto || '',
    personasAtendidas: data.personasAtendidas || null,
    estado: data.estado || '',
    fechaRegistro: data.fechaRegistro || '',
});