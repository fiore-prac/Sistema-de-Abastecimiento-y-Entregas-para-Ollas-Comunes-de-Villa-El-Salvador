import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import lotesService from '@/api/lotes.service.js';
import movimientosService from '@/api/movimientos.service.js';
import { calcularStockMap } from '@/utils/stock.util.js';

export const useLotesStore = defineStore('lotes', () => {
    const lotes = ref([]);
    const loading = ref(false);

    const stockMap = computed(() => calcularStockMap(lotes.value));

    const getStock = (productoId) => stockMap.value[productoId] || 0;

    const fetchAll = async () => {
        loading.value = true;
        try {
            lotes.value = (await lotesService.getAll()).data;
        } finally {
            loading.value = false;
        }
    };

    const getById = async (id) => {
        return (await lotesService.getById(id)).data;
    };

    const crear = async (data) => {
        data.codigoLote = await lotesService.genCodigo();
        data.cantidadDisponible = data.cantidadIngresada;
        const res = await lotesService.create(data);
        await movimientosService.create({
            productoId: data.productoId,
            loteId: res.data.id,
            fecha: data.fechaIngreso,
            tipoMovimiento: 'Ingreso',
            cantidad: data.cantidadIngresada,
            referenciaTipo: 'Lote',
            referenciaId: res.data.id,
            comentario: `Ingreso lote ${data.codigoLote}`,
        });
        await fetchAll();
        return res.data;
    };

    const actualizar = async (id, data) => {
        await lotesService.update(id, data);
        await fetchAll();
    };

    const patchLote = async (id, data) => {
        await lotesService.patch(id, data);
        await fetchAll();
    };

    const eliminar = async (id) => {
        await lotesService.remove(id);
        await fetchAll();
    };

    return { lotes, loading, stockMap, getStock, fetchAll, getById, crear, actualizar, patchLote, eliminar };
});