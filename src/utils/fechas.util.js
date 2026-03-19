export const calcularFechaLimite = (fechaBase, prioridad) => {
    const dias = { Urgente: 1, Alta: 2, Normal: 4 };
    const fecha = new Date(fechaBase + 'T00:00:00');
    fecha.setDate(fecha.getDate() + (dias[prioridad] || 4));
    return formatDate(fecha);
};

export const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const formatDateToString = (date) => {
    if (!date) return '';
    return formatDate(new Date(date));
};

export const parseDateFromString = (dateStr) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
};

export const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const isDatePassed = (dateStr) => {
    if (!dateStr) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return hoy > new Date(dateStr + 'T00:00:00');
};

export const isWithinDays = (dateStr, days) => {
    if (!dateStr) return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const limite = new Date(hoy);
    limite.setDate(limite.getDate() + days);
    const fecha = new Date(dateStr + 'T00:00:00');
    return fecha >= hoy && fecha <= limite;
};