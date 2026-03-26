<script setup>
import { computed } from 'vue';
import { ThumbsUp, ThumbsDown } from 'lucide-vue-next';

const props = defineProps({
  votes: {
    type: Array,
    default: () => []
  },
  dislikes: {
    type: Array,
    default: () => []
  },
  userId: {
    type: String,
    required: false
  }
});

const emit = defineEmits(['toggle-vote', 'toggle-dislike']);

const hasVoted = computed(() => {
  return props.userId && props.votes.includes(props.userId);
});

const hasDisliked = computed(() => {
  return props.userId && props.dislikes && props.dislikes.includes(props.userId);
});

const voteCount = computed(() => props.votes.length);
const dislikeCount = computed(() => props.dislikes?.length || 0);
</script>

<template>
  <div class="vote-actions-container">
    <button 
      :class="['vote-btn like', { 'voted': hasVoted }]" 
      @click.stop="emit('toggle-vote')"
      :disabled="!userId || hasDisliked"
    >
      <ThumbsUp :size="18" :fill="hasVoted ? 'currentColor' : 'none'" />
      <span class="vote-badge">{{ voteCount }}</span>
    </button>

    <button 
      :class="['vote-btn dislike', { 'disliked': hasDisliked }]" 
      @click.stop="emit('toggle-dislike')"
      :disabled="!userId || hasVoted"
    >
      <ThumbsDown :size="18" :fill="hasDisliked ? 'currentColor' : 'none'" />
      <span class="vote-badge">{{ dislikeCount }}</span>
    </button>
  </div>
</template>

<style scoped>
.vote-actions-container {
  display: flex;
  gap: 10px;
}

.vote-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  border: 2px solid #e2e8f0;
  background: white;
  color: #64748b;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.vote-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.vote-btn.like:hover:not(:disabled) {
  border-color: #10b981;
  color: #10b981;
}

.vote-btn.dislike:hover:not(:disabled) {
  border-color: #ef4444;
  color: #ef4444;
}

.vote-btn.voted {
  background-color: #10b981;
  border-color: #10b981;
  color: white;
}

.vote-btn.disliked {
  background-color: #ef4444;
  border-color: #ef4444;
  color: white;
}

.vote-badge {
  font-size: 13px;
}

.vote-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.vote-btn:active:not(:disabled) {
  transform: scale(0.95);
}
</style>
