<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">Ollas Comunes</h1>
        <p class="text-surface-500">Gestión de ollas comunes registradas</p></div>
      <router-link :to="{ name: 'olla-create' }">
        <Button label="Nueva olla" icon="pi pi-plus"/>
      </router-link>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
      <div class="flex flex-col md:flex-row gap-3">
        <IconField class="w-full md:w-80">
          <InputIcon class="pi pi-search"/>
          <InputText v-model="search" placeholder="Buscar por código, nombre o responsable" class="w-full"/>
        </IconField>
        <Select v-model="filterSector" :options="SECTORES" placeholder="Sector" showClear class="w-full md:w-48"/>
        <Select v-model="filterEstado" :options="ESTADOS_OLLA" placeholder="Estado" showClear class="w-full md:w-48"/>
      </div>
      <DataTable :value="filtered" :paginator="true" :rows="10" :rowsPerPageOptions="[5, 10, 20]" stripedRows
                 :loading="store.loading" dataKey="id">
        <template #empty>
          <EmptyState message="Sin ollas comunes registradas."/>
        </template>
        <Column field="codigo" header="Código" sortable>
          <template #body="{ data }"><span class="font-medium text-surface-900">{{ data.codigo }}</span></template>
        </Column>
        <Column field="nombre" header="Nombre" sortable/>
        <Column field="sector" header="Sector" sortable/>
        <Column field="responsable" header="Responsable" sortable/>
        <Column field="personasAtendidas" header="Personas" sortable/>
        <Column field="estado" header="Estado" sortable>
          <template #body="{ data }">
            <Tag :value="data.estado"
                 :severity="data.estado === 'Activa' ? 'success' : data.estado === 'Suspendida' ? 'danger' : 'secondary'"/>
          </template>
        </Column>
        <Column header="Acciones" class="min-w-36">
          <template #body="{ data }">
            <div class="flex gap-1">
              <router-link :to="{ name: 'olla-detail', params: { id: data.id } }">
                <Button icon="pi pi-eye" severity="info" text rounded size="small"/>
              </router-link>
              <router-link :to="{ name: 'olla-edit', params: { id: data.id } }">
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
import {useOllasStore} from '@/stores/ollas.store.js';
import {SECTORES, ESTADOS_OLLA} from '@/models/olla-comun.model.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const confirm = useConfirm();
const toast = useToast();
const store = useOllasStore();
const search = ref('');
const filterSector = ref(null);
const filterEstado = ref(null);

const filtered = computed(() => {
  let r = store.ollas;
  const q = search.value.trim().toLowerCase();
  if (q) r = r.filter(i => i.codigo.toLowerCase().includes(q) || i.nombre.toLowerCase().includes(q) || i.responsable.toLowerCase().includes(q));
  if (filterSector.value) r = r.filter(i => i.sector === filterSector.value);
  if (filterEstado.value) r = r.filter(i => i.estado === filterEstado.value);
  return r;
});

const confirmDelete = (item) => {
  confirm.require({
    message: `¿Eliminar ${item.codigo}?`, header: 'Confirmar', icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Cancelar', acceptLabel: 'Eliminar', acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await store.eliminar(item.id);
        toast.add({severity: 'success', summary: 'Eliminado', detail: `${item.codigo} eliminado`, life: 3000});
      } catch {
        toast.add({severity: 'error', summary: 'Error', life: 3000});
      }
    },
  });
};

onMounted(() => store.fetchAll());
</script>