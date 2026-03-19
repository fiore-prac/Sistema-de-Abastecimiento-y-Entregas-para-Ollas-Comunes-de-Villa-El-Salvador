export const ESTADOS_LOTE = ['Disponible', 'Agotado', 'Vencido'];

export const createLoteIngreso = (data = {}) => ({
    id: data.id || null,
    codigoLote: data.codigoLote || '',
    productoId: data.productoId || null,
    fechaIngreso: data.fechaIngreso || '',
    fechaVencimiento: data.fechaVencimiento || '',
    cantidadIngresada: data.cantidadIngresada || null,
    cantidadDisponible: data.cantidadDisponible || null,
    proveedor: data.proveedor || '',
    costoUnitario: data.costoUnitario || null,
    estado: data.estado || 'Disponible',
});