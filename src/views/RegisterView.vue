<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import useAuth from '../composables/useAuth';

const email = ref('');
const password = ref('');
const displayName = ref('');
const role = ref('student');
const major = ref('');
const error = ref('');
const loading = ref(false);

const { register } = useAuth();
const router = useRouter();

const majors = [
  'Ingénierie',
  'Business',
  'Santé',
  'Tourisme',
  'Droit',
  'Autre'
];

const handleRegister = async () => {
  if (!email.value || !password.value || !displayName.value || (role.value === 'student' && !major.value)) {
    error.value = 'Veuillez remplir tous les champs obligatoires.';
    return;
  }

  loading.value = true;
  error.value = '';
  
  try {
    await register(email.value, password.value, displayName.value, role.value, major.value);
    router.push('/');
  } catch (err) {
    console.error(err);
    error.value = 'Échec de l\'inscription. ' + (err.message || '');
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="auth-container">
    <div class="auth-layout">
      <div class="brand-panel">
        <div class="brand-content">
          <img src="../assets/image.png" alt="UPM Logo" class="brand-logo" />
          <h2>Rejoignez UPM Events</h2>
          <p>Créez votre compte pour ne rien rater de la vie étudiante sur le campus.</p>
          
          <div class="brand-features">
            <div class="feature-item">
              <span class="feature-icon">✓</span>
              <span>Accès aux événements exclusifs</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✓</span>
              <span>Votez pour vos sondages favoris</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✓</span>
              <span>Gérez vos inscriptions en un clic</span>
            </div>
          </div>
        </div>
      </div>

      <div class="auth-card">
        <div class="auth-header">
          <h1>Inscription</h1>
          <p>Choisissez votre type de compte pour commencer.</p>
        </div>

        <form @submit.prevent="handleRegister" class="auth-form">
          <div class="form-group">
            <label>Type de compte</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" v-model="role" value="student" />
                Étudiant
              </label>
              <label class="radio-label">
                <input type="radio" v-model="role" value="club" />
                Club
              </label>
            </div>
          </div>

          <div class="form-group">
            <label for="displayName">{{ role === 'club' ? 'Nom du Club' : 'Nom Complet' }}</label>
            <input 
              type="text" 
              id="displayName" 
              v-model="displayName" 
              :placeholder="role === 'club' ? 'Ex: Club Informatique' : 'Ex: Jean Dupont'" 
              required
            />
          </div>

          <div class="form-group">
            <label for="email">Email Institutionnel</label>
            <input 
              type="email" 
              id="email" 
              v-model="email" 
              placeholder="votre.nom@upm.ac.ma" 
              required
            />
          </div>

          <div class="form-group">
            <label for="password">Mot de passe</label>
            <input 
              type="password" 
              id="password" 
              v-model="password" 
              placeholder="••••••••" 
              required
            />
          </div>

          <div v-if="role === 'student'" class="form-group">
            <label for="major">Pôle d'études</label>
            <select id="major" v-model="major" required>
              <option value="" disabled>Sélectionnez votre pôle</option>
              <option v-for="m in majors" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>

          <p v-if="error" class="error-message">{{ error }}</p>

          <button type="submit" :disabled="loading" class="btn-primary">
            {{ loading ? 'Création en cours...' : 'S\'inscrire' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Déjà un compte ? <router-link to="/login">Se connecter</router-link></p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--bg-main);
  padding: 40px 24px;
}

.auth-layout {
  display: flex;
  background: var(--bg-card);
  border-radius: 24px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  width: 100%;
  max-width: 1100px;
  min-height: 700px;
  border: 1px solid var(--border);
}

.brand-panel {
  flex: 1;
  background: linear-gradient(135deg, var(--primary) 0%, #003366 100%);
  color: white;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.brand-panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('/background img.jpg') center/cover;
  opacity: 0.15;
  mix-blend-mode: overlay;
}

.brand-content {
  position: relative;
  z-index: 1;
  max-width: 440px;
}

.brand-logo {
  height: 80px;
  width: auto;
  margin-bottom: 40px;
  object-fit: contain;
  /* Filter removed to avoid white block issues */
}

.brand-content h2 {
  font-size: 36px;
  font-weight: 800;
  margin-bottom: 16px;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.brand-content p {
  font-size: 18px;
  opacity: 0.9;
  line-height: 1.6;
  margin-bottom: 40px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 500;
}

.feature-icon {
  width: 24px;
  height: 24px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
}

.auth-card {
  flex: 1.2;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: white;
}

.auth-header {
  margin-bottom: 40px;
}

h1 {
  font-size: 32px;
  color: var(--text-main);
  font-weight: 800;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
}

.auth-header p {
  color: var(--text-muted);
  font-size: 16px;
  font-weight: 500;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

label {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

input, select {
  padding: 16px 20px;
  border: 2px solid var(--border);
  border-radius: 12px;
  font-size: 15px;
  font-weight: 500;
  transition: all 0.2s ease;
  background-color: var(--bg-main);
  color: var(--text-main);
}

input:focus, select:focus {
  outline: none;
  border-color: var(--primary);
  background-color: white;
  box-shadow: 0 0 0 4px rgba(0, 82, 155, 0.1);
}

.radio-group {
  display: flex;
  gap: 8px;
  background: var(--bg-main);
  padding: 4px;
  border-radius: 12px;
  border: 1px solid var(--border);
}

.radio-label {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  color: var(--text-muted);
  transition: all 0.2s ease;
  font-size: 14px;
}

.radio-label:has(input:checked) {
  background: white;
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

.radio-label input {
  display: none;
}

.btn-primary {
  background: linear-gradient(135deg, var(--primary) 0%, #003366 100%);
  color: white;
  padding: 16px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-top: 8px;
  box-shadow: 0 4px 14px rgba(0, 82, 155, 0.25);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 82, 155, 0.35);
}

.btn-primary:disabled {
  background: var(--text-muted);
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.error-message {
  color: var(--error);
  font-size: 14px;
  text-align: center;
  font-weight: 600;
  padding: 12px;
  background-color: #fef2f2;
  border-radius: 8px;
  border: 1px solid #fecaca;
}

.auth-footer {
  margin-top: 32px;
  text-align: center;
  font-size: 15px;
  color: var(--text-muted);
  font-weight: 500;
}

.auth-footer a {
  color: var(--primary);
  text-decoration: none;
  font-weight: 700;
  transition: color 0.2s;
}

.auth-footer a:hover {
  color: var(--primary-hover);
  text-decoration: underline;
}

@media (max-width: 900px) {
  .auth-layout {
    flex-direction: column;
    max-width: 500px;
  }
  
  .brand-panel {
    padding: 40px;
    min-height: 300px;
  }
  
  .brand-logo {
    height: 60px;
    margin-bottom: 20px;
  }
  
  .brand-content h2 {
    font-size: 28px;
  }

  .brand-content p {
    font-size: 16px;
    margin-bottom: 24px;
  }

  .brand-features {
    display: none;
  }
  
  .auth-card {
    padding: 40px;
  }
}

@media (max-width: 480px) {
  .auth-container {
    padding: 16px;
  }
  
  .brand-panel {
    padding: 30px 20px;
  }
  
  .auth-card {
    padding: 30px 20px;
  }
}
</style>
