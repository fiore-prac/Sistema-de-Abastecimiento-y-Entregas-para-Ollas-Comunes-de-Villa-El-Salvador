export const validateOlla = (form) => {
    const errors = {};
    if (!form.nombre) errors.nombre = 'Obligatorio';
    if (!form.sector) errors.sector = 'Obligatorio';
    if (!form.direccion || form.direccion.trim().length < 5) errors.direccion = 'Mínimo 5 caracteres';
    if (!form.responsable) errors.responsable = 'Obligatorio';
    if (!form.contacto) errors.contacto = 'Obligatorio';
    if (!form.personasAtendidas || form.personasAtendidas < 1) errors.personasAtendidas = 'Debe ser mayor a 0';
    if (!form.estado) errors.estado = 'Obligatorio';
    if (!form.fechaRegistro) errors.fechaRegistro = 'Obligatorio';
    return errors;
};

export const validateProducto = (form) => {
    const errors = {};
    if (!form.nombre) errors.nombre = 'Obligatorio';
    if (!form.categoria) errors.categoria = 'Obligatorio';
    if (!form.unidadMedida) errors.unidadMedida = 'Obligatorio';
    if (form.stockMinimo === null || form.stockMinimo < 0) errors.stockMinimo = 'Debe ser >= 0';
    return errors;
};

export const validateLote = (form, productoPerecible) => {
    const errors = {};
    if (!form.productoId) errors.productoId = 'Obligatorio';
    if (!form.fechaIngreso) errors.fechaIngreso = 'Obligatorio';
    if (productoPerecible && !form.fechaVencimiento) errors.fechaVencimiento = 'Obligatorio para perecibles';
    if (form.fechaIngreso && form.fechaVencimiento) {
        const fi = new Date(form.fechaIngreso);
        const fv = new Date(form.fechaVencimiento);
        if (fv < fi) errors.fechaVencimiento = 'Debe ser >= fecha ingreso';
    }
    if (!form.cantidadIngresada || form.cantidadIngresada < 1) errors.cantidadIngresada = 'Debe ser > 0';
    if (form.cantidadDisponible === null || form.cantidadDisponible < 0) errors.cantidadDisponible = 'Debe ser >= 0';
    if (form.cantidadDisponible > form.cantidadIngresada) errors.cantidadDisponible = 'No puede ser > ingresada';
    if (!form.proveedor) errors.proveedor = 'Obligatorio';
    if (!form.estado) errors.estado = 'Obligatorio';
    return errors;
};

export const validateSolicitud = (form) => {
    const errors = {};
    if (!form.ollaId) errors.ollaId = 'Obligatorio';
    if (!form.fechaSolicitud) errors.fechaSolicitud = 'Obligatorio';
    if (!form.periodo || !/^\d{4}-\d{2}$/.test(form.periodo)) errors.periodo = 'Formato YYYY-MM';
    if (!form.prioridad) errors.prioridad = 'Obligatorio';
    if (!form.detalles || form.detalles.length === 0) { errors.detalles = 'Agregue al menos un producto'; return errors; }
    const prodIds = form.detalles.map((d) => d.productoId).filter(Boolean);
    if (new Set(prodIds).size !== prodIds.length) { errors.detalles = 'No se permiten productos repetidos'; return errors; }
    for (const d of form.detalles) {
        if (!d.productoId) { errors.detalles = 'Cada item debe tener producto'; break; }
        if (!d.cantidadSolicitada || d.cantidadSolicitada < 1) { errors.detalles = 'Cantidad solicitada debe ser > 0'; break; }
        if (d.cantidadAprobada < 0) { errors.detalles = 'Cantidad aprobada no puede ser negativa'; break; }
        if (d.cantidadAprobada > d.cantidadSolicitada) { errors.detalles = 'Aprobada no puede ser > solicitada'; break; }
    }
    return errors;
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;