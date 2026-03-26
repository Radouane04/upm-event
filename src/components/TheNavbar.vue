<script setup>
import { useRouter } from 'vue-router';
import useAuth from '../composables/useAuth';
import { LogOut, Home, Vote, LayoutDashboard, PlusCircle, User } from 'lucide-vue-next';

const { currentUser, userProfile, logout } = useAuth();
const router = useRouter();

const handleLogout = async () => {
  await logout();
};
</script>

<template>
  <nav class="navbar">
    <div class="nav-container">
      <div class="nav-brand" @click="router.push('/')">
        <img src="../assets/image.png" alt="UPM Logo" class="nav-logo" />
        <div class="brand-text">
          <span class="brand-name">UPM Events</span>
          <span class="brand-tagline">Vie Étudiante</span>
        </div>
      </div>

      <div v-if="currentUser" class="nav-links">
        <router-link to="/" class="nav-link">
          <Home :size="20" />
          <span>Accueil</span>
        </router-link>
        <router-link to="/polls" class="nav-link">
          <Vote :size="20" />
          <span>Sondages</span>
        </router-link>
        <router-link v-if="userProfile?.role === 'club'" to="/admin" class="nav-link">
          <LayoutDashboard :size="20" />
          <span>Dashboard</span>
        </router-link>
      </div>

      <div v-if="currentUser" class="nav-user">
        <div class="user-info">
          <div class="user-avatar">
            <User :size="20" />
          </div>
          <div class="user-details">
            <span class="user-name">{{ userProfile?.displayName }}</span>
            <span class="user-role">{{ userProfile?.role === 'club' ? 'Club' : userProfile?.major }}</span>
          </div>
        </div>
        <button class="logout-btn" @click="handleLogout" title="Déconnexion">
          <LogOut :size="20" />
        </button>
      </div>

      <div v-else class="nav-auth">
        <router-link to="/login" class="btn-text">Connexion</router-link>
        <router-link to="/register" class="btn-primary">S'inscrire</router-link>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(0, 82, 155, 0.1);
  height: 72px;
  position: sticky;
  top: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.navbar:hover {
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 30px -10px rgba(0, 82, 155, 0.1);
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  padding: 0 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.nav-brand:hover {
  opacity: 0.9;
}

.nav-logo {
  height: 42px;
  width: auto;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.nav-brand:hover .nav-logo {
  transform: rotate(-3deg) scale(1.05);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 18px;
  font-weight: 800;
  color: var(--primary);
  line-height: 1;
  letter-spacing: -0.02em;
}

.brand-tagline {
  font-size: 10px;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
  letter-spacing: 0.1em;
  margin-top: 2px;
}

.nav-links {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--bg-main);
  border-radius: 14px;
  border: 1px solid var(--border);
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 13px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 8px 16px;
  border-radius: 10px;
  position: relative;
}

.nav-link:hover {
  color: var(--primary);
  background: rgba(255, 255, 255, 0.5);
}

.nav-link.router-link-active {
  color: var(--primary);
  background: white;
  box-shadow: 0 2px 10px rgba(0, 82, 155, 0.08);
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  background: var(--bg-main);
  border-radius: 14px;
  border: 1px solid var(--border);
  transition: all 0.3s ease;
}

.user-info:hover {
  border-color: var(--primary);
  background: white;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, var(--primary) 0%, #003366 100%);
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0, 82, 155, 0.2);
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.1;
}

.user-role {
  font-size: 9px;
  color: var(--primary);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.logout-btn {
  color: var(--text-muted);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: 10px;
  border: 1px solid transparent;
}

.logout-btn:hover {
  color: var(--error);
  background: #fef2f2;
  border-color: #fee2e2;
  transform: scale(1.05);
}

.nav-auth {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-text {
  text-decoration: none;
  color: var(--text-main);
  font-weight: 700;
  font-size: 14px;
  padding: 10px 18px;
  border-radius: 10px;
  transition: all 0.2s;
}

.btn-text:hover {
  background: var(--bg-main);
  color: var(--primary);
}

.btn-primary {
  text-decoration: none;
  background: linear-gradient(135deg, var(--primary) 0%, #003366 100%);
  color: white;
  padding: 10px 24px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 14px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(0, 82, 155, 0.2);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 82, 155, 0.3);
}

@media (max-width: 768px) {
  .nav-container {
    padding: 0 20px;
  }
  
  .nav-links {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(20px);
    border-top: 1px solid var(--border);
    padding: 10px 20px;
    justify-content: space-around;
    gap: 0;
    height: 64px;
    border-radius: 0;
    z-index: 1001;
    box-shadow: 0 -4px 20px rgba(0,0,0,0.05);
  }
  
  .nav-link {
    flex-direction: column;
    gap: 4px;
    font-size: 10px;
    padding: 6px 10px;
  }

  .nav-link span {
    display: block;
  }

  .user-info {
    display: none;
  }
  
  .navbar {
    height: 64px;
  }
}
</style>
