<script setup>
import { CheckCircle, Info } from 'lucide-vue-next';

const props = defineProps({
  modelValue: {
    type: [String, Array],
    default: 'Tous'
  }
});

const emit = defineEmits(['update:modelValue']);

const majors = [
  'Ingénierie',
  'Business',
  'Santé',
  'Tourisme',
  'Droit'
];

const toggleMajor = (major) => {
  if (props.modelValue === 'Tous') {
    emit('update:modelValue', major);
  } else if (props.modelValue === major) {
    emit('update:modelValue', 'Tous');
  } else {
    emit('update:modelValue', major);
  }
};
</script>

<template>
  <div class="target-picker">
    <div class="picker-options">
      <button 
        type="button"
        :class="['option-btn', { active: modelValue === 'Tous' }]"
        @click="emit('update:modelValue', 'Tous')"
      >
        <CheckCircle v-if="modelValue === 'Tous'" :size="16" />
        <span>Ouvert à tous</span>
      </button>

      <div class="divider">ou choisir une filière</div>

      <div class="majors-grid">
        <button 
          v-for="major in majors" 
          :key="major"
          type="button"
          :class="['major-btn', { active: modelValue === major }]"
          @click="toggleMajor(major)"
        >
          {{ major }}
        </button>
      </div>
    </div>
    <p class="picker-hint">
      <Info :size="14" />
      L'événement sera visible uniquement par les étudiants concernés.
    </p>
  </div>
</template>

<style scoped>
.target-picker {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.picker-options {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.option-btn {
  width: 100%;
  padding: 12px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  color: #64748b;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s;
}

.option-btn.active {
  border-color: #4f46e5;
  background-color: #f5f3ff;
  color: #4f46e5;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: #94a3b8;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e2e8f0;
}

.divider::before { margin-right: 15px; }
.divider::after { margin-left: 15px; }

.majors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}

.major-btn {
  padding: 10px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  background: white;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.major-btn:hover {
  border-color: #4f46e5;
  color: #4f46e5;
}

.major-btn.active {
  border-color: #4f46e5;
  background-color: #f5f3ff;
  color: #4f46e5;
}

.picker-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
  background: #f8fafc;
  padding: 10px;
  border-radius: 8px;
}
</style>
