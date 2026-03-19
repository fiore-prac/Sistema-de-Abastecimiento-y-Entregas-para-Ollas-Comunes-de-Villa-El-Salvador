<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-semibold text-surface-900">Dashboard</h1>
      <p class="text-surface-500">Indicadores generales del sistema de abastecimiento</p>
    </div>
    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner/>
    </div>
    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Ollas activas" :value="stats.ollasActivas" icon="pi pi-users" bgColor="bg-blue-50"
                  borderColor="border-blue-200" iconBg="bg-blue-500" textColor="text-blue-700"
                  valueColor="text-blue-900"/>
        <StatCard label="Personas atendidas" :value="stats.personasAtendidas" icon="pi pi-heart" bgColor="bg-green-50"
                  borderColor="border-green-200" iconBg="bg-green-500" textColor="text-green-700"
                  valueColor="text-green-900"/>
        <StatCard label="Solicitudes pendientes" :value="stats.solicitudesPendientes" icon="pi pi-clock"
                  bgColor="bg-orange-50" borderColor="border-orange-200" iconBg="bg-orange-500"
                  textColor="text-orange-700" valueColor="text-orange-900"/>
        <StatCard label="Solicitudes vencidas" :value="stats.solicitudesVencidas" icon="pi pi-exclamation-triangle"
                  bgColor="bg-red-50" borderColor="border-red-200" iconBg="bg-red-500" textColor="text-red-700"
                  valueColor="text-red-900"/>
        <StatCard label="Entregas del mes" :value="stats.entregasMes" icon="pi pi-send" bgColor="bg-cyan-50"
                  borderColor="border-cyan-200" iconBg="bg-cyan-500" textColor="text-cyan-700"
                  valueColor="text-cyan-900"/>
        <StatCard label="Productos stock bajo" :value="stats.stockBajo" icon="pi pi-arrow-down" bgColor="bg-amber-50"
                  borderColor="border-amber-200" iconBg="bg-amber-500" textColor="text-amber-700"
                  valueColor="text-amber-900"/>
        <StatCard label="Lotes por vencer (15d)" :value="stats.lotesPorVencer" icon="pi pi-calendar-clock"
                  bgColor="bg-violet-50" borderColor="border-violet-200" iconBg="bg-violet-500"
                  textColor="text-violet-700" valueColor="text-violet-900"/>
        <StatCard label="Total productos" :value="stats.totalProductos" icon="pi pi-box" bgColor="bg-slate-50"
                  borderColor="border-slate-200" iconBg="bg-slate-500" textColor="text-slate-700"
                  valueColor="text-slate-900"/>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
          <h3 class="text-lg font-medium text-surface-900 mb-4">Solicitudes por estado</h3>
          <Chart type="doughnut" :data="solicitudesChartData"
                 :options="{ responsive: true, plugins: { legend: { position: 'bottom' } } }" class="h-64"/>
        </div>
        <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
          <h3 class="text-lg font-medium text-surface-900 mb-4">Productos por categoría</h3>
          <Chart type="bar" :data="productosChartData"
                 :options="{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }"
                 class="h-64"/>
        </div>
      </div>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <h3 class="text-lg font-medium text-surface-900 mb-4">Ollas con más solicitudes</h3>
        <EmptyState v-if="rankingOllas.length === 0" message="Sin datos"/>
        <div v-else class="flex flex-col gap-3">
          <div v-for="(item, idx) in rankingOllas" :key="item.ollaId" class="flex items-center gap-4">
            <span class="text-sm font-semibold text-surface-400 w-6">{{ idx + 1 }}</span>
            <div class="flex-1">
              <div class="flex justify-between items-center mb-1">
                <span class="text-sm font-medium text-surface-900">{{ item.nombre }}</span>
                <span class="text-sm text-surface-500">{{ item.count }} solicitudes</span>
              </div>
              <ProgressBar :value="(item.count / rankingOllas[0].count) * 100" class="h-2!"
                           :pt="{ label: { class: 'hidden!' } }"/>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
<script setup>
import {ref, onMounted} from 'vue';
import {useOllasStore} from '@/stores/ollas.store.js';
import {useProductosStore} from '@/stores/productos.store.js';
import {useLotesStore} from '@/stores/lotes.store.js';
import {useSolicitudesStore} from '@/stores/solicitudes.store.js';
import {useEntregasStore} from '@/stores/entregas.store.js';
import {isDatePassed, isWithinDays} from '@/utils/fechas.util.js';
import StatCard from '@/components/shared/StatCard.vue';
import EmptyState from '@/components/shared/EmptyState.vue';

const loading = ref(true);
const stats = ref({});
const solicitudesChartData = ref({});
const productosChartData = ref({});
const rankingOllas = ref([]);

onMounted(async () => {
  const ollasStore = useOllasStore();
  const productosStore = useProductosStore();
  const lotesStore = useLotesStore();
  const solicitudesStore = useSolicitudesStore();
  const entregasStore = useEntregasStore();

  await Promise.all([ollasStore.fetchAll(), productosStore.fetchAll(), lotesStore.fetchAll(), solicitudesStore.fetchAll(), entregasStore.fetchAll()]);

  const ollas = ollasStore.ollas;
  const productos = productosStore.productos;
  const lotes = lotesStore.lotes;
  const solicitudes = solicitudesStore.solicitudes;
  const entregas = entregasStore.entregas;

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
  const ollasActivas = ollas.filter(o => o.estado === 'Activa');
  const pendientes = solicitudes.filter(s => ['Enviada', 'Borrador'].includes(s.estado));
  const vencidas = solicitudes.filter(s => !['Entregada', 'Cancelada'].includes(s.estado) && isDatePassed(s.fechaLimiteRevision));
  const entregasMes = entregas.filter(e => e.fechaEntrega && e.fechaEntrega.startsWith(mesActual));
  const productosStockBajo = productos.filter(p => p.activo && lotesStore.getStock(p.id) < p.stockMinimo);
  const lotesPorVencer = lotes.filter(l => l.estado === 'Disponible' && isWithinDays(l.fechaVencimiento, 15));

  stats.value = {
    ollasActivas: ollasActivas.length,
    personasAtendidas: ollasActivas.reduce((s, o) => s + o.personasAtendidas, 0),
    solicitudesPendientes: pendientes.length,
    solicitudesVencidas: vencidas.length,
    entregasMes: entregasMes.length,
    stockBajo: productosStockBajo.length,
    lotesPorVencer: lotesPorVencer.length,
    totalProductos: productos.filter(p => p.activo).length,
  };

  const ec = {};
  solicitudes.forEach(s => {
    ec[s.estado] = (ec[s.estado] || 0) + 1;
  });
  const eColors = {
    Borrador: '#94a3b8',
    Enviada: '#3b82f6',
    Observada: '#f59e0b',
    Aprobada: '#22c55e',
    Despachada: '#06b6d4',
    Entregada: '#10b981',
    Parcial: '#f97316',
    Cancelada: '#ef4444'
  };
  solicitudesChartData.value = {
    labels: Object.keys(ec),
    datasets: [{data: Object.values(ec), backgroundColor: Object.keys(ec).map(e => eColors[e] || '#94a3b8')}]
  };

  const cc = {};
  productos.forEach(p => {
    cc[p.categoria] = (cc[p.categoria] || 0) + 1;
  });
  productosChartData.value = {
    labels: Object.keys(cc),
    datasets: [{label: 'Productos', data: Object.values(cc), backgroundColor: '#3b82f6'}]
  };

  const oc = {};
  solicitudes.forEach(s => {
    oc[s.ollaId] = (oc[s.ollaId] || 0) + 1;
  });
  rankingOllas.value = Object.entries(oc).map(([id, count]) => {
    const o = ollas.find(x => x.id === Number(id));
    return {ollaId: Number(id), nombre: o ? o.nombre : `#${id}`, count};
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  loading.value = false;
});
</script>