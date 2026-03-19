import { createRouter, createWebHistory } from 'vue-router';

const routes = [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', name: 'dashboard', component: () => import('@/views/dashboard/DashboardView.vue') },
    { path: '/ollas', name: 'ollas-list', component: () => import('@/views/ollas/OllasListView.vue') },
    { path: '/ollas/nuevo', name: 'olla-create', component: () => import('@/views/ollas/OllaFormView.vue') },
    { path: '/ollas/:id/editar', name: 'olla-edit', component: () => import('@/views/ollas/OllaFormView.vue') },
    { path: '/ollas/:id', name: 'olla-detail', component: () => import('@/views/ollas/OllaDetailView.vue') },
    { path: '/productos', name: 'productos-list', component: () => import('@/views/productos/ProductosListView.vue') },
    { path: '/productos/nuevo', name: 'producto-create', component: () => import('@/views/productos/ProductoFormView.vue') },
    { path: '/productos/:id/editar', name: 'producto-edit', component: () => import('@/views/productos/ProductoFormView.vue') },
    { path: '/productos/:id', name: 'producto-detail', component: () => import('@/views/productos/ProductoDetailView.vue') },
    { path: '/lotes', name: 'lotes-list', component: () => import('@/views/lotes/LotesListView.vue') },
    { path: '/lotes/nuevo', name: 'lote-create', component: () => import('@/views/lotes/LoteFormView.vue') },
    { path: '/lotes/:id/editar', name: 'lote-edit', component: () => import('@/views/lotes/LoteFormView.vue') },
    { path: '/lotes/:id', name: 'lote-detail', component: () => import('@/views/lotes/LoteDetailView.vue') },
    { path: '/solicitudes', name: 'solicitudes-list', component: () => import('@/views/solicitudes/SolicitudesListView.vue') },
    { path: '/solicitudes/nuevo', name: 'solicitud-create', component: () => import('@/views/solicitudes/SolicitudFormView.vue') },
    { path: '/solicitudes/:id/editar', name: 'solicitud-edit', component: () => import('@/views/solicitudes/SolicitudFormView.vue') },
    { path: '/solicitudes/:id', name: 'solicitud-detail', component: () => import('@/views/solicitudes/SolicitudDetailView.vue') },
    { path: '/entregas', name: 'entregas-list', component: () => import('@/views/entregas/EntregasListView.vue') },
    { path: '/entregas/:id', name: 'entrega-detail', component: () => import('@/views/entregas/EntregaDetailView.vue') },
    { path: '/movimientos', name: 'movimientos-list', component: () => import('@/views/movimientos/MovimientosListView.vue') },
];

const router = createRouter({ history: createWebHistory(), routes });

export default router;