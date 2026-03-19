export const TIPOS_MOVIMIENTO = ['Ingreso', 'Salida', 'Ajuste'];
export const REFERENCIA_TIPOS = ['Lote', 'Solicitud', 'Entrega', 'Ajuste'];

export const createMovimiento = (data = {}) => ({
    id: data.id || null,
    productoId: data.productoId || null,
    loteId: data.loteId || null,
    fecha: data.fecha || '',
    tipoMovimiento: data.tipoMovimiento || '',
    cantidad: data.cantidad || 0,
    referenciaTipo: data.referenciaTipo || '',
    referenciaId: data.referenciaId || null,
    comentario: data.comentario || '',
});