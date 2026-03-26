<script setup>
import { ref, watch } from 'vue';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-vue-next';
import useCloudinary from '../composables/useCloudinary';

const props = defineProps({
  initialUrl: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['uploaded', 'error']);

const { uploadImage } = useCloudinary();
const uploading = ref(false);
const progress = ref(0);
const imageUrl = ref(props.initialUrl);
const error = ref('');

watch(() => props.initialUrl, (newVal) => {
  if (newVal) imageUrl.value = newVal;
});

const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  // Basic validation
  if (!file.type.startsWith('image/')) {
    error.value = 'Veuillez sélectionner une image valide.';
    return;
  }

  if (file.size > 5 * 1024 * 1024) { // 5MB limit
    error.value = 'L\'image est trop volumineuse (max 5MB).';
    return;
  }

  uploading.value = true;
  error.value = '';
  progress.value = 20; // Simulate initial progress

  try {
    const url = await uploadImage(file);
    imageUrl.value = url;
    progress.value = 100;
    emit('uploaded', url);
  } catch (err) {
    error.value = err.message;
    emit('error', err.message);
  } finally {
    uploading.value = false;
  }
};

const removeImage = () => {
  imageUrl.value = '';
  progress.value = 0;
  emit('uploaded', '');
};
</script>

<template>
  <div class="image-uploader">
    <div v-if="!imageUrl && !uploading" class="upload-placeholder">
      <input 
        type="file" 
        id="image-input" 
        accept="image/*" 
        @change="handleFileChange" 
        hidden 
      />
      <label for="image-input" class="upload-label">
        <Upload :size="32" />
        <span>Cliquez pour uploader une affiche</span>
        <span class="hint">JPG, PNG ou WEBP (Max 5MB)</span>
      </label>
    </div>

    <div v-if="uploading" class="uploading-state">
      <div class="progress-container">
        <div class="progress-bar" :style="{ width: progress + '%' }"></div>
      </div>
      <p>Envoi vers Cloudinary...</p>
    </div>

    <div v-if="imageUrl" class="preview-state">
      <img :src="imageUrl" alt="Preview" />
      <button class="remove-btn" @click="removeImage">
        <X :size="16" />
      </button>
      <div class="success-badge">
        <CheckCircle :size="16" />
        <span>Image uploadée</span>
      </div>
    </div>

    <div v-if="error" class="error-state">
      <AlertCircle :size="16" />
      <span>{{ error }}</span>
    </div>
  </div>
</template>

<style scoped>
.image-uploader {
  width: 100%;
  min-height: 200px;
  border: 2px dashed var(--border);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-main);
  overflow: hidden;
  position: relative;
  transition: all 0.2s ease;
}

.image-uploader:hover {
  border-color: var(--primary);
  background-color: var(--primary-light);
}

.upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  color: var(--text-muted);
  padding: 48px;
  width: 100%;
  text-align: center;
}

.upload-label svg {
  color: var(--primary);
  opacity: 0.8;
}

.upload-label span {
  font-weight: 700;
  font-size: 15px;
  color: var(--text-main);
}

.hint {
  font-size: 12px;
  font-weight: 500 !important;
  color: var(--text-muted) !important;
  opacity: 0.8;
}

.uploading-state {
  width: 100%;
  padding: 48px;
  text-align: center;
}

.progress-container {
  width: 100%;
  height: 6px;
  background-color: var(--border);
  border-radius: 9999px;
  margin-bottom: 16px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background-color: var(--primary);
  transition: width 0.3s ease;
  border-radius: 9999px;
}

.preview-state {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
}

.preview-state img {
  width: 100%;
  height: 280px;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: rgba(0, 0, 0, 0.4);
  color: white;
  border: none;
  border-radius: 10px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all 0.2s ease;
}

.remove-btn:hover {
  background-color: var(--error);
  transform: scale(1.1);
}

.success-badge {
  position: absolute;
  bottom: 12px;
  left: 12px;
  background-color: rgba(16, 185, 129, 0.9);
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: var(--shadow-sm);
}

.error-state {
  color: var(--error);
  font-size: 13px;
  font-weight: 600;
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px;
  background: #fef2f2;
  border-radius: 8px;
}
</style>
