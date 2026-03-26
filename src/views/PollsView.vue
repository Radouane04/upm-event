<script setup>
import { onMounted, watch } from 'vue';
import useEvents from '../composables/useEvents';
import useAuth from '../composables/useAuth';
import VoteAction from '../components/VoteAction.vue';
import { Calendar, Users, ThumbsUp, MessageSquare } from 'lucide-vue-next';
import { useRouter } from 'vue-router';

const { polls, loading, error, fetchPolls, toggleVote, toggleDislike } = useEvents();
const { currentUser, userProfile, loading: authLoading } = useAuth();
const router = useRouter();

onMounted(() => {
  if (!authLoading.value) {
    fetchPolls(userProfile.value?.major, userProfile.value?.role);
  }
});

watch([userProfile, authLoading], ([newProfile, newAuthLoading]) => {
  if (!newAuthLoading) {
    fetchPolls(newProfile?.major, newProfile?.role);
  }
}, { immediate: true });

const handleVote = async (eventId) => {
  if (!currentUser.value) return;
  try {
    await toggleVote(eventId, currentUser.value.uid);
  } catch (err) {
    console.error('Error voting:', err);
  }
};

const handleDislike = async (eventId) => {
  if (!currentUser.value) return;
  try {
    await toggleDislike(eventId, currentUser.value.uid);
  } catch (err) {
    console.error('Error disliking:', err);
  }
};

const getStatusLabel = (status) => {
  return status === 'poll' ? 'En Sondage' : 'Confirmé';
};

const formatEventDate = (dateStr) => {
  if (!dateStr) return 'Date à définir';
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
  <div class="polls-view">
    <header class="page-header">
      <div class="header-content">
        <h1>Boîte à Idées</h1>
        <p>Votez pour les événements que vous aimeriez voir sur le campus !</p>
      </div>
    </header>

    <main class="content-container">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement des idées...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
      </div>

      <div v-else-if="polls.length === 0" class="empty-state">
        <p>Aucune idée en cours de vote pour le moment.</p>
      </div>

      <div v-else class="poll-grid">
        <div v-for="poll in polls" :key="poll.id" class="poll-card">
          <div class="poll-image">
            <img :src="poll.imageUrl || 'https://via.placeholder.com/400x200?text=Idea'" :alt="poll.title" />
          </div>
          
          <div class="poll-content">
            <div class="poll-header">
              <span class="club-tag">{{ poll.clubName }}</span>
              <h3 class="poll-title" @click="router.push(`/event/${poll.id}`)">{{ poll.title }}</h3>
              <p class="poll-description">{{ poll.description }}</p>
            </div>

            <div class="poll-footer">
              <div class="poll-meta">
                <div class="meta-item">
                  <Calendar :size="16" />
                  <span>{{ formatEventDate(poll.date) }}</span>
                </div>
                <div class="meta-item">
                  <ThumbsUp :size="16" />
                  <span>{{ poll.votes?.length || 0 }}</span>
                </div>
                <div class="meta-item clickable" @click="router.push(`/event/${poll.id}`)">
                  <MessageSquare :size="16" />
                  <span>{{ poll.comments?.length || 0 }}</span>
                </div>
              </div>

              <VoteAction 
                :votes="poll.votes || []" 
                :dislikes="poll.dislikes || []"
                :userId="currentUser?.uid" 
                @toggle-vote="handleVote(poll.id)" 
                @toggle-dislike="handleDislike(poll.id)"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.polls-view {
  min-height: 100vh;
  background-color: #f8fafc;
}

.page-header {
  background-color: white;
  padding: 60px 20px;
  text-align: center;
  border-bottom: 1px solid #e2e8f0;
}

.header-content h1 {
  font-size: 32px;
  color: #1e293b;
  margin-bottom: 10px;
  font-weight: 800;
}

.header-content p {
  font-size: 16px;
  color: #64748b;
}

.content-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 20px;
}

.poll-grid {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.poll-card {
  display: flex;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
}

.poll-image {
  width: 300px;
  flex-shrink: 0;
}

.poll-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.poll-content {
  padding: 25px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.poll-header {
  margin-bottom: 20px;
}

.club-tag {
  font-size: 11px;
  font-weight: 800;
  color: #005a8d;
  text-transform: uppercase;
  margin-bottom: 10px;
  display: inline-block;
  background: #eff6ff;
  padding: 4px 10px;
  border-radius: 6px;
}

.poll-title {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 12px;
  cursor: pointer;
  transition: color 0.2s;
}

.poll-title:hover {
  color: #005a8d;
}

.poll-description {
  color: #475569;
  font-size: 15px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 20px;
}

.poll-footer {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
}

.poll-meta {
  display: flex;
  gap: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
}

.meta-item.clickable {
  cursor: pointer;
  transition: all 0.2s;
}

.meta-item.clickable:hover {
  color: #005a8d;
  transform: translateY(-1px);
}

.loading-state, .error-state, .empty-state {
  text-align: center;
  padding: 100px 0;
  color: #64748b;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #005a8d;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .poll-card {
    flex-direction: column;
  }
  .poll-image {
    width: 100%;
    height: 220px;
  }
  .poll-footer {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }
  .poll-meta {
    justify-content: space-between;
  }
}
</style>
