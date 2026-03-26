<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { Calendar, MapPin, Users } from 'lucide-vue-next';

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

const router = useRouter();

const formattedDate = computed(() => {
  if (!props.event.date) return 'Date non définie';
  try {
    const date = new Date(props.event.date);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return props.event.date;
  }
});

const goToDetail = () => {
  router.push(`/event/${props.event.id}`);
};
</script>

<template>
  <div class="event-card" @click="goToDetail">
    <div class="card-image">
      <img :src="event.imageUrl || 'https://via.placeholder.com/400x200?text=UPM+Event'" :alt="event.title" />
      <div class="badges">
        <span :class="['badge', event.isPaid ? 'badge-paid' : 'badge-free']">
          {{ event.isPaid ? `${event.price} DH` : 'Gratuit' }}
        </span>
        <span v-if="event.targetAudience !== 'Tous'" class="badge badge-major">
          {{ event.targetAudience }}
        </span>
      </div>
    </div>

    <div class="card-content">
      <p class="club-name">{{ event.clubName || 'Club Étudiant' }}</p>
      <h3 class="event-title">{{ event.title }}</h3>
      
      <div class="event-info">
        <div class="info-item">
          <Calendar :size="16" />
          <span>{{ formattedDate }}</span>
        </div>
        <div class="info-item">
          <MapPin :size="16" />
          <span>{{ event.location || 'Campus UPM' }}</span>
        </div>
        <div class="info-item">
          <Users :size="16" />
          <span>{{ event.attendees?.length || 0 }} inscrits</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.event-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.event-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-light);
}

.card-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.event-card:hover .card-image img {
  transform: scale(1.05);
}

.badges {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 1;
}

.badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: var(--shadow-sm);
}

.badge-free {
  background-color: rgba(16, 185, 129, 0.9);
  color: white;
}

.badge-paid {
  background-color: rgba(37, 99, 235, 0.9);
  color: white;
}

.badge-major {
  background-color: rgba(255, 255, 255, 0.9);
  color: var(--text-main);
  border: 1px solid var(--border);
}

.card-content {
  padding: 20px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.club-name {
  font-size: 12px;
  color: var(--primary);
  font-weight: 700;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.event-title {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-main);
  margin-bottom: 16px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.event-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
}

.info-item svg {
  color: var(--primary);
  opacity: 0.8;
}
</style>
