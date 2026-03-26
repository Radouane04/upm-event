<script setup>
import { onMounted, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import useEvents from '../composables/useEvents';
import useAuth from '../composables/useAuth';
import useNotifications from '../composables/useNotifications';
import { 
  Calendar, 
  MapPin, 
  Users, 
  ChevronLeft, 
  Tag, 
  DollarSign, 
  User,
  CheckCircle,
  MessageSquare,
  Send,
  ThumbsUp,
  ThumbsDown
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const { 
  getEvent, 
  registerForEvent, 
  unregisterFromEvent,
  addComment, 
  toggleVote, 
  toggleDislike, 
  loading: eventLoading 
} = useEvents();
const { currentUser, userProfile } = useAuth();
const { notify } = useNotifications();

const event = ref(null);
const registering = ref(false);
const commentText = ref('');
const submittingComment = ref(false);

onMounted(async () => {
  const eventId = route.params.id;
  
  // Use onSnapshot for real-time updates on this specific event
  const unsubscribe = onSnapshot(doc(db, 'events', eventId), (docSnap) => {
    if (docSnap.exists()) {
      event.value = { id: docSnap.id, ...docSnap.data() };
    } else {
      router.push('/');
    }
  });

  return () => unsubscribe();
});

const isRegistered = computed(() => {
  return currentUser.value && event.value?.attendees?.includes(currentUser.value.uid);
});

const canRegister = computed(() => {
  if (!currentUser.value || isRegistered.value) return false;
  if (event.value?.targetAudience === 'Tous') return true;
  return event.value?.targetAudience === userProfile.value?.major;
});

const handleRegistration = async () => {
  if (!canRegister.value) return;

  registering.value = true;
  try {
    await registerForEvent(event.value.id, currentUser.value.uid);
    notify('Inscription réussie !', 'success');
  } catch (err) {
    console.error('Registration error:', err);
    notify('Échec de l\'inscription.', 'error');
  } finally {
    registering.value = false;
  }
};

const handleUnregistration = async () => {
  if (!isRegistered.value) return;

  registering.value = true;
  try {
    await unregisterFromEvent(event.value.id, currentUser.value.uid);
    notify('Inscription annulée avec succès.', 'success');
  } catch (err) {
    console.error('Unregistration error:', err);
    notify('Échec de l\'annulation de l\'inscription.', 'error');
  } finally {
    registering.value = false;
  }
};

const handleAddComment = async () => {
  if (!commentText.value.trim() || !currentUser.value) return;

  submittingComment.value = true;
  try {
    await addComment(event.value.id, {
      userId: currentUser.value.uid,
      userName: userProfile.value.displayName,
      text: commentText.value.trim()
    });
    commentText.value = '';
    notify('Commentaire ajouté !', 'success');
  } catch (err) {
    notify('Erreur lors de l\'ajout du commentaire.', 'error');
  } finally {
    submittingComment.value = false;
  }
};

const handleToggleVote = async () => {
  if (!currentUser.value) return;
  await toggleVote(event.value.id, currentUser.value.uid);
};

const handleToggleDislike = async () => {
  if (!currentUser.value) return;
  await toggleDislike(event.value.id, currentUser.value.uid);
};

const formattedDate = computed(() => {
  if (!event.value?.date) return '';
  return new Date(event.value.date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

const sortedComments = computed(() => {
  if (!event.value?.comments) return [];
  return [...event.value.comments].sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
});
</script>

<template>
  <div class="event-detail-view">
    <div v-if="!event && eventLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Chargement de l'événement...</p>
    </div>

    <div v-else-if="event" class="detail-container">
      <button class="back-btn" @click="router.back()">
        <ChevronLeft :size="20" />
        Retour
      </button>

      <div class="event-layout">
        <div class="main-content">
          <div class="image-wrapper">
            <img :src="event.imageUrl || 'https://via.placeholder.com/800x400?text=Event'" :alt="event.title" />
          </div>

          <div class="text-content">
            <div class="category-badges">
              <span class="category-badge">{{ event.category }}</span>
              <span v-if="event.isPaid" class="price-badge">{{ event.price }} DH</span>
              <span v-else class="free-badge">Gratuit</span>
            </div>

            <h1 class="title">{{ event.title }}</h1>
            
            <div class="description">
              <h2>À propos de cet événement</h2>
              <p>{{ event.description }}</p>
            </div>

            <!-- New Voting Section -->
            <div class="interactions-section">
              <div class="voting-box">
                <button 
                  :class="['interact-btn like', { active: event.votes?.includes(currentUser?.uid) }]"
                  @click="handleToggleVote"
                  :disabled="!currentUser"
                >
                  <ThumbsUp :size="20" />
                  <span>{{ event.votes?.length || 0 }}</span>
                </button>
                <button 
                  :class="['interact-btn dislike', { active: event.dislikes?.includes(currentUser?.uid) }]"
                  @click="handleToggleDislike"
                  :disabled="!currentUser"
                >
                  <ThumbsDown :size="20" />
                  <span>{{ event.dislikes?.length || 0 }}</span>
                </button>
              </div>
            </div>

            <div class="comments-section">
              <h3><MessageSquare :size="20" /> Commentaires ({{ event.comments?.length || 0 }})</h3>
              
              <div v-if="currentUser" class="comment-input-box">
                <textarea 
                  v-model="commentText" 
                  placeholder="Laissez un commentaire..."
                  rows="2"
                ></textarea>
                <button 
                  class="send-btn" 
                  :disabled="!commentText.trim() || submittingComment"
                  @click="handleAddComment"
                >
                  <Send :size="18" />
                </button>
              </div>

              <div class="comments-list">
                <div v-for="(comment, index) in sortedComments" :key="index" class="comment-item">
                  <div class="comment-avatar">{{ comment.userName?.charAt(0) }}</div>
                  <div class="comment-body">
                    <div class="comment-header">
                      <span class="user-name">{{ comment.userName }}</span>
                    </div>
                    <p class="comment-text">{{ comment.text }}</p>
                  </div>
                </div>
                <p v-if="!event.comments?.length" class="no-comments">Soyez le premier à commenter !</p>
              </div>
            </div>
          </div>
        </div>

        <aside class="sidebar">
          <div class="info-card">
            <div class="info-item">
              <div class="icon-box"><Calendar :size="24" /></div>
              <div class="info-text">
                <span class="label">Date et Heure</span>
                <span class="value">{{ formattedDate }}</span>
              </div>
            </div>

            <div class="info-item">
              <div class="icon-box"><MapPin :size="24" /></div>
              <div class="info-text">
                <span class="label">Lieu</span>
                <span class="value">{{ event.location || 'Campus UPM' }}</span>
              </div>
            </div>

            <div class="info-item">
              <div class="icon-box"><User :size="24" /></div>
              <div class="info-text">
                <span class="label">Organisateur</span>
                <span class="value">{{ event.clubName }}</span>
              </div>
            </div>

            <div class="info-item">
              <div class="icon-box"><Tag :size="24" /></div>
              <div class="info-text">
                <span class="label">Public Cible</span>
                <span class="value">{{ event.targetAudience }}</span>
              </div>
            </div>

            <div class="attendance-stat">
              <Users :size="20" />
              <span>{{ event.attendees?.length || 0 }} participants inscrits</span>
            </div>

            <button 
              v-if="!isRegistered && event.status === 'confirmed'" 
              class="register-btn" 
              :disabled="!canRegister || registering"
              @click="handleRegistration"
            >
              {{ registering ? 'Inscription...' : 'S\'inscrire maintenant' }}
            </button>
            <div v-else-if="isRegistered" class="registration-actions">
              <div class="registered-status">
                <CheckCircle :size="20" />
                <span>Vous êtes inscrit !</span>
              </div>
              <button 
                class="unregister-btn" 
                :disabled="registering"
                @click="handleUnregistration"
              >
                {{ registering ? 'Traitement...' : 'Annuler l\'inscription' }}
              </button>
            </div>
            <div v-else-if="event.status === 'poll'" class="poll-notice">
              Cet événement est en phase de sondage.
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.event-detail-view {
  min-height: 100vh;
  background-color: var(--bg-main);
  padding: 40px 24px;
}

.detail-container {
  max-width: 1200px;
  margin: 0 auto;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 24px;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.back-btn:hover {
  color: var(--primary);
  background-color: var(--primary-light);
}

.event-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
}

.main-content {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.image-wrapper {
  width: 100%;
  height: 480px;
  background: #000;
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.text-content {
  padding: 40px;
}

.category-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.category-badge, .price-badge, .free-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.category-badge {
  background-color: var(--primary-light);
  color: var(--primary);
}

.price-badge {
  background-color: #fef3c7;
  color: #92400e;
}

.free-badge {
  background-color: #d1fae5;
  color: #065f46;
}

.title {
  font-size: 40px;
  color: var(--text-main);
  font-weight: 800;
  margin-bottom: 32px;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.description h2 {
  font-size: 20px;
  color: var(--text-main);
  margin-bottom: 16px;
  font-weight: 700;
}

.description p {
  color: var(--text-muted);
  line-height: 1.7;
  font-size: 16px;
  margin-bottom: 40px;
}

/* Interactions Section */
.interactions-section {
  padding: 32px 0;
  border-top: 1px solid var(--border);
  margin-bottom: 40px;
}

.voting-box {
  display: flex;
  gap: 12px;
}

.interact-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--bg-main);
  color: var(--text-muted);
  font-weight: 700;
  font-size: 14px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.interact-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: var(--text-muted);
  color: var(--text-main);
}

.interact-btn.like.active {
  background-color: var(--primary);
  border-color: var(--primary);
  color: white;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
}

.interact-btn.dislike.active {
  background-color: var(--error);
  border-color: var(--error);
  color: white;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
}

/* Comments Section */
.comments-section h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  margin-bottom: 24px;
  color: var(--text-main);
  font-weight: 700;
}

.comment-input-box {
  display: flex;
  gap: 12px;
  margin-bottom: 40px;
  background: var(--bg-main);
  padding: 16px;
  border-radius: 16px;
  border: 1px solid var(--border);
}

.comment-input-box textarea {
  flex-grow: 1;
  padding: 12px 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  resize: none;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  background: white;
}

.comment-input-box textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.send-btn {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background-color: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-sm);
}

.send-btn:hover:not(:disabled) {
  background-color: var(--primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.send-btn:disabled {
  background-color: var(--text-muted);
  opacity: 0.5;
  cursor: not-allowed;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  display: flex;
  gap: 12px;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background-color: var(--primary-light);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
  font-size: 16px;
}

.comment-body {
  background-color: white;
  padding: 16px;
  border-radius: 12px;
  flex-grow: 1;
  border: 1px solid var(--border);
}

.user-name {
  font-weight: 700;
  font-size: 14px;
  color: var(--text-main);
}

.comment-text {
  font-size: 14px;
  color: var(--text-muted);
  margin-top: 4px;
  line-height: 1.6;
}

.no-comments {
  text-align: center;
  color: var(--text-muted);
  font-weight: 500;
  padding: 32px;
  background: var(--bg-main);
  border-radius: 16px;
  border: 2px dashed var(--border);
}

.sidebar {
  position: sticky;
  top: 96px;
}

.info-card {
  background: var(--bg-card);
  padding: 32px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 24px;
  border: 1px solid var(--border);
}

.info-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.icon-box {
  width: 48px;
  height: 48px;
  background-color: var(--primary-light);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  flex-shrink: 0;
}

.info-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.label {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.value {
  font-size: 14px;
  color: var(--text-main);
  font-weight: 700;
  line-height: 1.4;
}

.attendance-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
  padding: 14px;
  background-color: var(--bg-main);
  border-radius: 12px;
  color: var(--text-main);
  font-size: 13px;
  font-weight: 700;
}

.register-btn {
  background-color: var(--primary);
  color: white;
  padding: 16px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-sm);
}

.register-btn:hover:not(:disabled) {
  background-color: var(--primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.register-btn:disabled {
  background-color: var(--text-muted);
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.registration-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.unregister-btn {
  background: none;
  border: 1px solid var(--border);
  color: var(--text-muted);
  padding: 12px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.unregister-btn:hover:not(:disabled) {
  background-color: #fef2f2;
  color: var(--error);
  border-color: #fee2e2;
}

.registered-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 18px;
  background-color: #ecfdf5;
  color: #059669;
  border-radius: 14px;
  font-weight: 800;
}

.poll-notice {
  text-align: center;
  padding: 16px;
  background-color: #fef3c7;
  color: #92400e;
  border-radius: 12px;
  font-weight: 700;
  font-size: 13px;
  border: 1px solid #fde68a;
}

.loading-state {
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

@media (max-width: 960px) {
  .event-layout {
    grid-template-columns: 1fr;
  }
  .sidebar {
    position: static;
  }
  .image-wrapper {
    height: 320px;
  }
  .title {
    font-size: 32px;
  }
}
</style>
