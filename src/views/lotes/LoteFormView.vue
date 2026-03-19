<template>
  <div class="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'lotes-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">
        {{ isEdit ? 'Editar lote' : 'Nuevo lote' }}</h1></div>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-6">
      <Fluid>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Producto *</label><Select
              v-model="form.productoId" :options="productosOpts" optionLabel="label" optionValue="value"
              placeholder="Seleccionar" :invalid="!!errors.productoId"/><small v-if="errors.productoId"
                                                                               class="text-red-500">{{
              errors.productoId
            }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Proveedor *</label>
            <InputText v-model="form.proveedor" :invalid="!!errors.proveedor"/>
            <small v-if="errors.proveedor" class="text-red-500">{{ errors.proveedor }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Fecha ingreso *</label>
            <DatePicker v-model="form.fechaIngreso" dateFormat="dd/mm/yy" showIcon :invalid="!!errors.fechaIngreso"/>
            <small v-if="errors.fechaIngreso" class="text-red-500">{{ errors.fechaIngreso }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Fecha vencimiento
            {{ productoPerecible ? '*' : '' }}</label>
            <DatePicker v-model="form.fechaVencimiento" dateFormat="dd/mm/yy" showIcon
                        :invalid="!!errors.fechaVencimiento"/>
            <small v-if="errors.fechaVencimiento" class="text-red-500">{{ errors.fechaVencimiento }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Cantidad ingresada
            *</label>
            <InputNumber v-model="form.cantidadIngresada" :min="1" :invalid="!!errors.cantidadIngresada"/>
            <small v-if="errors.cantidadIngresada" class="text-red-500">{{ errors.cantidadIngresada }}</small></div>
          <div v-if="isEdit" class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Cantidad
            disponible *</label>
            <InputNumber v-model="form.cantidadDisponible" :min="0" :invalid="!!errors.cantidadDisponible"/>
            <small v-if="errors.cantidadDisponible" class="text-red-500">{{ errors.cantidadDisponible }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Costo unitario</label>
            <InputNumber v-model="form.costoUnitario" :min="0" mode="currency" currency="PEN" locale="es-PE"/>
          </div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Estado *</label><Select
              v-model="form.estado" :options="ESTADOS_LOTE" :invalid="!!errors.estado"/><small v-if="errors.estado"
                                                                                               class="text-red-500">{{
              errors.estado
            }}</small></div>
        </div>
      </Fluid>
      <div class="flex justify-end gap-3 pt-2 border-t border-surface-200">
        <router-link :to="{ name: 'lotes-list' }">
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
import {useLotesStore} from '@/stores/lotes.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {ESTADOS_LOTE} from '@/models/lote-ingreso.model.js';
import {validateLote, hasErrors} from '@/utils/validators.util.js';
import {formatDateToString, parseDateFromString} from '@/utils/fechas.util.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const lotesStore = useLotesStore();
const productosStore = useProductosStore();
const isEdit = computed(() => !!route.params.id);
const saving = ref(false);
const productosOpts = computed(() => productosStore.productos.map(p => ({
  label: `${p.sku} - ${p.nombre}`,
  value: p.id
})));
const productoPerecible = computed(() => {
  const p = productosStore.productos.find(x => x.id === form.productoId);
  return p ? p.perecible : false;
});
const form = reactive({
  codigoLote: '',
  productoId: null,
  fechaIngreso: null,
  fechaVencimiento: null,
  cantidadIngresada: null,
  cantidadDisponible: null,
  proveedor: '',
  costoUnitario: null,
  estado: 'Disponible'
});
const errors = reactive({});

const handleSubmit = async () => {
  Object.keys(errors).forEach(k => delete errors[k]);
  Object.assign(errors, validateLote(form, productoPerecible.value));
  if (hasErrors(errors)) return;
  saving.value = true;
  try {
    const payload = {
      productoId: form.productoId,
      fechaIngreso: formatDateToString(form.fechaIngreso),
      fechaVencimiento: form.fechaVencimiento ? formatDateToString(form.fechaVencimiento) : '',
      cantidadIngresada: form.cantidadIngresada,
      cantidadDisponible: isEdit.value ? form.cantidadDisponible : form.cantidadIngresada,
      proveedor: form.proveedor.trim(),
      costoUnitario: form.costoUnitario || 0,
      estado: form.estado
    };
    if (isEdit.value) {
      payload.codigoLote = form.codigoLote;
      await lotesStore.actualizar(route.params.id, payload);
      toast.add({severity: 'success', summary: 'Actualizado', life: 3000});
    } else {
      await lotesStore.crear(payload);
      toast.add({severity: 'success', summary: 'Lote creado con movimiento de ingreso', life: 3000});
    }
    router.push({name: 'lotes-list'});
  } catch {
    toast.add({severity: 'error', summary: 'Error', life: 3000});
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  await productosStore.fetchAll();
  if (!isEdit.value) return;
  try {
    const d = await lotesStore.getById(route.params.id);
    Object.assign(form, {
      ...d,
      fechaIngreso: parseDateFromString(d.fechaIngreso),
      fechaVencimiento: d.fechaVencimiento ? parseDateFromString(d.fechaVencimiento) : null
    });
  } catch {
    router.push({name: 'lotes-list'});
  }
});
</script>