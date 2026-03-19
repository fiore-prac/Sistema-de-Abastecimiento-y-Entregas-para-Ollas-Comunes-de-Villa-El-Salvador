<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">Solicitudes de
        Abastecimiento</h1>
        <p class="text-surface-500">Gestión de solicitudes de ollas comunes</p></div>
      <router-link :to="{ name: 'solicitud-create' }">
        <Button label="Nueva solicitud" icon="pi pi-plus"/>
      </router-link>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-4">
      <div class="flex flex-col md:flex-row gap-3 flex-wrap">
        <IconField class="w-full md:w-80">
          <InputIcon class="pi pi-search"/>
          <InputText v-model="search" placeholder="Buscar por código o nombre de olla" class="w-full"/>
        </IconField>
        <Select v-model="filterEstado" :options="ESTADOS_SOLICITUD" placeholder="Estado" showClear
                class="w-full md:w-40"/>
        <Select v-model="filterPrioridad" :options="PRIORIDADES" placeholder="Prioridad" showClear
                class="w-full md:w-36"/>
        <Select v-model="filterSector" :options="SECTORES" placeholder="Sector" showClear class="w-full md:w-40"/>
      </div>
      <DataTable :value="filtered" :paginator="true" :rows="10" stripedRows :loading="solicitudesStore.loading"
                 dataKey="id">
        <template #empty>
          <EmptyState message="Sin solicitudes."/>
        </template>
        <Column field="codigo" header="Código" sortable>
          <template #body="{ data }"><span class="font-medium text-surface-900">{{ data.codigo }}</span></template>
        </Column>
        <Column header="Olla comun" sortable>
          <template #body="{ data }"><span>{{ getOllaNombre(data.ollaId) }}</span></template>
        </Column>
        <Column field="periodo" header="Periodo" sortable/>
        <Column field="prioridad" header="Prioridad" sortable>
          <template #body="{ data }">
            <Tag :value="data.prioridad"
                 :severity="data.prioridad === 'Urgente' ? 'danger' : data.prioridad === 'Alta' ? 'warn' : 'info'"/>
          </template>
        </Column>
        <Column field="estado" header="Estado" sortable>
          <template #body="{ data }">
            <Tag :value="data.estado" :severity="getEstadoSev(data.estado)"/>
          </template>
        </Column>
        <Column field="fechaSolicitud" header="Fecha" sortable>
          <template #body="{ data }"><span class="text-sm">{{ formatDateDisplay(data.fechaSolicitud) }}</span>
          </template>
        </Column>
        <Column field="fechaLimiteRevision" header="Límite" sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-2"><span class="text-sm">{{
                formatDateDisplay(data.fechaLimiteRevision)
              }}</span>
              <Tag v-if="isVencida(data)" value="Vencida" severity="danger" class="text-xs!"/>
            </div>
          </template>
        </Column>
        <Column header="Items">
          <template #body="{ data }"><span>{{ data.detalles ? data.detalles.length : 0 }}</span></template>
        </Column>
        <Column header="Acciones" class="min-w-36">
          <template #body="{ data }">
            <div class="flex gap-1">
              <router-link :to="{ name: 'solicitud-detail', params: { id: data.id } }">
                <Button icon="pi pi-eye" severity="info" text rounded size="small"/>
              </router-link>
              <router-link v-if="['Borrador', 'Observada'].includes(data.estado)"
                           :to="{ name: 'solicitud-edit', params: { id: data.id } }">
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
import {useSolicitudesStore} from '@/stores/solicitudes.store.js';
import {useOllasStore} from '@/stores/ollas.store.js';
import {ESTADOS_SOLICITUD, PRIORIDADES} from '@/models/solicitud-abastecimiento.model.js';
import {SECTORES} from '@/models/olla-comun.model.js';
import {formatDateDisplay, isDatePassed} from '@/utils/fechas.util.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const confirm = useConfirm();
const toast = useToast();
const solicitudesStore = useSolicitudesStore();
const ollasStore = useOllasStore();
const search = ref('');
const filterEstado = ref(null);
const filterPrioridad = ref(null);
const filterSector = ref(null);
const getOllaNombre = (id) => {
  const o = ollasStore.ollas.find(x => x.id === id);
  return o ? o.nombre : `#${id}`;
};
const getOllaSector = (id) => {
  const o = ollasStore.ollas.find(x => x.id === id);
  return o ? o.sector : '';
};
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
const isVencida = (s) => !['Entregada', 'Cancelada'].includes(s.estado) && isDatePassed(s.fechaLimiteRevision);

const filtered = computed(() => {
  let r = solicitudesStore.solicitudes;
  const q = search.value.trim().toLowerCase();
  if (q) r = r.filter(i => i.codigo.toLowerCase().includes(q) || getOllaNombre(i.ollaId).toLowerCase().includes(q));
  if (filterEstado.value) r = r.filter(i => i.estado === filterEstado.value);
  if (filterPrioridad.value) r = r.filter(i => i.prioridad === filterPrioridad.value);
  if (filterSector.value) r = r.filter(i => getOllaSector(i.ollaId) === filterSector.value);
  return r;
});

const confirmDelete = (item) => {
  confirm.require({
    message: `¿Eliminar ${item.codigo}?`,
    header: 'Confirmar',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Eliminar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await solicitudesStore.eliminar(item.id);
        toast.add({severity: 'success', summary: 'Eliminado', life: 3000});
      } catch {
        toast.add({severity: 'error', summary: 'Error', life: 3000});
      }
    }
  });
};

onMounted(async () => {
  await Promise.all([solicitudesStore.fetchAll(), ollasStore.fetchAll()]);
});
</script>