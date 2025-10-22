import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import AbsenView from '@/views/AbsenView.vue'
import RegistView from '@/views/RegistView.vue'
import AbsenManualView from '@/views/AbsenManualView.vue'
import RekapKehadiran from '@/views/RekapKehadiran.vue'
import AdminView from '../views/AdminView.vue'
import ListPegawai from '../views/ListPegawai.vue'
import PegawaiDetailView from '../views/PegawaiDetailView.vue'
import ListPegawaiKemenag from '../views/ListPegawaiKemenag.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView
    },
    {
      path: '/kemenag/absen-karyawan',
      name: 'absen-karyawan',
      component: AbsenManualView,
      meta: { requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'adminview',
      component: AdminView,
      meta: { requiresAuth: false }
    },
    {
      path: '/admin/admin-regist',
      name: 'admin',
      component: RegistView,
      meta: { requiresAuth: false }
    },
    {
      path: '/admin/list-pegawai',
      name: 'admin-listKaryawan',
      component: ListPegawaiKemenag,
      meta: { requiresAuth: false }
    },
    {
      path: '/admin/rekap-kehadiran',
      name: 'admin-rekapKehadiran',
      component: RekapKehadiran,
      meta: { requiresAuth: false }
    },
    {
      path: '/admin/karyawan',
      name: 'karyawan',
      component: ListPegawai,
      meta: { requiresAuth: false }
    },
    {
      path: '/admin/detail-karyawan',
      name: 'detail-karyawan',
      component: PegawaiDetailView,
      meta: { requiresAuth: false }
    }
  ]
})

// Middleware — dijalankan sebelum berpindah halaman
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token') // ambil token dari localStorage

  if (to.meta.requiresAuth && !token) {
    // jika halaman butuh auth tapi token kosong → arahkan ke login
    next({ name: 'login' })
  } else if (to.name === 'login' && token) {
    // jika sudah login tapi masih ke halaman login → arahkan ke absen-karyawan
    next({ name: 'absen-karyawan' })
  } else {
    next()
  }
})

export default router
