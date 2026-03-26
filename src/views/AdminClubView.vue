<script setup>
import { onMounted, ref, watch, computed, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { auth, db } from '../firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import useAuth from '../composables/useAuth';
import useNotifications from '../composables/useNotifications';
import AttendanceList from '../components/AttendanceList.vue';
import { 
  Plus, 
  Users, 
  ThumbsUp, 
  ThumbsDown,
  Calendar, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Trash2,
  Edit,
  ArrowRightCircle
} from 'lucide-vue-next';

const router = useRouter();
const { currentUser, userProfile } = useAuth();
const { notify } = useNotifications();
const clubEvents = ref([]);
const loading = ref(true);
const expandedEvent = ref(null);
const currentTab = ref('events'); // 'events' or 'polls'

const confirmedEvents = computed(() => clubEvents.value.filter(e => e.status === 'confirmed'));
const pollEvents = computed(() => clubEvents.value.filter(e => e.status === 'poll'));

const toggleExpand = (eventId) => {
  if (expandedEvent.value === eventId) {
    expandedEvent.value = null;
  } else {
    expandedEvent.value = eventId;
  }
};

const stats = computed(() => {
  const totalEvents = clubEvents.value.length;
  const totalInscrits = clubEvents.value.reduce((acc, event) => acc + (event.attendees?.length || 0), 0);
  const totalVotes = clubEvents.value.reduce((acc, event) => acc + (event.votes?.length || 0), 0);
  const totalDislikes = clubEvents.value.reduce((acc, event) => acc + (event.dislikes?.length || 0), 0);
  const activePolls = clubEvents.value.filter(e => e.status === 'poll').length;
  
  return { totalEvents, totalInscrits, totalVotes, totalDislikes, activePolls };
});

const loadClubEvents = () => {
  const uid = currentUser.value?.uid;
  if (!uid) return;
  
  loading.value = true;
  const q = query(
    collection(db, 'events'),
    where('clubId', '==', uid)
  );

  return onSnapshot(q, (snapshot) => {
    clubEvents.value = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    loading.value = false;
  }, (error) => {
    console.error("Firestore error:", error);
    loading.value = false;
  });
};

let unsubscribe = null;

watch(currentUser, (newUser) => {
  if (newUser && !unsubscribe) {
    unsubscribe = loadClubEvents();
  }
}, { immediate: true });

onMounted(() => {
  if (currentUser.value) {
    unsubscribe = loadClubEvents();
  }
});

onUnmounted(() => {
  if (unsubscribe) unsubscribe();
});

const convertToEvent = async (event) => {
  if (!confirm(`Voulez-vous vraiment transformer "${event.title}" en événement officiel ?`)) return;
  
  try {
    await updateDoc(doc(db, 'events', event.id), {
      status: 'confirmed',
      isPoll: false
    });
    notify('Sondage transformé en événement !', 'success');
  } catch (err) {
    notify('Erreur lors de la transformation.', 'error');
  }
};

const deleteEvent = async (id) => {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) return;
  
  try {
    await deleteDoc(doc(db, 'events', id));
    notify('Événement supprimé.', 'success');
  } catch (err) {
    notify('Erreur lors de la suppression.', 'error');
  }
};

const editEvent = (id) => {
  router.push(`/create-event?edit=${id}`);
};

const getStatusLabel = (status) => {
  return status === 'poll' ? 'En Sondage' : 'Confirmé';
};

const formatEventDate = (dateStr) => {
  if (!dateStr) return 'Date non définie';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
};
</script>

<template>
  <div class="admin-view">
    <div class="container">
      <header class="admin-header">
        <div class="header-text">
          <h1>Tableau de Bord Club</h1>
          <p>Gérez vos événements et suivez l'engagement des étudiants.</p>
        </div>
        <button class="create-btn" @click="router.push('/create-event')">
          <Plus :size="20" />
          Nouvel Événement
        </button>
      </header>

      <!-- Dashboard Stats -->
      <div v-if="!loading" class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon purple"><Calendar :size="24" /></div>
          <div class="stat-info">
            <span class="stat-label">Total Événements</span>
            <span class="stat-value">{{ stats.totalEvents }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue"><Users :size="24" /></div>
          <div class="stat-info">
            <span class="stat-label">Total Inscriptions</span>
            <span class="stat-value">{{ stats.totalInscrits }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><ThumbsUp :size="24" /></div>
          <div class="stat-info">
            <span class="stat-label">Total Votes</span>
            <span class="stat-value">{{ stats.totalVotes }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red"><ThumbsDown :size="24" /></div>
          <div class="stat-info">
            <span class="stat-label">Total Dislikes</span>
            <span class="stat-value">{{ stats.totalDislikes }}</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><BarChart3 :size="24" /></div>
          <div class="stat-info">
            <span class="stat-label">Sondages Actifs</span>
            <span class="stat-value">{{ stats.activePolls }}</span>
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement de vos statistiques...</p>
      </div>

      <div v-else-if="userProfile?.role !== 'club'" class="error-state">
        <div class="empty-icon"><Settings :size="48" /></div>
        <h3>Accès Refusé</h3>
        <p>Seuls les comptes "Club" peuvent accéder au tableau de bord.</p>
        <button class="btn-primary" @click="router.push('/')">Retour à l'accueil</button>
      </div>

      <div v-else-if="clubEvents.length === 0" class="empty-state">
        <div class="empty-icon">
          <Calendar :size="48" />
        </div>
        <h3>Aucun événement créé</h3>
        <p>Commencez par créer votre premier événement pour dynamiser le campus !</p>
        <button class="btn-primary" @click="router.push('/create-event')">Créer un événement</button>
      </div>

      <div v-else class="admin-content">
        <!-- Tab Navigation -->
        <div class="admin-tabs">
          <button 
            :class="['tab-btn', { active: currentTab === 'events' }]" 
            @click="currentTab = 'events'"
          >
            Événements Confirmés
            <span class="tab-count">{{ confirmedEvents.length }}</span>
          </button>
          <button 
            :class="['tab-btn', { active: currentTab === 'polls' }]" 
            @click="currentTab = 'polls'"
          >
            Sondages en cours
            <span class="tab-count">{{ pollEvents.length }}</span>
          </button>
        </div>

        <!-- Filtered List -->
        <div class="event-list">
          <div v-if="currentTab === 'events' && confirmedEvents.length === 0" class="tab-empty">
            <p>Vous n'avez pas encore d'événements confirmés.</p>
          </div>
          <div v-if="currentTab === 'polls' && pollEvents.length === 0" class="tab-empty">
            <p>Vous n'avez pas de sondages en cours.</p>
          </div>

          <div 
            v-for="event in (currentTab === 'events' ? confirmedEvents : pollEvents)" 
            :key="event.id" 
            class="admin-event-wrapper"
          >
            <div class="admin-event-card">
              <div class="event-thumb">
                <img :src="event.imageUrl" :alt="event.title" />
              </div>
              
              <div class="event-details">
                <div class="event-header">
                  <span :class="['status-tag', event.status]">
                    {{ getStatusLabel(event.status) }}
                  </span>
                  <h3 @click="router.push(`/event/${event.id}`)">{{ event.title }}</h3>
                </div>

                <div class="event-stats">
                  <div class="stat-item clickable" @click="toggleExpand(event.id)">
                    <Users :size="16" />
                    <span><strong>{{ event.attendees?.length || 0 }}</strong> Inscrits</span>
                    <component :is="expandedEvent === event.id ? ChevronUp : ChevronDown" :size="14" />
                  </div>
                  <div class="stat-item">
                    <ThumbsUp :size="16" />
                    <span><strong>{{ event.votes?.length || 0 }}</strong> Likes</span>
                  </div>
                  <div class="stat-item">
                    <ThumbsDown :size="16" />
                    <span><strong>{{ event.dislikes?.length || 0 }}</strong> Dislikes</span>
                  </div>
                  <div class="stat-item">
                    <Calendar :size="16" />
                    <span>{{ formatEventDate(event.date) }}</span>
                  </div>
                </div>
              </div>

              <div class="event-actions">
                <button v-if="event.status === 'poll'" class="action-btn convert" @click="convertToEvent(event)">
                  <ArrowRightCircle :size="18" />
                  Confirmer
                </button>
                <button class="action-btn edit" @click="editEvent(event.id)">
                  <Edit :size="18" />
                  Éditer
                </button>
                <button class="action-btn delete" @click="deleteEvent(event.id)">
                  <Trash2 :size="18" />
                  Supprimer
                </button>
              </div>
            </div>

            <!-- Attendance List Dropdown -->
            <transition name="slide">
              <div v-if="expandedEvent === event.id" class="attendance-dropdown">
                <div class="dropdown-header">
                  <h4>Liste des Inscrits</h4>
                  <span class="count">{{ event.attendees?.length || 0 }} étudiants</span>
                </div>
                <AttendanceList 
                  :userIds="event.attendees || []" 
                  :eventId="event.id"
                  :isOwner="true"
                />
              </div>
            </transition>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-view {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 40px 20px;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
}

.header-text h1 {
  font-size: 28px;
  color: #1e293b;
  font-weight: 800;
  margin-bottom: 5px;
}

.header-text p {
  color: #64748b;
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #4f46e5;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.create-btn:hover {
  background-color: #4338ca;
  transform: translateY(-2px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.purple { background: #f5f3ff; color: #7c3aed; }
.stat-icon.blue { background: #eff6ff; color: #3b82f6; }
.stat-icon.orange { background: #fff7ed; color: #f59e0b; }
.stat-icon.red { background: #fef2f2; color: #ef4444; }
.stat-icon.green { background: #ecfdf5; color: #10b981; }

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}

.stat-value {
  font-size: 20px;
  font-weight: 800;
  color: #1e293b;
}

/* Admin Tabs */
.admin-tabs {
  display: flex;
  gap: 15px;
  margin-bottom: 30px;
  border-bottom: 2px solid #f1f5f9;
  padding-bottom: 2px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 24px;
  border: none;
  background: none;
  color: #64748b;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  font-size: 15px;
}

.tab-btn:hover {
  color: #005a8d;
}

.tab-btn.active {
  color: #005a8d;
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 3px;
  background-color: #005a8d;
  border-radius: 10px;
}

.tab-count {
  background: #f1f5f9;
  color: #64748b;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 12px;
}

.tab-btn.active .tab-count {
  background: #eff6ff;
  color: #005a8d;
}

.tab-empty {
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 16px;
  color: #94a3b8;
  font-style: italic;
  border: 2px dashed #f1f5f9;
}

.event-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.admin-event-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.admin-event-card {
  background: white;
  border-radius: 12px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  z-index: 2;
}

.stat-item.clickable {
  cursor: pointer;
  padding: 4px 8px;
  background: #f1f5f9;
  border-radius: 6px;
  transition: all 0.2s;
}

.stat-item.clickable:hover {
  background: #e2e8f0;
  color: #4f46e5;
}

.attendance-dropdown {
  background: white;
  border-radius: 0 0 12px 12px;
  padding: 20px;
  margin-top: -15px;
  border: 1px solid #e2e8f0;
  border-top: none;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
  z-index: 1;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f1f5f9;
}

.dropdown-header h4 {
  font-size: 14px;
  color: #1e293b;
  font-weight: 700;
}

.dropdown-header .count {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}

.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease-out;
  max-height: 800px;
  overflow: hidden;
}

.slide-enter-from, .slide-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.event-thumb {
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.event-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.event-details {
  flex-grow: 1;
}

.event-header {
  margin-bottom: 12px;
}

.status-tag {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 5px;
  display: inline-block;
}

.status-tag.poll {
  background-color: #fef3c7;
  color: #92400e;
}

.status-tag.confirmed {
  background-color: #dcfce7;
  color: #166534;
}

.event-header h3 {
  font-size: 18px;
  color: #1e293b;
  font-weight: 700;
  cursor: pointer;
}

.event-header h3:hover {
  color: #4f46e5;
}

.event-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 14px;
}

.stat-item strong {
  color: #1e293b;
}

.event-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #f1f5f9;
  color: #475569;
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  width: 110px;
}

.action-btn:hover {
  background-color: #e2e8f0;
  color: #1e293b;
}

.action-btn.convert {
  background-color: #ecfdf5;
  color: #059669;
}

.action-btn.convert:hover {
  background-color: #d1fae5;
}

.action-btn.delete {
  background-color: #fef2f2;
  color: #dc2626;
}

.action-btn.delete:hover {
  background-color: #fee2e2;
}

.loading-state {
  text-align: center;
  padding: 60px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: white;
  border-radius: 16px;
  border: 2px dashed #e2e8f0;
}

.empty-icon {
  color: #cbd5e1;
  margin-bottom: 20px;
}

.empty-state h3 {
  font-size: 20px;
  color: #1e293b;
  margin-bottom: 10px;
}

.empty-state p {
  color: #64748b;
  margin-bottom: 25px;
}

.btn-primary {
  background-color: #4f46e5;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .admin-event-card {
    flex-direction: column;
    align-items: stretch;
  }
  .event-thumb {
    width: 100%;
    height: 150px;
  }
  .event-actions {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .action-btn {
    flex: 1;
    justify-content: center;
    width: auto;
  }
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
