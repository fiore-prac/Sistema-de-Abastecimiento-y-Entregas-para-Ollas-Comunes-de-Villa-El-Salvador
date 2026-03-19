import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import productosService from '@/api/productos.service.js';
import { useLotesStore } from './lotes.store.js';

export const useProductosStore = defineStore('productos', () => {
    const productos = ref([]);
    const loading = ref(false);

    const fetchAll = async () => {
        loading.value = true;
        try {
            productos.value = (await productosService.getAll()).data;
        } finally {
            loading.value = false;
        }
    };

    const getById = async (id) => {
        return (await productosService.getById(id)).data;
    };

    const crear = async (data) => {
        data.sku = await productosService.genCodigo();
        const res = await productosService.create(data);
        await fetchAll();
        return res.data;
    };

    const actualizar = async (id, data) => {
        await productosService.update(id, data);
        await fetchAll();
    };

    const eliminar = async (id) => {
        await productosService.remove(id);
        await fetchAll();
    };

    return { productos, loading, fetchAll, getById, crear, actualizar, eliminar };
});