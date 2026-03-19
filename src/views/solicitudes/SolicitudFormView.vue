<template>
  <div class="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'solicitudes-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">
        {{ isEdit ? 'Editar solicitud' : 'Nueva solicitud' }}</h1></div>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-6">
      <Fluid>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Olla comun
            *</label><Select v-model="form.ollaId" :options="ollasOpts" optionLabel="label" optionValue="value"
                             placeholder="Seleccionar" :invalid="!!errors.ollaId" :disabled="isEdit"/><small
              v-if="errors.ollaId" class="text-red-500">{{ errors.ollaId }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Periodo *</label>
            <InputText v-model="form.periodo" placeholder="YYYY-MM" :invalid="!!errors.periodo"/>
            <small v-if="errors.periodo" class="text-red-500">{{ errors.periodo }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Fecha solicitud *</label>
            <DatePicker v-model="form.fechaSolicitud" dateFormat="dd/mm/yy" showIcon
                        :invalid="!!errors.fechaSolicitud"/>
            <small v-if="errors.fechaSolicitud" class="text-red-500">{{ errors.fechaSolicitud }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Prioridad
            *</label><Select v-model="form.prioridad" :options="PRIORIDADES" :invalid="!!errors.prioridad"/><small
              v-if="errors.prioridad" class="text-red-500">{{ errors.prioridad }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Estado</label><Select
              v-model="form.estado" :options="['Borrador', 'Enviada']"/></div>
          <div class="flex flex-col gap-2 md:col-span-2"><label
              class="text-sm font-medium text-surface-700">Comentario</label><Textarea
              v-model="form.comentarioSolicitud" rows="2" :maxlength="200"/></div>
        </div>
      </Fluid>
      <div class="border-t border-surface-200 pt-4">
        <div class="flex items-center justify-between mb-4"><h3 class="text-lg font-medium text-surface-900">Detalle de
          productos</h3>
          <Button label="Agregar item" icon="pi pi-plus" size="small" severity="secondary" outlined @click="addItem"/>
        </div>
        <small v-if="errors.detalles" class="text-red-500 mb-2 block">{{ errors.detalles }}</small>
        <div v-for="(item, idx) in form.detalles" :key="idx"
             class="flex flex-col md:flex-row gap-3 items-start mb-3 p-3 bg-surface-50 rounded-xl border border-surface-100">
          <div class="flex flex-col gap-1 flex-1"><label class="text-xs text-surface-500">Producto *</label><Select
              v-model="item.productoId" :options="productosOpts" optionLabel="label" optionValue="value"
              placeholder="Seleccionar" class="w-full"/></div>
          <div class="flex flex-col gap-1 w-32"><label class="text-xs text-surface-500">Cant. solicitada *</label>
            <InputNumber v-model="item.cantidadSolicitada" :min="1" class="w-full"/>
          </div>
          <div class="flex flex-col gap-1 w-32"><label class="text-xs text-surface-500">Cant. aprobada</label>
            <InputNumber v-model="item.cantidadAprobada" :min="0" class="w-full"/>
          </div>
          <div class="flex flex-col gap-1 flex-1"><label class="text-xs text-surface-500">Comentario</label>
            <InputText v-model="item.comentarioItem" class="w-full"/>
          </div>
          <Button icon="pi pi-trash" severity="danger" text rounded size="small" class="mt-5"
                  @click="form.detalles.splice(idx, 1)"/>
        </div>
      </div>
      <div class="flex justify-end gap-3 pt-2 border-t border-surface-200">
        <router-link :to="{ name: 'solicitudes-list' }">
          <Button label="Cancelar" severity="secondary" outlined/>
        </router-link>
        <Button :label="isEdit ? 'Actualizar' : 'Guardar'" icon="pi pi-check" :loading="saving" @click="handleSubmit"/>
      </div>
    </div>
  </div>
</template>
<script setup>
import {ref, reactive, computed, onMounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {useToast} from 'primevue/usetoast';
import {useSolicitudesStore} from '@/stores/solicitudes.store.js';
import {useOllasStore} from '@/stores/ollas.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {PRIORIDADES, createDetalle} from '@/models/solicitud-abastecimiento.model.js';
import {validateSolicitud, hasErrors} from '@/utils/validators.util.js';
import {formatDateToString, parseDateFromString} from '@/utils/fechas.util.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const solicitudesStore = useSolicitudesStore();
const ollasStore = useOllasStore();
const productosStore = useProductosStore();
const isEdit = computed(() => !!route.params.id);
const saving = ref(false);
const ollasOpts = computed(() => ollasStore.ollas.filter(o => o.estado === 'Activa').map(o => ({
  label: `${o.codigo} - ${o.nombre}`,
  value: o.id
})));
const productosOpts = computed(() => productosStore.productos.filter(p => p.activo).map(p => ({
  label: `${p.sku} - ${p.nombre}`,
  value: p.id
})));
const form = reactive({
  codigo: '',
  ollaId: null,
  fechaSolicitud: null,
  periodo: '',
  prioridad: '',
  estado: 'Borrador',
  comentarioSolicitud: '',
  comentarioRevision: '',
  detalles: []
});
const errors = reactive({});
const addItem = () => form.detalles.push(createDetalle());

const handleSubmit = async () => {
  Object.keys(errors).forEach(k => delete errors[k]);
  Object.assign(errors, validateSolicitud(form));
  if (hasErrors(errors)) return;
  saving.value = true;
  try {
    const fechaStr = formatDateToString(form.fechaSolicitud);
    const excludeId = isEdit.value ? Number(route.params.id) : null;
    if (await solicitudesStore.checkDuplicada(form.ollaId, form.periodo, excludeId)) {
      toast.add({
        severity: 'error',
        summary: 'Duplicada',
        detail: 'Ya existe solicitud para esta olla y periodo',
        life: 4000
      });
      saving.value = false;
      return;
    }
    const payload = {
      ollaId: form.ollaId,
      fechaSolicitud: fechaStr,
      periodo: form.periodo,
      prioridad: form.prioridad,
      estado: form.estado,
      comentarioSolicitud: form.comentarioSolicitud.trim(),
      comentarioRevision: form.comentarioRevision,
      detalles: form.detalles.map(d => ({
        productoId: d.productoId,
        cantidadSolicitada: d.cantidadSolicitada,
        cantidadAprobada: d.cantidadAprobada,
        comentarioItem: d.comentarioItem || ''
      }))
    };
    if (isEdit.value) {
      payload.codigo = form.codigo;
      await solicitudesStore.actualizar(route.params.id, payload);
      toast.add({severity: 'success', summary: 'Actualizado', life: 3000});
    } else {
      await solicitudesStore.crear(payload);
      toast.add({severity: 'success', summary: 'Registrado', life: 3000});
    }
    router.push({name: 'solicitudes-list'});
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  await Promise.all([ollasStore.fetchAll(), productosStore.fetchAll()]);
  if (!isEdit.value) {
    addItem();
    return;
  }
  try {
    const d = await solicitudesStore.getById(route.params.id);
    Object.assign(form, {...d, fechaSolicitud: parseDateFromString(d.fechaSolicitud)});
  } catch {
    router.push({name: 'solicitudes-list'});
  }
});
</script>