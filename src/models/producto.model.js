export const CATEGORIAS = ['Granos', 'Aceites', 'Lacteos', 'Conservas', 'Higiene', 'Otros'];
export const UNIDADES_MEDIDA = ['kg', 'litro', 'unidad', 'paquete', 'caja'];

export const createProducto = (data = {}) => ({
    id: data.id || null,
    sku: data.sku || '',
    nombre: data.nombre || '',
    categoria: data.categoria || '',
    unidadMedida: data.unidadMedida || '',
    stockMinimo: data.stockMinimo ?? 0,
    perecible: data.perecible ?? false,
    activo: data.activo ?? true,
});