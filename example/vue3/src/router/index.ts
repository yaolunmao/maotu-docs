import { createRouter, createWebHistory } from 'vue-router'
import Index from '../views/demo/index.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Index
    },
    {
      name: 'edit',
      path: '/edit',
      component: () => import('../views/edit/index.vue')
    },
    {
      name: 'demo',
      path: '/demo',
      component: Index
    },
    {
      name: 'datasource',
      path: '/datasource',
      component: () => import('../views/demo/data-source.vue')
    },
    {
      name: 'fit-preview',
      path: '/fit-preview',
      component: () => import('../views/demo/fit-preview.vue')
    },
    {
      name: 'realtime-test',
      path: '/realtime-test',
      component: () => import('../views/demo/realtime-test.vue')
    },
    {
      name: 'scada',
      path: '/scada',
      component: () => import('../views/demo/scada.vue')
    },
    {
      name: 'preview',
      path: '/preview',
      component: () => import('../views/preview/index.vue')
    },
    {
      name: 'edit-load',
      path: '/edit-load',
      component: () => import('../views/demo/edit-load.vue')
    },
    {
      name: 'set-node-attr',
      path: '/set-node-attr',
      component: () => import('../views/demo/set-node-attr.vue')
    },
    {
      name: 'event-callback',
      path: '/event-callback',
      component: () => import('../views/demo/event-callback.vue')
    },
    {
      name: 'change-attr',
      path: '/change-attr',
      component: () => import('../views/demo/change-attr.vue')
    },
    {
      name: 'get-args',
      path: '/get-args',
      component: () => import('../views/demo/get-args.vue')
    },
    {
      name: 'a-effect-b-edit',
      path: '/a-effect-b-edit',
      component: () => import('../views/demo/a-effect-b/edit.vue')
    },
    {
      name: 'a-effect-b-preview',
      path: '/a-effect-b-preview',
      component: () => import('../views/demo/a-effect-b/preview.vue')
    },
    {
      name: 'bind-device-edit',
      path: '/bind-device-edit',
      component: () => import('../views/demo/bind-device/edit.vue')
    },
    {
      name: 'bind-device-preview',
      path: '/bind-device-preview',
      component: () => import('../views/demo/bind-device/preview.vue')
    }
  ]
})

// 进入编辑器或示例前注册这些画面所需的设备，首页按需加载。
router.beforeEach(async (to) => {
  if (to.name !== 'home' && to.name !== 'demo') {
    await import('../components/test/register-devices')
  }
})

export default router
