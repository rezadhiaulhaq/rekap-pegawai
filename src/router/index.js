import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import AbsenView from '@/views/AbsenView.vue'
import RegistView from '@/views/RegistView.vue'
import ListKaryawan from '@/views/ListKaryawan.vue'
import KaryawanDetailView from '@/views/KaryawanDetailView.vue'
import AbsenManualView from '@/views/AbsenManualView.vue'
import RekapKehadiran from '@/views/RekapKehadiran.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/kemenag/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/kemenag/absen',
      name: 'absen',
      component: AbsenView
    },
    {
      path: '/kemenag/absen-karyawan',
      name: 'absen-karyawan',
      component: AbsenManualView
    },
    {
      path: '/kemenag/rekap-absen-karyawan',
      name: 'rekap-kehadiran',
      component: RekapKehadiran
    },
    {
      path: '/kemenag/admin-regist',
      name: 'admin',
      component: RegistView
    },
    {
      path: '/kemenag/karyawan',
      name: 'karyawan',
      component: ListKaryawan
    },
    {
      path: '/kemenag/detail-karyawan',
      name: 'detail-karyawan',
      component: KaryawanDetailView
    }
  ]
})

export default router
