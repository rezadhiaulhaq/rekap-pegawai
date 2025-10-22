<template>
  <div class="admin-dashboard">
    <header class="dashboard-header">
      <h1>🕌 Admin Kemenag Kabupaten Karo</h1>
      <p>Kelola data pegawai melalui menu di bawah ini.</p>
    </header>

    <div class="card-container">
      <!-- Card Registrasi -->
      <div class="dashboard-card" @click="goTo('/admin/admin-regist')">
        <div class="icon">🧾</div>
        <h2>Registrasi Pegawai Kemenag</h2>
        <p>Tambahkan akun pegawai baru ke sistem absensi.</p>
      </div>

      <!-- Card List Pegawai -->
      <div class="dashboard-card" @click="goTo('/admin/list-pegawai')">
        <div class="icon">📋</div>
        <h2>Daftar Pegawai Kemenag</h2>
        <p>Lihat dan kelola seluruh pegawai terdaftar.</p>
      </div>
      <!-- Card Rekap Pegawai -->
      <div class="dashboard-card" @click="goTo('/admin/rekap-kehadiran')">
        <div class="icon">📋</div>
        <h2>Rekap Absensi Pegawai</h2>
        <p>Download Rekap Absensi Karywan Bulanan.</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminDashboard',
  methods: {
    goTo(route) {
      this.$router.push(route)
    }
  }
}
</script>

<style scoped>
:root {
  --green-light: #c7efc2;
  --green-main: #6dc36d;
  --green-dark: #3d8b40;
  --green-deep: #265e29;
  --white: #ffffff;
}

.admin-dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--green-light), var(--green-main));
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 20px;
  font-family: 'Poppins', sans-serif;
  text-align: center;
}

.dashboard-header h1 {
  color: var(--green-deep);
  font-size: 2rem;
  margin-bottom: 10px;
}

.dashboard-header p {
  color: #333;
  font-size: 1rem;
  margin-bottom: 50px;
}

.card-container {
  display: flex;
  gap: 40px;
  flex-wrap: wrap;
  justify-content: center;
}

.dashboard-card {
  width: 320px;
  height: 230px;
  background: var(--white);
  border-radius: 20px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  padding: 30px;
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.dashboard-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
  background: linear-gradient(180deg, var(--green-main), var(--green-light));
  color: white;
}

.icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

.dashboard-card h2 {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 10px;
}

.dashboard-card p {
  font-size: 0.95rem;
  color: #555;
}
</style>
