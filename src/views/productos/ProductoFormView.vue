<template>
  <div class="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'productos-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded/>
      </router-link>
      <div class="flex flex-col gap-1"><h1 class="text-2xl font-semibold text-surface-900">
        {{ isEdit ? 'Editar producto' : 'Nuevo producto' }}</h1></div>
    </div>
    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-6">
      <Fluid>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Nombre *</label>
            <InputText v-model="form.nombre" :invalid="!!errors.nombre"/>
            <small v-if="errors.nombre" class="text-red-500">{{ errors.nombre }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Categoría
            *</label><Select v-model="form.categoria" :options="CATEGORIAS" :invalid="!!errors.categoria"/><small
              v-if="errors.categoria" class="text-red-500">{{ errors.categoria }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Unidad medida
            *</label><Select v-model="form.unidadMedida" :options="UNIDADES_MEDIDA"
                             :invalid="!!errors.unidadMedida"/><small v-if="errors.unidadMedida" class="text-red-500">{{
              errors.unidadMedida
            }}</small></div>
          <div class="flex flex-col gap-2"><label class="text-sm font-medium text-surface-700">Stock mínimo *</label>
            <InputNumber v-model="form.stockMinimo" :min="0" :invalid="!!errors.stockMinimo"/>
            <small v-if="errors.stockMinimo" class="text-red-500">{{ errors.stockMinimo }}</small></div>
          <div class="flex items-center gap-3">
            <Checkbox v-model="form.perecible" :binary="true" inputId="perecible"/>
            <label for="perecible" class="text-sm font-medium text-surface-700">Perecible</label></div>
          <div class="flex items-center gap-3">
            <Checkbox v-model="form.activo" :binary="true" inputId="activo"/>
            <label for="activo" class="text-sm font-medium text-surface-700">Activo</label></div>
        </div>
      </Fluid>
      <div class="flex justify-end gap-3 pt-2 border-t border-surface-200">
        <router-link :to="{ name: 'productos-list' }">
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
import {useProductosStore} from '@/stores/productos.store.js';
import {CATEGORIAS, UNIDADES_MEDIDA} from '@/models/producto.model.js';
import {validateProducto, hasErrors} from '@/utils/validators.util.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const store = useProductosStore();
const isEdit = computed(() => !!route.params.id);
const saving = ref(false);
const form = reactive({
  sku: '',
  nombre: '',
  categoria: '',
  unidadMedida: '',
  stockMinimo: 0,
  perecible: false,
  activo: true
});
const errors = reactive({});

const handleSubmit = async () => {
  Object.keys(errors).forEach(k => delete errors[k]);
  Object.assign(errors, validateProducto(form));
  if (hasErrors(errors)) return;
  saving.value = true;
  try {
    const p = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      unidadMedida: form.unidadMedida,
      stockMinimo: form.stockMinimo,
      perecible: form.perecible,
      activo: form.activo
    };
    if (isEdit.value) {
      p.sku = form.sku;
      await store.actualizar(route.params.id, p);
      toast.add({severity: 'success', summary: 'Actualizado', life: 3000});
    } else {
      await store.crear(p);
      toast.add({severity: 'success', summary: 'Registrado', life: 3000});
    }
    router.push({name: 'productos-list'});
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
    Object.assign(form, d);
  } catch {
    router.push({name: 'productos-list'});
  }
});
</script>