import { defineStore } from 'pinia';
import { ref } from 'vue';
import solicitudesService from '@/api/solicitudes.service.js';
import { calcularFechaLimite } from '@/utils/fechas.util.js';

export const useSolicitudesStore = defineStore('solicitudes', () => {
    const solicitudes = ref([]);
    const loading = ref(false);

    const fetchAll = async () => {
        loading.value = true;
        try {
            solicitudes.value = (await solicitudesService.getAll()).data;
        } finally {
            loading.value = false;
        }
    };

    const getById = async (id) => {
        return (await solicitudesService.getById(id)).data;
    };

    const crear = async (data) => {
        data.codigo = await solicitudesService.genCodigo();
        data.fechaLimiteRevision = calcularFechaLimite(data.fechaSolicitud, data.prioridad);
        const res = await solicitudesService.create(data);
        await fetchAll();
        return res.data;
    };

    const actualizar = async (id, data) => {
        data.fechaLimiteRevision = calcularFechaLimite(data.fechaSolicitud, data.prioridad);
        await solicitudesService.update(id, data);
        await fetchAll();
    };

    const patchSolicitud = async (id, data) => {
        await solicitudesService.patch(id, data);
        await fetchAll();
    };

    const eliminar = async (id) => {
        await solicitudesService.remove(id);
        await fetchAll();
    };

    const checkDuplicada = async (ollaId, periodo, excludeId) => {
        return solicitudesService.checkDuplicada(ollaId, periodo, excludeId);
    };

    return { solicitudes, loading, fetchAll, getById, crear, actualizar, patchSolicitud, eliminar, checkDuplicada };
});