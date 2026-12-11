import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'PDFViewer', component: () => import('../views/PDFViewerView.vue') },

]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router