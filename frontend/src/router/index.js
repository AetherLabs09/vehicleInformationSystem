import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '仪表盘', icon: 'Odometer' }
      },
      {
        path: 'brands',
        name: 'Brands',
        component: () => import('@/views/brands/BrandList.vue'),
        meta: { title: '品牌车型管理', icon: 'Goods' }
      },
      {
        path: 'vehicles',
        name: 'Vehicles',
        component: () => import('@/views/vehicles/VehicleList.vue'),
        meta: { title: '车辆档案管理', icon: 'Van' }
      },
      {
        path: 'vehicles/transfer',
        name: 'VehicleTransfer',
        component: () => import('@/views/vehicles/TransferList.vue'),
        meta: { title: '车辆调拨管理', icon: 'Sort' }
      },
      {
        path: 'vehicles/showroom',
        name: 'Showroom',
        component: () => import('@/views/vehicles/ShowroomList.vue'),
        meta: { title: '展厅车辆管理', icon: 'PictureFilled' }
      },
      {
        path: 'customers',
        name: 'Customers',
        component: () => import('@/views/customers/CustomerList.vue'),
        meta: { title: '客户信息管理', icon: 'User' }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/orders/OrderList.vue'),
        meta: { title: '销售订单管理', icon: 'Tickets' }
      },
      {
        path: 'maintenance',
        name: 'Maintenance',
        component: () => import('@/views/maintenance/MaintenanceList.vue'),
        meta: { title: '售后维修保养', icon: 'Tools' }
      },
      {
        path: 'parts',
        name: 'Parts',
        component: () => import('@/views/parts/PartsList.vue'),
        meta: { title: '配件库存管理', icon: 'Box' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UserList.vue'),
        meta: { title: '员工管理', icon: 'Avatar' }
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/views/reports/ReportList.vue'),
        meta: { title: '数据统计报表', icon: 'DataAnalysis' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/Settings.vue'),
        meta: { title: '系统设置', icon: 'Setting' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth !== false && !userStore.token) {
    next('/login')
  } else {
    next()
  }
})

export default router
