<template>
  <div class="login-page">
    <div class="login-card">
      <div class="logo-section">
        <img src="../img/logo-kemenag.png" alt="Logo Kemenag" class="logo" />
        <h1>ABSENSI KEMENAG<br /><span>Kabupaten Karo</span></h1>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">👤 Username</label>
          <input
            type="text"
            id="username"
            v-model="username"
            placeholder="Masukkan username"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">🔒 Password</label>
          <input
            type="password"
            id="password"
            v-model="password"
            placeholder="Masukkan password"
            required
          />
        </div>

        <!-- Tombol login -->
        <button type="submit" class="btn-login" :disabled="loading">
          {{ loading ? 'Memproses...' : 'Masuk' }}
        </button>

        <p v-if="error" class="error-message">{{ error }}</p>
      </form>

      <footer>
        <small>© 2025 Kementerian Agama Kabupaten Karo</small>
      </footer>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'LoginPage',
  data() {
    return {
      username: '',
      password: '',
      error: '',
      loading: false
    }
  },
  methods: {
    async handleLogin() {
      this.error = ''
      if (!this.username || !this.password) {
        this.error = 'Username dan password wajib diisi.'
        return
      }

      this.loading = true
      try {
        const res = await axios.post('https://worthy-healing-production.up.railway.app/employee/login', {
          username: this.username,
          password: this.password
        })

        // Simpan token (jika API mengembalikan)
        if (res.data && res.data.token) {
          localStorage.setItem('token', res.data.token)
          localStorage.setItem('id', res.data.UserId)
          localStorage.setItem('nama', res.data.nama)
          localStorage.setItem('nik', res.data.nik)
          localStorage.setItem('jabatan', res.data.jabatan)
        }

        alert('Login berhasil!')
        this.$router.push('/kemenag/absen-karyawan')
      } catch (err) {
        console.error(err)
        this.error = err.response?.data?.message || 'Username atau password salah.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
:root {
  --moss-green-light: #9ccf98;
  --moss-green-medium: #6ca96c;
  --moss-green-dark: #3e7b47;
  --white: #ffffff;
}

.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(
    135deg,
    var(--moss-green-light) 0%,
    var(--moss-green-medium) 40%,
    var(--moss-green-dark) 100%
  );
  font-family: "Poppins", sans-serif;
}

.login-card {
  background: rgba(76, 247, 67, 0.95);
  border-radius: 18px;
  padding: 40px 50px;
  width: 380px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  text-align: center;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 25px;
}

.logo {
  width: 80px;
  margin-bottom: 10px;
}

h1 {
  color: var(--moss-green-dark);
  font-size: 1.4rem;
  line-height: 1.4;
  margin: 0;
}

h1 span {
  font-weight: 400;
  font-size: 1rem;
  color: #333;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 15px;
}

.form-group {
  text-align: left;
}

label {
  display: block;
  font-weight: 600;
  color: var(--moss-green-dark);
  margin-bottom: 5px;
}

input {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #2521ed;
  border-radius: 10px;
  outline: none;
  transition: 0.3s;
  font-size: 14px;
}

input:focus {
  border-color: var(--moss-green-medium);
  box-shadow: 0 0 6px rgba(75, 134, 82, 0.4);
}

.btn-login {
  background: var(--moss-green-dark);
  color: rgb(16, 68, 199);
  border: none;
  padding: 12px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
}

.btn-login:hover {
  background: var(--moss-green-medium);
  transform: scale(1.03);
}

.btn-login:disabled {
  background: #a5c9a4;
  cursor: not-allowed;
}

.error-message {
  color: red;
  font-size: 0.9rem;
  margin-top: 10px;
}

footer {
  margin-top: 25px;
  font-size: 0.8rem;
  color: #555;
}
</style>
