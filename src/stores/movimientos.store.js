import { defineStore } from 'pinia';
import { ref } from 'vue';
import movimientosService from '@/api/movimientos.service.js';

export const useMovimientosStore = defineStore('movimientos', () => {
    const movimientos = ref([]);
    const loading = ref(false);

    const fetchAll = async () => {
        loading.value = true;
        try {
            movimientos.value = (await movimientosService.getAll()).data;
        } finally {
            loading.value = false;
        }
    };

    const getByProductoId = async (productoId) => {
        return (await movimientosService.getByProductoId(productoId)).data;
    };

    const getByLoteId = async (loteId) => {
        return (await movimientosService.getByLoteId(loteId)).data;
    };

    return { movimientos, loading, fetchAll, getByProductoId, getByLoteId };
});