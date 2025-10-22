<template>
  <div class="register-page">
    <div class="register-container">
      <!-- Header -->
      <header class="register-header">
        <h1>🧾 Registrasi Akun Karyawan</h1>
        <p>
          Gunakan halaman ini untuk menambahkan akun baru ke sistem absensi Kemenag Kabupaten Karo.
        </p>
      </header>

      <!-- Form Registrasi -->
      <form class="register-form" @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="nama">Nama Lengkap</label>
          <input
            type="text"
            id="nama"
            v-model="form.nama"
            placeholder="Masukkan nama lengkap"
            required
          />
        </div>

        <div class="form-group">
          <label for="username">Username</label>
          <input
            type="text"
            id="username"
            v-model="form.username"
            placeholder="Masukkan username unik"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            type="password"
            id="password"
            v-model="form.password"
            placeholder="Masukkan password"
            required
          />
        </div>

        <div class="form-group">
          <label for="jabatan">Jabatan</label>
          <select id="jabatan" v-model="form.jabatan" required>
            <option disabled value="">Pilih jabatan</option>
            <option>Staff</option>
            <option>Guru PAI</option>
            <option>Penyuluh</option>
            <option>Kasubag</option>
            <option>Kepala Seksi</option>
            <option>Kepala Kantor</option>
          </select>
        </div>

        <div class="form-group">
          <label for="unitKerja">Unit Kerja</label>
          <input
            type="text"
            id="unitKerja"
            v-model="form.unitKerja"
            placeholder="Contoh: Seksi Bimas Islam"
            required
          />
        </div>

        <!-- Tombol -->
        <div class="button-group">
          <button type="submit" class="btn-register">✨ Daftarkan Akun</button>
          <button type="button" class="btn-reset" @click="resetForm">🔄 Reset</button>
        </div>
      </form>

      <!-- Daftar Akun -->
      <div class="account-list" v-if="users.length">
        <h3>📋 Daftar Akun Terdaftar</h3>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nama</th>
              <th>Username</th>
              <th>Jabatan</th>
              <th>Unit Kerja</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, i) in users" :key="i">
              <td>{{ i + 1 }}</td>
              <td>{{ user.fullName }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.position }}</td>
              <td>{{ user.workUnit }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import Swal from 'sweetalert2'

export default {
  name: 'AdminRegisterPage',
  data() {
    return {
      form: {
        nama: '',
        username: '',
        password: '',
        jabatan: '',
        unitKerja: ''
      },
      users: []
    }
  },
  methods: {
    async handleRegister() {
      if (!this.form.nama || !this.form.username || !this.form.password) {
        Swal.fire({
          icon: 'warning',
          title: 'Lengkapi Data!',
          text: 'Semua field wajib diisi sebelum mendaftar.',
          confirmButtonColor: '#6dc36d'
        })
        return
      }

      try {
        const payload = {
          fullName: this.form.nama,
          username: this.form.username,
          password: this.form.password,
          position: this.form.jabatan,
          workUnit: this.form.unitKerja
        }

        const res = await axios.post(
          'https://worthy-healing-production.up.railway.app/employee/register',
          payload
        )
        console.log(res.data)
        if (res.data && res.data.employee) {
          Swal.fire({
            icon: 'success',
            title: 'Berhasil!',
            text: `Akun ${this.form.nama} berhasil didaftarkan.`,
            confirmButtonColor: '#3d8b40'
          })
          this.getAllUsers()
          this.resetForm()
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Gagal!',
            text: res.data.message || 'Terjadi kesalahan saat registrasi.',
            confirmButtonColor: '#d33'
          })
        }
      } catch (err) {
        console.error(err)
        Swal.fire({
          icon: 'error',
          title: 'Koneksi Gagal',
          text: 'Tidak dapat menghubungi server.',
          confirmButtonColor: '#d33'
        })
      }
    },

    async getAllUsers() {
      try {
        const res = await axios.get('http://localhost:3003/employees')
        this.users = res.data.data || []
      } catch (err) {
        console.error('Gagal memuat daftar akun:', err)
      }
    },

    resetForm() {
      this.form = {
        nama: '',
        username: '',
        password: '',
        jabatan: '',
        unitKerja: ''
      }
    }
  },
  mounted() {
    this.getAllUsers()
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
  --gray-bg: #f8f9fa;
  --gray-border: #ddd;
}

.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--green-light), var(--green-main));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: 'Poppins', sans-serif;
}

.register-container {
  width: 680px;
  background: var(--white);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  padding: 40px 50px;
  animation: fadeIn 0.6s ease-in-out;
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h1 {
  color: var(--green-dark);
  font-size: 1.8rem;
  margin-bottom: 10px;
}

.register-header p {
  color: #444;
  font-size: 0.95rem;
}

.register-form .form-group {
  margin-bottom: 18px;
}

label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
  color: var(--green-dark);
}

input,
select {
  width: 100%;
  padding: 12px 16px;
  border-radius: 10px;
  border: 1px solid var(--gray-border);
  outline: none;
  transition: 0.25s;
  font-size: 0.95rem;
}

input:focus,
select:focus {
  border-color: var(--green-main);
  box-shadow: 0 0 6px rgba(109, 195, 109, 0.4);
}

.button-group {
  display: flex;
  justify-content: space-between;
  margin-top: 25px;
}

/* ✨ Tombol Register */
.btn-register {
  background: linear-gradient(90deg, var(--green-deep), var(--green-main));
  /* color: #fff; */
  padding: 14px 40px;
  border-radius: 14px;
  font-size: 1.05rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(61, 139, 64, 0.3);
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-register:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(61, 139, 64, 0.45);
  background: linear-gradient(90deg, var(--green-main), var(--green-dark));
}

.btn-reset {
  background: #eee;
  color: #333;
  border: none;
  border-radius: 10px;
  padding: 12px 30px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s ease;
}

.btn-reset:hover {
  background: #ddd;
  transform: scale(1.05);
}

/* Tabel Akun */
.account-list {
  margin-top: 40px;
  animation: slideUp 0.6s ease-in-out;
}

.account-list h3 {
  color: var(--green-dark);
  margin-bottom: 12px;
  font-size: 1.2rem;
}

.account-list table {
  width: 100%;
  border-collapse: collapse;
  background: var(--gray-bg);
  border-radius: 10px;
  overflow: hidden;
}

.account-list th,
.account-list td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--gray-border);
  text-align: left;
}

.account-list th {
  background: var(--green-main);
  color: white;
  font-weight: 600;
}

.account-list tr:hover {
  background-color: rgba(109, 195, 109, 0.1);
}

/* Animasi */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
