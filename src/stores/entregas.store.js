import { defineStore } from 'pinia';
import { ref } from 'vue';
import entregasService from '@/api/entregas.service.js';
import solicitudesService from '@/api/solicitudes.service.js';
import lotesService from '@/api/lotes.service.js';
import movimientosService from '@/api/movimientos.service.js';
import { formatDateToString } from '@/utils/fechas.util.js';

export const useEntregasStore = defineStore('entregas', () => {
    const entregas = ref([]);
    const loading = ref(false);

    const fetchAll = async () => {
        loading.value = true;
        try {
            entregas.value = (await entregasService.getAll()).data;
        } finally {
            loading.value = false;
        }
    };

    const getById = async (id) => {
        return (await entregasService.getById(id)).data;
    };

    const crear = async (solicitudId) => {
        const codigo = await entregasService.genCodigo();
        const res = await entregasService.create({
            codigo,
            solicitudId,
            fechaProgramada: formatDateToString(new Date()),
            fechaDespacho: '',
            fechaEntrega: '',
            estadoEntrega: 'Programada',
            responsableAlmacen: '',
            responsableRecepcion: '',
            comentario: '',
            itemsEntregados: [],
        });
        await fetchAll();
        return res.data;
    };

    const registrarDespacho = async (entregaId, responsable, fechaDespacho, itemsEntregados) => {
        const fechaStr = formatDateToString(fechaDespacho);
        const entrega = (await entregasService.getById(entregaId)).data;

        for (const item of itemsEntregados) {
            const lote = (await lotesService.getById(item.loteId)).data;
            const nuevaDisp = lote.cantidadDisponible - item.cantidad;
            const nuevoEstado = nuevaDisp <= 0 ? 'Agotado' : 'Disponible';
            await lotesService.patch(item.loteId, { cantidadDisponible: Math.max(0, nuevaDisp), estado: nuevoEstado });
            await movimientosService.create({
                productoId: item.productoId,
                loteId: item.loteId,
                fecha: fechaStr,
                tipoMovimiento: 'Salida',
                cantidad: item.cantidad,
                referenciaTipo: 'Entrega',
                referenciaId: entregaId,
                comentario: `Despacho ${entrega.codigo}`,
            });
        }

        await entregasService.patch(entregaId, {
            fechaDespacho: fechaStr,
            estadoEntrega: 'Despachada',
            responsableAlmacen: responsable,
            itemsEntregados,
        });
        await solicitudesService.patch(entrega.solicitudId, { estado: 'Despachada' });
        await fetchAll();
    };

    const registrarEntregaFinal = async (entregaId, responsableRecepcion, comentario, conIncidencia) => {
        const entrega = (await entregasService.getById(entregaId)).data;
        const estado = conIncidencia ? 'Con incidencia' : 'Entregada';
        const estadoSol = conIncidencia ? 'Parcial' : 'Entregada';

        await entregasService.patch(entregaId, {
            fechaEntrega: formatDateToString(new Date()),
            estadoEntrega: estado,
            responsableRecepcion,
            comentario,
        });
        await solicitudesService.patch(entrega.solicitudId, { estado: estadoSol });
        await fetchAll();
    };

    return { entregas, loading, fetchAll, getById, crear, registrarDespacho, registrarEntregaFinal };
});