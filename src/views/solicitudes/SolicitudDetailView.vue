<template>
  <div class="max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'solicitudes-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1 flex-1">
        <div class="flex items-center gap-3"><h1 class="text-2xl font-semibold text-surface-900">{{ sol.codigo }}</h1>
          <Tag :value="sol.estado" :severity="getEstadoSev(sol.estado)"/>
          <Tag :value="sol.prioridad"
               :severity="sol.prioridad === 'Urgente' ? 'danger' : sol.prioridad === 'Alta' ? 'warn' : 'info'"/>
          <Tag v-if="isVencida" value="Vencida" severity="danger"/>
        </div>
        <p class="text-surface-500">{{ ollaNombre }}</p>
      </div>
      <div class="flex gap-2 flex-wrap">
        <Button v-if="sol.estado === 'Enviada'" label="Aprobar" icon="pi pi-check" severity="success" size="small"
                @click="aprobar"/>
        <Button v-if="sol.estado === 'Enviada'" label="Observar" icon="pi pi-eye" severity="warn" size="small"
                @click="showObservar = true"/>
        <Button v-if="['Enviada', 'Borrador', 'Observada'].includes(sol.estado)" label="Cancelar" icon="pi pi-times"
                severity="danger" outlined size="small" @click="cancelar"/>
        <Button v-if="sol.estado === 'Aprobada'" label="Generar entrega" icon="pi pi-send" size="small"
                @click="generarEntrega"/>
      </div>
    </div>
    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner/>
    </div>
    <template v-else>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Olla comun</span><span
              class="text-sm text-surface-900 font-medium">{{ ollaNombre }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Periodo</span><span
              class="text-sm text-surface-900">{{ sol.periodo }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Fecha solicitud</span><span
              class="text-sm text-surface-900">{{ formatDateDisplay(sol.fechaSolicitud) }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Límite revisión</span><span class="text-sm"
                                                                                                 :class="isVencida ? 'text-red-600 font-medium' : 'text-surface-900'">{{
              formatDateDisplay(sol.fechaLimiteRevision)
            }}</span></div>
        </div>
        <div v-if="sol.comentarioSolicitud" class="mt-4 p-3 bg-surface-50 rounded-xl"><span
            class="text-xs text-surface-400 uppercase">Comentario solicitud</span>
          <p class="text-sm text-surface-700 mt-1">{{ sol.comentarioSolicitud }}</p></div>
        <div v-if="sol.comentarioRevision" class="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-200"><span
            class="text-xs text-orange-600 uppercase">Comentario revisión</span>
          <p class="text-sm text-orange-800 mt-1">{{ sol.comentarioRevision }}</p></div>
      </div>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <h3 class="text-lg font-medium text-surface-900 mb-4">Detalle de productos</h3>
        <DataTable :value="sol.detalles || []" stripedRows dataKey="productoId">
          <Column header="Producto">
            <template #body="{ data }"><span>{{ getProductoNombre(data.productoId) }}</span></template>
          </Column>
          <Column field="cantidadSolicitada" header="Solicitada"/>
          <Column field="cantidadAprobada" header="Aprobada">
            <template #body="{ data }"><span
                :class="data.cantidadAprobada > 0 ? 'text-green-600 font-medium' : 'text-surface-500'">{{
                data.cantidadAprobada
              }}</span></template>
          </Column>
          <Column header="Stock disp.">
            <template #body="{ data }"><span
                :class="lotesStore.getStock(data.productoId) < data.cantidadSolicitada ? 'text-red-600' : 'text-green-600'">{{
                lotesStore.getStock(data.productoId)
              }}</span></template>
          </Column>
          <Column field="comentarioItem" header="Comentario"/>
        </DataTable>
      </div>
    </template>
    <Dialog v-model:visible="showObservar" header="Observar solicitud" :modal="true" :style="{ width: '28rem' }">
      <div class="flex flex-col gap-3 pt-2"><label class="text-sm font-medium text-surface-700">Comentario de revisión
        *</label><Textarea v-model="comentarioRev" rows="3"/><small v-if="errorRev" class="text-red-500">{{
          errorRev
        }}</small></div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" outlined @click="showObservar = false"/>
        <Button label="Observar" icon="pi pi-check" severity="warn" @click="confirmarObservar"/>
      </template>
    </Dialog>
  </div>
</template>
<script setup>
import {ref, computed, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {useToast} from 'primevue/usetoast';
import Column from 'primevue/column';
import {useSolicitudesStore} from '@/stores/solicitudes.store.js';
import {useOllasStore} from '@/stores/ollas.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {useLotesStore} from '@/stores/lotes.store.js';
import {useEntregasStore} from '@/stores/entregas.store.js';
import {formatDateDisplay, isDatePassed} from '@/utils/fechas.util.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const solicitudesStore = useSolicitudesStore();
const ollasStore = useOllasStore();
const productosStore = useProductosStore();
const lotesStore = useLotesStore();
const entregasStore = useEntregasStore();
const sol = ref({});
const ollaNombre = ref('');
const loading = ref(true);
const showObservar = ref(false);
const comentarioRev = ref('');
const errorRev = ref('');
const isVencida = computed(() => sol.value.fechaLimiteRevision && !['Entregada', 'Cancelada'].includes(sol.value.estado) && isDatePassed(sol.value.fechaLimiteRevision));
const getEstadoSev = (e) => ({
  Borrador: 'secondary',
  Enviada: 'info',
  Observada: 'warn',
  Aprobada: 'success',
  Despachada: 'info',
  Entregada: 'success',
  Parcial: 'warn',
  Cancelada: 'danger'
}[e] || 'secondary');
const getProductoNombre = (id) => {
  const p = productosStore.productos.find(x => x.id === id);
  return p ? `${p.sku} - ${p.nombre}` : `#${id}`;
};

const aprobar = async () => {
  const detalles = sol.value.detalles || [];
  if (!detalles.some(d => d.cantidadAprobada > 0)) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Al menos un item debe tener cantidad aprobada > 0',
      life: 3000
    });
    return;
  }
  for (const d of detalles) {
    if (d.cantidadAprobada > lotesStore.getStock(d.productoId)) {
      toast.add({
        severity: 'error',
        summary: 'Stock insuficiente',
        detail: `${getProductoNombre(d.productoId)}: stock ${lotesStore.getStock(d.productoId)}`,
        life: 4000
      });
      return;
    }
  }
  try {
    await solicitudesStore.patchSolicitud(sol.value.id, {estado: 'Aprobada'});
    toast.add({severity: 'success', summary: 'Aprobada', life: 3000});
    await reload();
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  }
};
const confirmarObservar = async () => {
  if (!comentarioRev.value.trim()) {
    errorRev.value = 'Comentario obligatorio';
    return;
  }
  try {
    await solicitudesStore.patchSolicitud(sol.value.id, {
      estado: 'Observada',
      comentarioRevision: comentarioRev.value.trim()
    });
    showObservar.value = false;
    toast.add({severity: 'success', summary: 'Observada', life: 3000});
    await reload();
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  }
};
const cancelar = async () => {
  try {
    await solicitudesStore.patchSolicitud(sol.value.id, {estado: 'Cancelada'});
    toast.add({severity: 'success', summary: 'Cancelada', life: 3000});
    await reload();
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  }
};
const generarEntrega = async () => {
  try {
    const e = await entregasStore.crear(sol.value.id);
    toast.add({severity: 'success', summary: 'Entrega generada', detail: e.codigo, life: 3000});
    router.push({name: 'entregas-list'});
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  }
};

const reload = async () => {
  sol.value = await solicitudesStore.getById(route.params.id);
  await lotesStore.fetchAll();
};
onMounted(async () => {
  try {
    await Promise.all([ollasStore.fetchAll(), productosStore.fetchAll(), lotesStore.fetchAll()]);
    sol.value = await solicitudesStore.getById(route.params.id);
    const o = ollasStore.ollas.find(x => x.id === sol.value.ollaId);
    ollaNombre.value = o ? o.nombre : '';
  } catch {
    router.push({name: 'solicitudes-list'});
  } finally {
    loading.value = false;
  }
});
</script>