<template>
  <div class="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'ollas-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">
        {{ isEdit ? 'Editar olla comun' : 'Nueva olla comun' }}</h1>
        <p class="text-surface-500">{{ isEdit ? `Editando ${form.codigo}` : 'Registrar nueva olla comun' }}</p></div>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-6">
      <Fluid>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Nombre *</label>
            <InputText v-model="form.nombre" :invalid="!!errors.nombre"/>
            <small v-if="errors.nombre" class="text-red-500">{{ errors.nombre }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Sector *</label><Select
              v-model="form.sector" :options="SECTORES" placeholder="Seleccionar" :invalid="!!errors.sector"/><small
              v-if="errors.sector" class="text-red-500">{{ errors.sector }}</small></div>
          <div class="flex flex-col gap-2 md:col-span-2"><label class="text-sm font-medium text-surface-700">Dirección
            *</label>
            <InputText v-model="form.direccion" :invalid="!!errors.direccion"/>
            <small v-if="errors.direccion" class="text-red-500">{{ errors.direccion }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Responsable *</label>
            <InputText v-model="form.responsable" :invalid="!!errors.responsable"/>
            <small v-if="errors.responsable" class="text-red-500">{{ errors.responsable }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Contacto *</label>
            <InputText v-model="form.contacto" :invalid="!!errors.contacto"/>
            <small v-if="errors.contacto" class="text-red-500">{{ errors.contacto }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Personas atendidas
            *</label>
            <InputNumber v-model="form.personasAtendidas" :min="1" :invalid="!!errors.personasAtendidas"/>
            <small v-if="errors.personasAtendidas" class="text-red-500">{{ errors.personasAtendidas }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Estado *</label><Select
              v-model="form.estado" :options="ESTADOS_OLLA" :invalid="!!errors.estado"/><small v-if="errors.estado"
                                                                                               class="text-red-500">{{
              errors.estado
            }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Fecha registro *</label>
            <DatePicker v-model="form.fechaRegistro" dateFormat="dd/mm/yy" showIcon :invalid="!!errors.fechaRegistro"/>
            <small v-if="errors.fechaRegistro" class="text-red-500">{{ errors.fechaRegistro }}</small></div>
        </div>
      </Fluid>
      <div class="flex justify-end gap-3 pt-2 border-t border-surface-200">
        <router-link :to="{ name: 'ollas-list' }">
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
import {useOllasStore} from '@/stores/ollas.store.js';
import {SECTORES, ESTADOS_OLLA} from '@/models/olla-comun.model.js';
import {validateOlla, hasErrors} from '@/utils/validators.util.js';
import {formatDateToString, parseDateFromString} from '@/utils/fechas.util.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const store = useOllasStore();
const isEdit = computed(() => !!route.params.id);
const saving = ref(false);
const form = reactive({
  codigo: '',
  nombre: '',
  sector: '',
  direccion: '',
  responsable: '',
  contacto: '',
  personasAtendidas: null,
  estado: '',
  fechaRegistro: null
});
const errors = reactive({});

const handleSubmit = async () => {
  Object.keys(errors).forEach(k => delete errors[k]);
  Object.assign(errors, validateOlla(form));
  if (hasErrors(errors)) return;
  saving.value = true;
  try {
    const payload = {
      nombre: form.nombre.trim(),
      sector: form.sector,
      direccion: form.direccion.trim(),
      responsable: form.responsable.trim(),
      contacto: form.contacto.trim(),
      personasAtendidas: form.personasAtendidas,
      estado: form.estado,
      fechaRegistro: formatDateToString(form.fechaRegistro)
    };
    if (isEdit.value) {
      payload.codigo = form.codigo;
      await store.actualizar(route.params.id, payload);
      toast.add({severity: 'success', summary: 'Actualizado', life: 3000});
    } else {
      await store.crear(payload);
      toast.add({severity: 'success', summary: 'Registrado', life: 3000});
    }
    router.push({name: 'ollas-list'});
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  if (!isEdit.value) return;
  try {
    const d = await store.getById(route.params.id);
    Object.assign(form, {...d, fechaRegistro: parseDateFromString(d.fechaRegistro)});
  } catch {
    router.push({name: 'ollas-list'});
  }
});
</script>