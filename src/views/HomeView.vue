<script setup>
import { onMounted, computed, ref, watch } from 'vue';
import useEvents from '../composables/useEvents';
import useAuth from '../composables/useAuth';
import EventCard from '../components/EventCard.vue';
import EventFilter from '../components/EventFilter.vue';

const { events, loading, error, fetchEvents } = useEvents();
const { userProfile, loading: authLoading } = useAuth();

const searchQuery = ref('');
const filterCategory = ref('Tous');

onMounted(() => {
  if (!authLoading.value) {
    fetchEvents(userProfile.value?.major, userProfile.value?.role);
  }
});

watch([userProfile, authLoading], ([newProfile, newAuthLoading]) => {
  if (!newAuthLoading) {
    fetchEvents(newProfile?.major, newProfile?.role);
  }
}, { immediate: true });

const filteredEvents = computed(() => {
  return events.value.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesCategory = filterCategory.value === 'Tous' || event.category === filterCategory.value;
    return matchesSearch && matchesCategory;
  });
});

const handleSearch = (query) => {
  searchQuery.value = query;
};

const handleFilter = (category) => {
  filterCategory.value = category;
};
</script>

<template>
  <div class="home-view">
    <header class="hero-section">
      <div class="hero-content">
        <h1>Découvrez la Vie de Campus à l'UPM</h1>
        <p>Ne manquez aucun événement de vos clubs préférés</p>
      </div>
    </header>

    <main class="content-container">
      <EventFilter 
        @search="handleSearch" 
        @filter="handleFilter" 
      />

      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement des événements...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
      </div>

      <div v-else-if="filteredEvents.length === 0" class="empty-state">
        <p>Aucun événement trouvé.</p>
      </div>

      <div v-else class="event-grid">
        <EventCard 
          v-for="event in filteredEvents" 
          :key="event.id" 
          :event="event" 
        />
      </div>
    </main>
  </div>
</template>

<style scoped>
.home-view {
  min-height: 100vh;
  background-color: var(--bg-main);
}

.hero-section {
  position: relative;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.9) 0%, rgba(30, 64, 175, 0.9) 100%), url('/background img.jpg');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  color: white;
  padding: 140px 24px;
  text-align: center;
  overflow: hidden;
}

.hero-section::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(to top, var(--bg-main), transparent);
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 800px;
  margin: 0 auto;
}

.hero-content h1 {
  font-size: 48px;
  margin-bottom: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.hero-content p {
  font-size: 20px;
  opacity: 0.9;
  font-weight: 500;
  max-width: 600px;
  margin: 0 auto;
}

.content-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px 80px;
}

.event-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 32px;
  margin-top: 64px;
}

.loading-state, .error-state, .empty-state {
  text-align: center;
  padding: 120px 0;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border);
  border-top: 3px solid var(--primary);
  border-radius: 50%;
  animation: spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .hero-section {
    padding: 100px 24px;
  }
  
  .hero-content h1 {
    font-size: 32px;
  }
  
  .hero-content p {
    font-size: 16px;
  }
  
  .event-grid {
    gap: 24px;
    margin-top: 48px;
  }
}
</style>
