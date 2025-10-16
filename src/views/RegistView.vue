<template>
  <div class="register-page">
    <div class="register-container">
      <header class="register-header">
        <h1>🧾 Registrasi Akun Karyawan</h1>
        <p>Gunakan halaman ini untuk menambahkan akun baru ke sistem absensi Kemenag Kabupaten Karo.</p>
      </header>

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

        <div class="button-group">
          <button type="submit" class="btn-register">
            <span>✨ Daftarkan Akun</span>
          </button>
          <button type="reset" class="btn-reset">🔄 Reset</button>
        </div>
      </form>

      <!-- Tabel Data Akun -->
      <div class="account-list" v-if="users.length">
        <h3>📋 Daftar Akun Terdaftar</h3>
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Username</th>
              <th>Jabatan</th>
              <th>Unit Kerja</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, i) in users" :key="i">
              <td>{{ user.nama }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.jabatan }}</td>
              <td>{{ user.unitKerja }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "AdminRegisterPage",
  data() {
    return {
      form: {
        nama: "",
        username: "",
        password: "",
        jabatan: "",
        unitKerja: "",
      },
      users: [],
    };
  },
  methods: {
    handleRegister() {
      if (!this.form.nama || !this.form.username || !this.form.password) {
        alert("⚠️ Semua field wajib diisi!");
        return;
      }

      this.users.push({ ...this.form });
      alert(`✅ Akun ${this.form.nama} berhasil didaftarkan!`);
      this.resetForm();
    },
    resetForm() {
      this.form = {
        nama: "",
        username: "",
        password: "",
        jabatan: "",
        unitKerja: "",
      };
    },
  },
};
</script>

<style scoped>
:root {
  --moss-green-light: #a8e6a3;
  --moss-green-medium: #6abf69;
  --moss-green-dark: #3c8d40;
  --moss-green-deep: #1e5f27;
  --white: #ffffff;
  --gray-light: #f7f7f7;
}

.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--moss-green-light), var(--moss-green-medium));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: "Poppins", sans-serif;
}

.register-container {
  width: 650px;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  padding: 40px 50px;
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h1 {
  color: var(--moss-green-dark);
  margin-bottom: 10px;
}

.register-header p {
  color: #333;
  font-size: 0.95rem;
}

.register-form .form-group {
  margin-bottom: 18px;
}

label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
  color: var(--moss-green-dark);
}

input,
select {
  width: 100%;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid #ccc;
  outline: none;
  transition: 0.2s;
}

input:focus,
select:focus {
  border-color: var(--moss-green-medium);
  box-shadow: 0 0 4px rgba(106, 191, 105, 0.5);
}

.button-group {
  display: flex;
  justify-content: space-between;
  margin-top: 25px;
}

/* ✨ Tombol Daftar yang Stylish */
.btn-register {
  position: relative;
  background: linear-gradient(90deg, var(--moss-green-dark), var(--moss-green-medium));
  /* color: white; */
  padding: 14px 40px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 6px 12px rgba(60, 141, 64, 0.4);
  transition: all 0.3s ease;
}

.btn-register:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(60, 141, 64, 0.5);
  background: linear-gradient(90deg, var(--moss-green-medium), var(--moss-green-dark));
}

.btn-register::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.3);
  transform: skewX(-20deg);
  transition: 0.4s;
}

.btn-register:hover::before {
  left: 120%;
}

.btn-reset {
  background: #ddd;
  color: #333;
  border: none;
  border-radius: 10px;
  padding: 12px 28px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-reset:hover {
  background: #ccc;
  transform: scale(1.05);
}

/* Tabel akun */
.account-list {
  margin-top: 40px;
}

.account-list h3 {
  color: var(--moss-green-dark);
  margin-bottom: 12px;
}

.account-list table {
  width: 100%;
  border-collapse: collapse;
  background: var(--gray-light);
  border-radius: 10px;
  overflow: hidden;
}

.account-list th,
.account-list td {
  padding: 10px 14px;
  border-bottom: 1px solid #ddd;
}

.account-list th {
  background: var(--moss-green-medium);
  color: white;
  text-align: left;
}
</style>
