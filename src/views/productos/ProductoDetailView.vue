<template>
  <div class="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'productos-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1 flex-1">
        <div class="flex items-center gap-3"><h1 class="text-2xl font-semibold text-surface-900">{{ prod.sku }}</h1>
          <Tag :value="prod.activo ? 'Activo' : 'Inactivo'" :severity="prod.activo ? 'success' : 'danger'"/>
        </div>
        <p class="text-surface-500">{{ prod.nombre }}</p></div>
    </div>
    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner/>
    </div>
    <template v-else>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase">Categoría</span><span
              class="text-sm text-surface-900">{{ prod.categoria }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Unidad</span><span
              class="text-sm text-surface-900">{{ prod.unidadMedida }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Stock mínimo</span><span
              class="text-sm text-surface-900">{{ prod.stockMinimo }}</span></div>
          <div class="flex flex-col gap-1"><span
              class="text-xs font-medium text-surface-400 uppercase">Stock disponible</span><span
              class="text-sm font-semibold"
              :class="lotesStore.getStock(prod.id) < prod.stockMinimo ? 'text-red-600' : 'text-green-600'">{{
              lotesStore.getStock(prod.id)
            }}</span></div>
        </div>
      </div>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <h3 class="text-lg font-medium text-surface-900 mb-4">Lotes</h3>
        <DataTable :value="lotesProducto" stripedRows dataKey="id">
          <template #empty>
            <EmptyState message="Sin lotes."/>
          </template>
          <Column field="codigoLote" header="Lote"/>
          <Column field="proveedor" header="Proveedor"/>
          <Column field="cantidadIngresada" header="Ingresada"/>
          <Column field="cantidadDisponible" header="Disponible"/>
          <Column field="estado" header="Estado">
            <template #body="{ data }">
              <Tag :value="data.estado"
                   :severity="data.estado === 'Disponible' ? 'success' : data.estado === 'Agotado' ? 'danger' : 'warn'"/>
            </template>
          </Column>
        </DataTable>
      </div>
    </template>
  </div>
</template>
<script setup>
import {ref, computed, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import Column from 'primevue/column';
import {useProductosStore} from '@/stores/productos.store.js';
import {useLotesStore} from '@/stores/lotes.store.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const productosStore = useProductosStore();
const lotesStore = useLotesStore();
const prod = ref({});
const loading = ref(true);
const lotesProducto = computed(() => lotesStore.lotes.filter(l => l.productoId === prod.value.id));

onMounted(async () => {
  try {
    prod.value = await productosStore.getById(route.params.id);
    await lotesStore.fetchAll();
  } catch {
    router.push({name: 'productos-list'});
  } finally {
    loading.value = false;
  }
});
</script>