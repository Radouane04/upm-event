<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import TheNavbar from './components/TheNavbar.vue';
import TheFooter from './components/TheFooter.vue';
import LoadingSpinner from './components/LoadingSpinner.vue';
import useAuth from './composables/useAuth';
import useNotifications from './composables/useNotifications';
import { X } from 'lucide-vue-next';

const route = useRoute();
const { loading } = useAuth();
const { notifications, removeNotification } = useNotifications();

const isAuthPage = computed(() => {
  return ['Login', 'Register'].includes(route.name);
});
</script>

<template>
  <div class="app-wrapper">
    <LoadingSpinner v-if="loading" />
    
    <TheNavbar v-if="!isAuthPage" />
    
    <main class="main-content" :class="{ 'auth-page': isAuthPage }">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    
    <TheFooter v-if="!isAuthPage" />

    <!-- Notifications Portal -->
    <div class="notifications-container">
      <transition-group name="notification">
        <div 
          v-for="note in notifications" 
          :key="note.id" 
          :class="['notification', note.type]"
        >
          <span>{{ note.message }}</span>
          <button @click="removeNotification(note.id)">
            <X :size="14" />
          </button>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<style>
/* Global Transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* Global Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1e293b;
  background-color: #f8fafc;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.app-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex-grow: 1;
}

.main-content.auth-page {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Notifications Styling */
.notifications-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.notification {
  pointer-events: auto;
  min-width: 300px;
  padding: 16px 20px;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  border-left: 5px solid #4f46e5;
  font-weight: 600;
  font-size: 14px;
}

.notification.success {
  border-left-color: #10b981;
}

.notification.error {
  border-left-color: #ef4444;
}

.notification button {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
}

/* Notification Animation */
.notification-enter-active, .notification-leave-active {
  transition: all 0.3s ease;
}
.notification-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.notification-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
