import { defineStore } from 'pinia';
import { ref } from 'vue';
import ollasService from '@/api/ollas.service.js';

export const useOllasStore = defineStore('ollas', () => {
    const ollas = ref([]);
    const loading = ref(false);

    const fetchAll = async () => {
        loading.value = true;
        try {
            ollas.value = (await ollasService.getAll()).data;
        } finally {
            loading.value = false;
        }
    };

    const getById = async (id) => {
        return (await ollasService.getById(id)).data;
    };

    const crear = async (data) => {
        data.codigo = await ollasService.genCodigo();
        const res = await ollasService.create(data);
        await fetchAll();
        return res.data;
    };

    const actualizar = async (id, data) => {
        await ollasService.update(id, data);
        await fetchAll();
    };

    const eliminar = async (id) => {
        await ollasService.remove(id);
        await fetchAll();
    };

    return { ollas, loading, fetchAll, getById, crear, actualizar, eliminar };
});