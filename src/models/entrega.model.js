export const ESTADOS_ENTREGA = ['Programada', 'Despachada', 'En ruta', 'Entregada', 'Con incidencia'];

export const createItemEntregado = (data = {}) => ({
    productoId: data.productoId || null,
    loteId: data.loteId || null,
    cantidad: data.cantidad || 0,
});

export const createEntrega = (data = {}) => ({
    id: data.id || null,
    codigo: data.codigo || '',
    solicitudId: data.solicitudId || null,
    fechaProgramada: data.fechaProgramada || '',
    fechaDespacho: data.fechaDespacho || '',
    fechaEntrega: data.fechaEntrega || '',
    estadoEntrega: data.estadoEntrega || 'Programada',
    responsableAlmacen: data.responsableAlmacen || '',
    responsableRecepcion: data.responsableRecepcion || '',
    comentario: data.comentario || '',
    itemsEntregados: data.itemsEntregados ? data.itemsEntregados.map(createItemEntregado) : [],
});