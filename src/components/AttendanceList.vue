<script setup>
import { ref, onMounted } from 'vue';
import { User, Mail, GraduationCap, UserMinus } from 'lucide-vue-next';
import useEvents from '../composables/useEvents';
import useNotifications from '../composables/useNotifications';

const props = defineProps({
  userIds: {
    type: Array,
    default: () => []
  },
  eventId: {
    type: String,
    default: ''
  },
  isOwner: {
    type: Boolean,
    default: false
  }
});

const { fetchAttendees, unregisterFromEvent } = useEvents();
const { notify } = useNotifications();
const attendees = ref([]);
const loading = ref(true);
const removingId = ref(null);

onMounted(async () => {
  if (props.userIds && props.userIds.length > 0) {
    attendees.value = await fetchAttendees(props.userIds);
  }
  loading.value = false;
});

const handleRemoveParticipant = async (userId) => {
  if (!window.confirm('Voulez-vous vraiment retirer cet étudiant de la liste des inscrits ?')) return;

  removingId.value = userId;
  try {
    await unregisterFromEvent(props.eventId, userId);
    attendees.value = attendees.value.filter(a => a.uid !== userId);
    notify('Participant retiré avec succès.', 'success');
  } catch (err) {
    console.error('Error removing participant:', err);
    notify('Erreur lors de la suppression du participant.', 'error');
  } finally {
    removingId.value = null;
  }
};
</script>

<template>
  <div class="attendance-list">
    <div v-if="loading" class="loading-inline">
      <div class="spinner-small"></div>
      <span>Chargement de la liste...</span>
    </div>

    <div v-else-if="attendees.length === 0" class="empty-list">
      <p>Aucun participant inscrit pour le moment.</p>
    </div>

    <div v-else class="attendees-grid">
      <div v-for="user in attendees" :key="user.uid" class="attendee-card">
        <div class="avatar">
          <User :size="20" />
        </div>
        <div class="user-info">
          <span class="name">{{ user.displayName }}</span>
          <div class="meta">
            <div class="meta-item">
              <Mail :size="12" />
              <span>{{ user.email }}</span>
            </div>
            <div v-if="user.major" class="meta-item">
              <GraduationCap :size="12" />
              <span>{{ user.major }}</span>
            </div>
          </div>
        </div>
        <button 
          v-if="isOwner" 
          class="remove-btn" 
          @click="handleRemoveParticipant(user.uid)"
          :disabled="removingId === user.uid"
          title="Retirer le participant"
        >
          <UserMinus :size="16" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.attendance-list {
  width: 100%;
}

.attendees-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 15px;
}

.attendee-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #f1f5f9;
  position: relative;
}

.remove-btn {
  position: absolute;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover:not(:disabled) {
  background-color: #fef2f2;
  color: #ef4444;
}

.remove-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.avatar {
  width: 36px;
  height: 36px;
  background-color: #eff6ff;
  color: #3b82f6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-info {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.name {
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
}

.meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 2px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 11px;
}

.loading-inline {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
  font-size: 14px;
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #e2e8f0;
  border-top: 2px solid #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.empty-list {
  padding: 20px;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px dashed #e2e8f0;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 480px) {
  .attendees-grid {
    grid-template-columns: 1fr;
  }
}
</style>
