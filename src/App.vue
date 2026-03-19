<template>
  <div class="min-h-screen bg-surface-50">
    <div class="bg-surface-0 border-b border-surface-200">
      <div class="max-w-7xl mx-auto px-6 py-3 flex items-center gap-6">
        <div class="flex items-center gap-3">
          <div class="flex justify-center items-center h-10 w-10 bg-primary rounded-lg">
            <i class="pi pi-warehouse text-surface-0 text-xl! leading-none!" />
          </div>
          <div class="flex flex-col">
            <span class="text-lg font-semibold text-surface-900 leading-tight">Ollas Comunes</span>
            <span class="text-xs text-surface-500 leading-tight">Sistema Abastecimiento</span>
          </div>
        </div>

        <a class="cursor-pointer block lg:hidden ml-auto text-surface-700" @click="menuOpen = !menuOpen">
          <i :class="menuOpen ? 'pi pi-times' : 'pi pi-bars'" class="text-xl! leading-normal!" />
        </a>

        <nav class="hidden lg:flex items-center gap-1 ml-auto">
          <router-link v-for="item in navItems" :key="item.to" :to="item.to">
            <Button :label="item.label" :icon="item.icon" text size="small"
                    :severity="$route.path.startsWith(item.to) ? 'primary' : 'secondary'" />
          </router-link>
        </nav>
      </div>

      <div v-if="menuOpen" class="lg:hidden border-t border-surface-200 px-6 py-3 flex flex-col gap-1">
        <router-link v-for="item in navItems" :key="item.to" :to="item.to" @click="menuOpen = false">
          <Button :label="item.label" :icon="item.icon" text size="small" class="w-full justify-start!"
                  :severity="$route.path.startsWith(item.to) ? 'primary' : 'secondary'" />
        </router-link>
      </div>
    </div>
    <Toast />
    <ConfirmDialog />
    <router-view />
  </div>
</template>

<script setup>
import { ref } from 'vue';

const menuOpen = ref(false);

const navItems = [
  { label: 'Dashboard', icon: 'pi pi-chart-bar', to: '/dashboard' },
  { label: 'Ollas', icon: 'pi pi-users', to: '/ollas' },
  { label: 'Productos', icon: 'pi pi-box', to: '/productos' },
  { label: 'Lotes', icon: 'pi pi-truck', to: '/lotes' },
  { label: 'Solicitudes', icon: 'pi pi-file-edit', to: '/solicitudes' },
  { label: 'Entregas', icon: 'pi pi-send', to: '/entregas' },
  { label: 'Movimientos', icon: 'pi pi-history', to: '/movimientos' },
];
</script>