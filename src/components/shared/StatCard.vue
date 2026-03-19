<template>
  <div :class="`p-4 ${bgColor} rounded-2xl border ${borderColor} flex flex-col gap-4`">
    <div class="flex justify-between items-start">
      <div :class="`flex justify-center items-center h-8 w-8 ${iconBg} rounded-lg`">
        <i :class="`${icon} text-surface-0 text-base! leading-none!`" />
      </div>
    </div>
    <div class="flex flex-col gap-1">
      <span :class="`${textColor} font-normal leading-tight text-sm`">{{ label }}</span>
      <div :class="`${valueColor} font-medium text-2xl! leading-tight!`">{{ value }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: String, default: 'pi pi-chart-bar' },
  bgColor: { type: String, default: 'bg-blue-50' },
  borderColor: { type: String, default: 'border-blue-200' },
  iconBg: { type: String, default: 'bg-blue-500' },
  textColor: { type: String, default: 'text-blue-700' },
  valueColor: { type: String, default: 'text-blue-900' },
});
</script>