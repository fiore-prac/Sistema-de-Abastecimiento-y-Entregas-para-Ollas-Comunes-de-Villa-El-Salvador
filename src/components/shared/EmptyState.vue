<template>
  <div class="bg-surface-0 rounded-2xl border border-surface-200 p-12 text-center flex flex-col items-center gap-3">
    <i :class="`${icon} text-4xl! text-surface-300`" />
    <span class="text-surface-500">{{ message }}</span>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  message: { type: String, default: 'Sin resultados.' },
  icon: { type: String, default: 'pi pi-inbox' },
});
</script>