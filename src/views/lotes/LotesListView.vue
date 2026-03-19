<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">Lotes de Ingreso</h1><p class="text-surface-500">Control de lotes en almacén</p></div>
      <router-link :to="{ name: 'lote-create' }"><Button label="Nuevo lote" icon="pi pi-plus" /></router-link>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
      <div class="flex flex-col md:flex-row gap-3">
        <IconField class="w-full md:w-80"><InputIcon class="pi pi-search" /><InputText v-model="search" placeholder="Buscar por código o proveedor" class="w-full" /></IconField>
        <Select v-model="filterProducto" :options="productosOpts" optionLabel="label" optionValue="value" placeholder="Producto" showClear class="w-full md:w-52" />
        <Select v-model="filterEstado" :options="ESTADOS_LOTE" placeholder="Estado" showClear class="w-full md:w-40" />
        <div class="flex items-center gap-2"><Checkbox v-model="filterPorVencer" :binary="true" inputId="porVencer" /><label for="porVencer" class="text-sm text-surface-700">Por vencer (15d)</label></div>
      </div>
      <DataTable :value="filtered" :paginator="true" :rows="10" stripedRows :loading="lotesStore.loading" dataKey="id">
        <template #empty><EmptyState message="Sin lotes." /></template>
        <Column field="codigoLote" header="Lote" sortable><template #body="{ data }"><span class="font-medium text-surface-900">{{ data.codigoLote }}</span></template></Column>
        <Column header="Producto" sortable><template #body="{ data }"><span>{{ getProductoNombre(data.productoId) }}</span></template></Column>
        <Column field="proveedor" header="Proveedor" sortable />
        <Column field="fechaIngreso" header="Ingreso" sortable><template #body="{ data }"><span class="text-sm">{{ formatDateDisplay(data.fechaIngreso) }}</span></template></Column>
        <Column field="fechaVencimiento" header="Vencimiento" sortable><template #body="{ data }"><div class="flex items-center gap-2"><span class="text-sm">{{ data.fechaVencimiento ? formatDateDisplay(data.fechaVencimiento) : '—' }}</span><Tag v-if="isWithinDays(data.fechaVencimiento, 15) && data.estado === 'Disponible'" value="Próximo" severity="warn" class="text-xs!" /><Tag v-if="isDatePassed(data.fechaVencimiento)" value="Vencido" severity="danger" class="text-xs!" /></div></template></Column>
        <Column field="cantidadIngresada" header="Ingresada" sortable />
        <Column field="cantidadDisponible" header="Disponible" sortable />
        <Column field="estado" header="Estado" sortable><template #body="{ data }"><Tag :value="data.estado" :severity="data.estado === 'Disponible' ? 'success' : data.estado === 'Agotado' ? 'danger' : 'warn'" /></template></Column>
        <Column header="Acciones" class="min-w-36"><template #body="{ data }"><div class="flex gap-1">
          <router-link :to="{ name: 'lote-detail', params: { id: data.id } }"><Button icon="pi pi-eye" severity="info" text rounded size="small" /></router-link>
          <router-link :to="{ name: 'lote-edit', params: { id: data.id } }"><Button icon="pi pi-pencil" severity="warn" text rounded size="small" /></router-link>
          <Button icon="pi pi-trash" severity="danger" text rounded size="small" @click="confirmDelete(data)" />
        </div></template></Column>
      </DataTable>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import Column from 'primevue/column';
import { useLotesStore } from '@/stores/lotes.store.js';
import { useProductosStore } from '@/stores/productos.store.js';
import { ESTADOS_LOTE } from '@/models/lote-ingreso.model.js';
import { formatDateDisplay, isDatePassed, isWithinDays } from '@/utils/fechas.util.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const confirm = useConfirm(); const toast = useToast();
const lotesStore = useLotesStore(); const productosStore = useProductosStore();
const search = ref(''); const filterProducto = ref(null); const filterEstado = ref(null); const filterPorVencer = ref(false);
const productosOpts = computed(() => productosStore.productos.map(p => ({ label: `${p.sku} - ${p.nombre}`, value: p.id })));
const getProductoNombre = (id) => { const p = productosStore.productos.find(x => x.id === id); return p ? p.nombre : `#${id}`; };

const filtered = computed(() => {
  let r = lotesStore.lotes; const q = search.value.trim().toLowerCase();
  if (q) r = r.filter(i => i.codigoLote.toLowerCase().includes(q) || i.proveedor.toLowerCase().includes(q));
  if (filterProducto.value) r = r.filter(i => i.productoId === filterProducto.value);
  if (filterEstado.value) r = r.filter(i => i.estado === filterEstado.value);
  if (filterPorVencer.value) r = r.filter(i => i.estado === 'Disponible' && isWithinDays(i.fechaVencimiento, 15));
  return r;
});

const confirmDelete = (item) => { confirm.require({ message: `¿Eliminar ${item.codigoLote}?`, header: 'Confirmar', icon: 'pi pi-exclamation-triangle', acceptLabel: 'Eliminar', rejectLabel: 'Cancelar', acceptClass: 'p-button-danger', accept: async () => { try { await lotesStore.eliminar(item.id); toast.add({ severity: 'success', summary: 'Eliminado', life: 3000 }); } catch { toast.add({ severity: 'error', summary: 'Error', life: 3000 }); } } }); };

onMounted(async () => { await Promise.all([lotesStore.fetchAll(), productosStore.fetchAll()]); });
</script>