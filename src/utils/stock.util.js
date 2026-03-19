export const calcularStockDisponible = (lotes, productoId) => {
    return lotes
        .filter((l) => l.productoId === productoId && l.estado === 'Disponible')
        .reduce((sum, l) => sum + l.cantidadDisponible, 0);
};

export const calcularStockMap = (lotes) => {
    const map = {};
    lotes.forEach((l) => {
        if (l.estado === 'Disponible') {
            map[l.productoId] = (map[l.productoId] || 0) + l.cantidadDisponible;
        }
    });
    return map;
};

export const isStockBajo = (producto, stockDisponible) => {
    return producto.activo && stockDisponible < producto.stockMinimo;
};

export const getLotesDisponiblesFEFO = (lotes, productoId) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return lotes
        .filter((l) => l.productoId === productoId && l.estado === 'Disponible' && l.cantidadDisponible > 0)
        .filter((l) => {
            if (!l.fechaVencimiento) return true;
            return new Date(l.fechaVencimiento + 'T00:00:00') >= hoy;
        })
        .sort((a, b) => {
            if (!a.fechaVencimiento) return 1;
            if (!b.fechaVencimiento) return -1;
            return a.fechaVencimiento.localeCompare(b.fechaVencimiento);
        });
};