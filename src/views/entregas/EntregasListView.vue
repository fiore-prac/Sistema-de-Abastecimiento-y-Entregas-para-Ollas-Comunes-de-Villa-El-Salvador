<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">Movimientos de Stock</h1>
      <p class="text-surface-500">Historial de ingresos y salidas del almacén</p></div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
      <div class="flex flex-col md:flex-row gap-3">
        <Select v-model="filterProducto" :options="productosOpts" optionLabel="label" optionValue="value"
                placeholder="Producto" showClear class="w-full md:w-64"/>
        <Select v-model="filterTipo" :options="TIPOS_MOVIMIENTO" placeholder="Tipo" showClear class="w-full md:w-40"/>
        <DatePicker v-model="filterDesde" placeholder="Desde" dateFormat="dd/mm/yy" showIcon class="w-full md:w-44"/>
        <DatePicker v-model="filterHasta" placeholder="Hasta" dateFormat="dd/mm/yy" showIcon class="w-full md:w-44"/>
      </div>
      <DataTable :value="filtered" :paginator="true" :rows="15" stripedRows :loading="movimientosStore.loading"
                 dataKey="id" sortField="fecha" :sortOrder="-1">
        <template #empty>
          <EmptyState message="Sin movimientos."/>
        </template>
        <Column field="fecha" header="Fecha" sortable>
          <template #body="{ data }"><span class="text-sm">{{ formatDateDisplay(data.fecha) }}</span></template>
        </Column>
        <Column header="Producto" sortable>
          <template #body="{ data }"><span>{{ getProductoNombre(data.productoId) }}</span></template>
        </Column>
        <Column header="Lote">
          <template #body="{ data }"><span class="text-sm">{{ getLoteNombre(data.loteId) }}</span></template>
        </Column>
        <Column field="tipoMovimiento" header="Tipo" sortable>
          <template #body="{ data }">
            <Tag :value="data.tipoMovimiento"
                 :severity="data.tipoMovimiento === 'Ingreso' ? 'success' : data.tipoMovimiento === 'Salida' ? 'danger' : 'warn'"/>
          </template>
        </Column>
        <Column field="cantidad" header="Cantidad" sortable>
          <template #body="{ data }"><span
              :class="data.tipoMovimiento === 'Ingreso' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'">{{
              data.tipoMovimiento === 'Ingreso' ? '+' : '-'
            }}{{ data.cantidad }}</span></template>
        </Column>
        <Column field="referenciaTipo" header="Ref. tipo"/>
        <Column field="referenciaId" header="Ref. ID"/>
        <Column field="comentario" header="Comentario">
          <template #body="{ data }"><span class="text-sm text-surface-600">{{ data.comentario }}</span></template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
<script setup>
import {ref, computed, onMounted} from 'vue';
import Column from 'primevue/column';
import {useMovimientosStore} from '@/stores/movimientos.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {useLotesStore} from '@/stores/lotes.store.js';
import {TIPOS_MOVIMIENTO} from '@/models/movimiento-stock.model.js';
import {formatDateDisplay, formatDateToString} from '@/utils/fechas.util.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const movimientosStore = useMovimientosStore();
const productosStore = useProductosStore();
const lotesStore = useLotesStore();
const filterProducto = ref(null);
const filterTipo = ref(null);
const filterDesde = ref(null);
const filterHasta = ref(null);
const productosOpts = computed(() => productosStore.productos.map(p => ({
  label: `${p.sku} - ${p.nombre}`,
  value: p.id
})));
const getProductoNombre = (id) => {
  const p = productosStore.productos.find(x => x.id === id);
  return p ? p.nombre : `#${id}`;
};
const getLoteNombre = (id) => {
  const l = lotesStore.lotes.find(x => x.id === id);
  return l ? l.codigoLote : `#${id}`;
};
const filtered = computed(() => {
  let r = movimientosStore.movimientos;
  if (filterProducto.value) r = r.filter(i => i.productoId === filterProducto.value);
  if (filterTipo.value) r = r.filter(i => i.tipoMovimiento === filterTipo.value);
  if (filterDesde.value) {
    const d = formatDateToString(filterDesde.value);
    r = r.filter(i => i.fecha >= d);
  }
  if (filterHasta.value) {
    const d = formatDateToString(filterHasta.value);
    r = r.filter(i => i.fecha <= d);
  }
  return r;
});
onMounted(async () => {
  await Promise.all([movimientosStore.fetchAll(), productosStore.fetchAll(), lotesStore.fetchAll()]);
});
</script>