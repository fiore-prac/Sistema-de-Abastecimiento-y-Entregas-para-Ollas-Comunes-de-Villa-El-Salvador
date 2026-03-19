<template>
  <div class="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'lotes-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1 flex-1">
        <div class="flex items-center gap-3"><h1 class="text-2xl font-semibold text-surface-900">{{
            lote.codigoLote
          }}</h1>
          <Tag :value="lote.estado"
               :severity="lote.estado === 'Disponible' ? 'success' : lote.estado === 'Agotado' ? 'danger' : 'warn'"/>
        </div>
        <p class="text-surface-500">{{ productoNombre }}</p></div>
    </div>
    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner/>
    </div>
    <template v-else>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase">Proveedor</span><span
              class="text-sm text-surface-900">{{ lote.proveedor }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Ingreso</span><span
              class="text-sm text-surface-900">{{ formatDateDisplay(lote.fechaIngreso) }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Vencimiento</span><span
              class="text-sm text-surface-900">{{
              lote.fechaVencimiento ? formatDateDisplay(lote.fechaVencimiento) : '—'
            }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Costo unit.</span><span
              class="text-sm text-surface-900">S/ {{ lote.costoUnitario || 0 }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Cant. ingresada</span><span
              class="text-sm text-surface-900 font-medium">{{ lote.cantidadIngresada }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Cant. disponible</span><span
              class="text-sm font-semibold" :class="lote.cantidadDisponible === 0 ? 'text-red-600' : 'text-green-600'">{{
              lote.cantidadDisponible
            }}</span></div>
        </div>
      </div>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <h3 class="text-lg font-medium text-surface-900 mb-4">Movimientos del lote</h3>
        <DataTable :value="movimientos" stripedRows dataKey="id">
          <template #empty>
            <EmptyState message="Sin movimientos."/>
          </template>
          <Column field="fecha" header="Fecha">
            <template #body="{ data }"><span class="text-sm">{{ formatDateDisplay(data.fecha) }}</span></template>
          </Column>
          <Column field="tipoMovimiento" header="Tipo">
            <template #body="{ data }">
              <Tag :value="data.tipoMovimiento"
                   :severity="data.tipoMovimiento === 'Ingreso' ? 'success' : data.tipoMovimiento === 'Salida' ? 'danger' : 'warn'"/>
            </template>
          </Column>
          <Column field="cantidad" header="Cantidad"/>
          <Column field="comentario" header="Comentario"/>
        </DataTable>
      </div>
    </template>
  </div>
</template>
<script setup>
import {ref, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import Column from 'primevue/column';
import {useLotesStore} from '@/stores/lotes.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {useMovimientosStore} from '@/stores/movimientos.store.js';
import {formatDateDisplay} from '@/utils/fechas.util.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const lotesStore = useLotesStore();
const productosStore = useProductosStore();
const movimientosStore = useMovimientosStore();
const lote = ref({});
const productoNombre = ref('');
const movimientos = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    lote.value = await lotesStore.getById(route.params.id);
    const p = await productosStore.getById(lote.value.productoId);
    productoNombre.value = p.nombre;
    movimientos.value = await movimientosStore.getByLoteId(route.params.id);
  } catch {
    router.push({name: 'lotes-list'});
  } finally {
    loading.value = false;
  }
});
</script>