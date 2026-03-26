<script setup>
import { ref, watch } from 'vue';
import { Search, Filter } from 'lucide-vue-next';

const emit = defineEmits(['search', 'filter']);

const searchQuery = ref('');
const selectedCategory = ref('Tous');

const categories = [
  'Tous',
  'Conférence',
  'Atelier',
  'Sport',
  'Culture',
  'Soirée',
  'Autre'
];

watch(searchQuery, (newVal) => {
  emit('search', newVal);
});

watch(selectedCategory, (newVal) => {
  emit('filter', newVal);
});
</script>

<template>
  <div class="filter-section">
    <div class="search-bar">
      <Search :size="20" class="search-icon" />
      <input 
        type="text" 
        v-model="searchQuery" 
        placeholder="Rechercher un événement..." 
      />
    </div>

    <div class="category-filters">
      <Filter :size="18" class="filter-icon" />
      <div class="category-list">
        <button 
          v-for="cat in categories" 
          :key="cat"
          :class="['filter-btn', { active: selectedCategory === cat }]"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filter-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: var(--bg-card);
  padding: 32px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  margin-top: -40px;
  position: relative;
  z-index: 10;
  border: 1px solid var(--border);
}

.search-bar {
  position: relative;
  width: 100%;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-bar input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 15px;
  font-weight: 500;
  background: var(--bg-main);
  transition: all 0.2s ease;
  color: var(--text-main);
}

.search-bar input:focus {
  outline: none;
  border-color: var(--primary);
  background: white;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
}

.search-bar input::placeholder {
  color: var(--text-muted);
}

.category-filters {
  display: flex;
  align-items: center;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none; /* Hide scrollbar Firefox */
}

.category-filters::-webkit-scrollbar {
  display: none; /* Hide scrollbar Chrome/Safari */
}

.filter-icon {
  color: var(--text-muted);
  flex-shrink: 0;
}

.category-list {
  display: flex;
  gap: 8px;
}

.filter-btn {
  padding: 8px 20px;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background: white;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-light);
}

.filter-btn.active {
  background-color: var(--primary);
  color: white;
  border-color: var(--primary);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
}

@media (max-width: 768px) {
  .filter-section {
    padding: 20px;
    margin-top: -20px;
    gap: 16px;
  }
  
  .category-filters {
    gap: 12px;
  }
}
</style>
