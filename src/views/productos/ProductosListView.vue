<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">Productos</h1>
        <p class="text-surface-500">Gestión de productos del almacén</p></div>
      <router-link :to="{ name: 'producto-create' }">
        <Button label="Nuevo producto" icon="pi pi-plus"/>
      </router-link>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
      <div class="flex flex-col md:flex-row gap-3">
        <IconField class="w-full md:w-80">
          <InputIcon class="pi pi-search"/>
          <InputText v-model="search" placeholder="Buscar por SKU o nombre" class="w-full"/>
        </IconField>
        <Select v-model="filterCat" :options="CATEGORIAS" placeholder="Categoría" showClear class="w-full md:w-48"/>
        <Select v-model="filterPerecible"
                :options="[{ label: 'Perecible', value: true }, { label: 'No perecible', value: false }]"
                optionLabel="label" optionValue="value" placeholder="Perecible" showClear class="w-full md:w-48"/>
      </div>
      <DataTable :value="filtered" :paginator="true" :rows="10" stripedRows :loading="productosStore.loading"
                 dataKey="id">
        <template #empty>
          <EmptyState message="Sin productos."/>
        </template>
        <Column field="sku" header="SKU" sortable>
          <template #body="{ data }"><span class="font-medium text-surface-900">{{ data.sku }}</span></template>
        </Column>
        <Column field="nombre" header="Nombre" sortable/>
        <Column field="categoria" header="Categoría" sortable>
          <template #body="{ data }">
            <Tag :value="data.categoria" severity="info"/>
          </template>
        </Column>
        <Column field="unidadMedida" header="Unidad" sortable/>
        <Column field="stockMinimo" header="Stock mín." sortable/>
        <Column header="Stock disp." sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-2"><span
                :class="lotesStore.getStock(data.id) < data.stockMinimo ? 'text-red-600 font-semibold' : 'text-surface-900'">{{
                lotesStore.getStock(data.id)
              }}</span>
              <Tag v-if="lotesStore.getStock(data.id) < data.stockMinimo" value="Bajo" severity="danger"
                   class="text-xs!"/>
            </div>
          </template>
        </Column>
        <Column field="perecible" header="Perec." sortable>
          <template #body="{ data }"><i
              :class="data.perecible ? 'pi pi-check text-green-600' : 'pi pi-times text-surface-400'"/></template>
        </Column>
        <Column field="activo" header="Activo">
          <template #body="{ data }">
            <Tag :value="data.activo ? 'Sí' : 'No'" :severity="data.activo ? 'success' : 'danger'"/>
          </template>
        </Column>
        <Column header="Acciones" class="min-w-36">
          <template #body="{ data }">
            <div class="flex gap-1">
              <router-link :to="{ name: 'producto-detail', params: { id: data.id } }">
                <Button icon="pi pi-eye" severity="info" text rounded size="small"/>
              </router-link>
              <router-link :to="{ name: 'producto-edit', params: { id: data.id } }">
                <Button icon="pi pi-pencil" severity="warn" text rounded size="small"/>
              </router-link>
              <Button icon="pi pi-trash" severity="danger" text rounded size="small" @click="confirmDelete(data)"/>
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
<script setup>
import {ref, computed, onMounted} from 'vue';
import {useConfirm} from 'primevue/useconfirm';
import {useToast} from 'primevue/usetoast';
import Column from 'primevue/column';
import {useProductosStore} from '@/stores/productos.store.js';
import {useLotesStore} from '@/stores/lotes.store.js';
import {CATEGORIAS} from '@/models/producto.model.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const confirm = useConfirm();
const toast = useToast();
const productosStore = useProductosStore();
const lotesStore = useLotesStore();
const search = ref('');
const filterCat = ref(null);
const filterPerecible = ref(null);

const filtered = computed(() => {
  let r = productosStore.productos;
  const q = search.value.trim().toLowerCase();
  if (q) r = r.filter(i => i.sku.toLowerCase().includes(q) || i.nombre.toLowerCase().includes(q));
  if (filterCat.value) r = r.filter(i => i.categoria === filterCat.value);
  if (filterPerecible.value !== null && filterPerecible.value !== undefined) r = r.filter(i => i.perecible === filterPerecible.value);
  return r;
});

const confirmDelete = (item) => {
  confirm.require({
    message: `¿Eliminar ${item.sku}?`,
    header: 'Confirmar',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Eliminar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await productosStore.eliminar(item.id);
        toast.add({severity: 'success', summary: 'Eliminado', life: 3000});
      } catch {
        toast.add({severity: 'error', summary: 'Error', life: 3000});
      }
    }
  });
};

onMounted(async () => {
  await Promise.all([productosStore.fetchAll(), lotesStore.fetchAll()]);
});
</script>