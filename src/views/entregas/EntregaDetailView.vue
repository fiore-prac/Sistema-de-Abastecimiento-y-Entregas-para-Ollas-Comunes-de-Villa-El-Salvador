<template>
  <div class="max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'entregas-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1 flex-1">
        <div class="flex items-center gap-3"><h1 class="text-2xl font-semibold text-surface-900">{{
            entrega.codigo
          }}</h1>
          <Tag :value="entrega.estadoEntrega" :severity="getEstSev(entrega.estadoEntrega)"/>
        </div>
        <p class="text-surface-500">Solicitud: {{ solCodigo }}</p></div>
    </div>
    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner/>
    </div>
    <template v-else>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Programada</span><span
              class="text-sm text-surface-900">{{ formatDateDisplay(entrega.fechaProgramada) }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Despacho</span><span
              class="text-sm text-surface-900">{{
              entrega.fechaDespacho ? formatDateDisplay(entrega.fechaDespacho) : '—'
            }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Entrega</span><span
              class="text-sm text-surface-900">{{
              entrega.fechaEntrega ? formatDateDisplay(entrega.fechaEntrega) : '—'
            }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Resp. almacén</span><span
              class="text-sm text-surface-900">{{ entrega.responsableAlmacen || '—' }}</span></div>
          <div v-if="entrega.responsableRecepcion" class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Resp. recepción</span><span
              class="text-sm text-surface-900">{{ entrega.responsableRecepcion }}</span></div>
          <div v-if="entrega.comentario" class="flex flex-col gap-1 col-span-2"><span
              class="text-xs font-medium text-surface-400 uppercase">Comentario</span><span
              class="text-sm text-surface-900">{{ entrega.comentario }}</span></div>
        </div>
      </div>

      <div v-if="entrega.estadoEntrega === 'Programada'"
           class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
        <h3 class="text-lg font-medium text-surface-900">Registrar despacho</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Responsable almacén
            *</label>
            <InputText v-model="despachoForm.responsableAlmacen"/>
          </div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Fecha despacho</label>
            <DatePicker v-model="despachoForm.fechaDespacho" dateFormat="dd/mm/yy" showIcon/>
          </div>
        </div>
        <h4 class="text-sm font-medium text-surface-700 mt-2">Seleccionar lotes por producto (FEFO)</h4>
        <div v-for="det in solicitud.detalles?.filter(d => d.cantidadAprobada > 0)" :key="det.productoId"
             class="p-4 bg-surface-50 rounded-xl border border-surface-100 flex flex-col gap-3">
          <div class="flex items-center justify-between"><span
              class="font-medium text-surface-900">{{ getProductoNombre(det.productoId) }}</span><span
              class="text-sm text-surface-500">Aprobada: {{ det.cantidadAprobada }}</span></div>
          <div v-for="lote in getLotesFEFO(det.productoId)" :key="lote.id" class="flex items-center gap-4 pl-4">
            <span class="text-sm text-surface-700 w-24">{{ lote.codigoLote }}</span>
            <span class="text-xs text-surface-500">Disp: {{ lote.cantidadDisponible }}</span>
            <span v-if="lote.fechaVencimiento"
                  class="text-xs text-surface-500">Venc: {{ formatDateDisplay(lote.fechaVencimiento) }}</span>
            <InputNumber v-model="despachoItems[`${det.productoId}-${lote.id}`]" :min="0" :max="lote.cantidadDisponible"
                         placeholder="0" class="w-28"/>
          </div>
        </div>
        <div class="flex justify-end">
          <Button label="Confirmar despacho" icon="pi pi-truck" :loading="saving" @click="registrarDespacho"/>
        </div>
      </div>

      <div v-if="entrega.estadoEntrega === 'Despachada' || entrega.estadoEntrega === 'En ruta'"
           class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
        <h3 class="text-lg font-medium text-surface-900">Registrar entrega final</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Responsable recepción
            *</label>
            <InputText v-model="entregaFinalForm.responsableRecepcion"/>
          </div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Comentario</label>
            <InputText v-model="entregaFinalForm.comentario"/>
          </div>
        </div>
        <div class="flex gap-3 justify-end">
          <Button label="Entrega completa" icon="pi pi-check" severity="success" :loading="saving"
                  @click="confirmarEntrega(false)"/>
          <Button label="Con incidencia" icon="pi pi-exclamation-triangle" severity="warn" :loading="saving"
                  @click="confirmarEntrega(true)"/>
        </div>
      </div>

      <div v-if="entrega.itemsEntregados?.length > 0" class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <h3 class="text-lg font-medium text-surface-900 mb-4">Items entregados</h3>
        <DataTable :value="entrega.itemsEntregados" stripedRows>
          <Column header="Producto">
            <template #body="{ data }"><span>{{ getProductoNombre(data.productoId) }}</span></template>
          </Column>
          <Column header="Lote">
            <template #body="{ data }"><span>{{ getLoteNombre(data.loteId) }}</span></template>
          </Column>
          <Column field="cantidad" header="Cantidad"/>
        </DataTable>
      </div>
    </template>
  </div>
</template>
<script setup>
import {ref, reactive, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {useToast} from 'primevue/usetoast';
import Column from 'primevue/column';
import {useEntregasStore} from '@/stores/entregas.store.js';
import {useSolicitudesStore} from '@/stores/solicitudes.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {useLotesStore} from '@/stores/lotes.store.js';
import {formatDateDisplay} from '@/utils/fechas.util.js';
import {getLotesDisponiblesFEFO} from '@/utils/stock.util.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const entregasStore = useEntregasStore();
const solicitudesStore = useSolicitudesStore();
const productosStore = useProductosStore();
const lotesStore = useLotesStore();
const entrega = ref({});
const solicitud = ref({});
const loading = ref(true);
const saving = ref(false);
const solCodigo = ref('');
const despachoForm = reactive({responsableAlmacen: '', fechaDespacho: new Date()});
const despachoItems = reactive({});
const entregaFinalForm = reactive({responsableRecepcion: '', comentario: ''});
const getEstSev = (e) => ({
  Programada: 'info',
  Despachada: 'warn',
  'En ruta': 'warn',
  Entregada: 'success',
  'Con incidencia': 'danger'
}[e] || 'secondary');
const getProductoNombre = (id) => {
  const p = productosStore.productos.find(x => x.id === id);
  return p ? p.nombre : `#${id}`;
};
const getLoteNombre = (id) => {
  const l = lotesStore.lotes.find(x => x.id === id);
  return l ? l.codigoLote : `#${id}`;
};
const getLotesFEFO = (productoId) => getLotesDisponiblesFEFO(lotesStore.lotes, productoId);

const registrarDespacho = async () => {
  if (!despachoForm.responsableAlmacen.trim()) {
    toast.add({severity: 'error', summary: 'Error', detail: 'Responsable obligatorio', life: 3000});
    return;
  }
  const items = [];
  for (const key of Object.keys(despachoItems)) {
    const c = despachoItems[key];
    if (!c || c <= 0) continue;
    const [pId, lId] = key.split('-').map(Number);
    items.push({productoId: pId, loteId: lId, cantidad: c});
  }
  if (items.length === 0) {
    toast.add({severity: 'error', summary: 'Error', detail: 'Seleccione al menos un item', life: 3000});
    return;
  }
  saving.value = true;
  try {
    await entregasStore.registrarDespacho(entrega.value.id, despachoForm.responsableAlmacen.trim(), despachoForm.fechaDespacho, items);
    toast.add({severity: 'success', summary: 'Despachado', life: 3000});
    await reload();
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  } finally {
    saving.value = false;
  }
};

const confirmarEntrega = async (conIncidencia) => {
  if (!entregaFinalForm.responsableRecepcion.trim()) {
    toast.add({severity: 'error', summary: 'Error', detail: 'Responsable recepción obligatorio', life: 3000});
    return;
  }
  saving.value = true;
  try {
    await entregasStore.registrarEntregaFinal(entrega.value.id, entregaFinalForm.responsableRecepcion.trim(), entregaFinalForm.comentario.trim(), conIncidencia);
    toast.add({severity: 'success', summary: conIncidencia ? 'Con incidencia' : 'Entregada', life: 3000});
    await reload();
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  } finally {
    saving.value = false;
  }
};

const reload = async () => {
  entrega.value = await entregasStore.getById(route.params.id);
  solicitud.value = await solicitudesStore.getById(entrega.value.solicitudId);
  await lotesStore.fetchAll();
};
onMounted(async () => {
  try {
    await Promise.all([productosStore.fetchAll(), lotesStore.fetchAll()]);
    entrega.value = await entregasStore.getById(route.params.id);
    solicitud.value = await solicitudesStore.getById(entrega.value.solicitudId);
    solCodigo.value = solicitud.value.codigo;
  } catch {
    router.push({name: 'entregas-list'});
  } finally {
    loading.value = false;
  }
});
</script>