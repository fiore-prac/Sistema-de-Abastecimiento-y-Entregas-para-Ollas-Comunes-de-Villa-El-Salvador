export const PRIORIDADES = ['Normal', 'Alta', 'Urgente'];
export const ESTADOS_SOLICITUD = ['Borrador', 'Enviada', 'Observada', 'Aprobada', 'Despachada', 'Entregada', 'Parcial', 'Cancelada'];

export const createDetalle = (data = {}) => ({
    productoId: data.productoId || null,
    cantidadSolicitada: data.cantidadSolicitada || 1,
    cantidadAprobada: data.cantidadAprobada || 0,
    comentarioItem: data.comentarioItem || '',
});

export const createSolicitud = (data = {}) => ({
    id: data.id || null,
    codigo: data.codigo || '',
    ollaId: data.ollaId || null,
    fechaSolicitud: data.fechaSolicitud || '',
    periodo: data.periodo || '',
    prioridad: data.prioridad || '',
    estado: data.estado || 'Borrador',
    fechaLimiteRevision: data.fechaLimiteRevision || '',
    comentarioSolicitud: data.comentarioSolicitud || '',
    comentarioRevision: data.comentarioRevision || '',
    detalles: data.detalles ? data.detalles.map(createDetalle) : [],
});