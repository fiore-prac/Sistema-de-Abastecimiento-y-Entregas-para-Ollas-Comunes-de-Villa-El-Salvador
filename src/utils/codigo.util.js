export const generateCodigo = async (getAllFn, prefix, codigoField) => {
    const currentYear = new Date().getFullYear();
    const response = await getAllFn();
    const items = response.data;

    let maxCorrelativo = 0;

    items.forEach((item) => {
        const codigo = item[codigoField];
        if (!codigo) return;
        const parts = codigo.split('-');
        const yearPart = parseInt(parts[parts.length - 2]);
        const correlativo = parseInt(parts[parts.length - 1]);

        if (yearPart === currentYear && correlativo > maxCorrelativo) {
            maxCorrelativo = correlativo;
        }
    });

    return `${prefix}-${currentYear}-${String(maxCorrelativo + 1).padStart(4, '0')}`;
};