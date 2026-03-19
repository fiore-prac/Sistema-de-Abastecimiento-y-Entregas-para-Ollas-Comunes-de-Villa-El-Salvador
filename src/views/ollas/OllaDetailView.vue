<template>
  <div class="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'ollas-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1 flex-1">
        <div class="flex items-center gap-3"><h1 class="text-2xl font-semibold text-surface-900">{{ olla.codigo }}</h1>
          <Tag :value="olla.estado"
               :severity="olla.estado === 'Activa' ? 'success' : olla.estado === 'Suspendida' ? 'danger' : 'secondary'"/>
        </div>
        <p class="text-surface-500">{{ olla.nombre }}</p></div>
      <router-link :to="{ name: 'olla-edit', params: { id: olla.id } }">
        <Button label="Editar" icon="pi pi-pencil" severity="secondary" outlined size="small"/>
      </router-link>
    </div>
    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner/>
    </div>
    <template v-else>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Sector</span><span
              class="text-sm text-surface-900 font-medium">{{ olla.sector }}</span></div>
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Dirección</span><span
              class="text-sm text-surface-900">{{ olla.direccion }}</span></div>
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Responsable</span><span
              class="text-sm text-surface-900">{{ olla.responsable }}</span></div>
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Contacto</span><span
              class="text-sm text-surface-900">{{ olla.contacto }}</span></div>
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Personas atendidas</span><span
              class="text-sm text-surface-900 font-medium">{{ olla.personasAtendidas }}</span></div>
          <div class="flex flex-col gap-1"><span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Fecha registro</span><span
              class="text-sm text-surface-900">{{ formatDateDisplay(olla.fechaRegistro) }}</span></div>
        </div>
      </div>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <h3 class="text-lg font-medium text-surface-900 mb-4">Solicitudes de esta olla</h3>
        <DataTable :value="solicitudesOlla" stripedRows dataKey="id">
          <template #empty>
            <EmptyState message="Sin solicitudes."/>
          </template>
          <Column field="codigo" header="Código"/>
          <Column field="periodo" header="Periodo"/>
          <Column field="prioridad" header="Prioridad">
            <template #body="{ data }">
              <Tag :value="data.prioridad"
                   :severity="data.prioridad === 'Urgente' ? 'danger' : data.prioridad === 'Alta' ? 'warn' : 'info'"/>
            </template>
          </Column>
          <Column field="estado" header="Estado">
            <template #body="{ data }">
              <Tag :value="data.estado" :severity="getEstadoSev(data.estado)"/>
            </template>
          </Column>
          <Column header="">
            <template #body="{ data }">
              <router-link :to="{ name: 'solicitud-detail', params: { id: data.id } }">
                <Button icon="pi pi-eye" text rounded size="small"/>
              </router-link>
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
import {useToast} from 'primevue/usetoast';
import Column from 'primevue/column';
import {useOllasStore} from '@/stores/ollas.store.js';
import {useSolicitudesStore} from '@/stores/solicitudes.store.js';
import {formatDateDisplay} from '@/utils/fechas.util.js';
import EmptyState from '@/components/shared/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const ollasStore = useOllasStore();
const solicitudesStore = useSolicitudesStore();
const olla = ref({});
const loading = ref(true);
const solicitudesOlla = computed(() => solicitudesStore.solicitudes.filter(s => s.ollaId === olla.value.id));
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

onMounted(async () => {
  try {
    olla.value = await ollasStore.getById(route.params.id);
    await solicitudesStore.fetchAll();
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
    router.push({name: 'ollas-list'});
  } finally {
    loading.value = false;
  }
});
</script>