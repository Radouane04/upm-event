<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { auth, db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import useEvents from '../composables/useEvents';
import useAuth from '../composables/useAuth';
import useNotifications from '../composables/useNotifications';
import ImageUploader from '../components/ImageUploader.vue';
import TargetAudiencePicker from '../components/TargetAudiencePicker.vue';
import { ChevronLeft, Save, Info } from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();
const { addEvent } = useEvents();
const { userProfile, currentUser } = useAuth();
const { notify } = useNotifications();

const loading = ref(false);
const error = ref('');
const isEditing = ref(false);
const eventId = ref(null);

const form = reactive({
  title: '',
  description: '',
  date: '',
  time: '',
  location: '',
  category: '',
  isPaid: false,
  price: 0,
  targetAudience: 'Tous',
  imageUrl: '',
  isPoll: false
});

const loadEventData = async (id) => {
  loading.value = true;
  try {
    const docSnap = await getDoc(doc(db, 'events', id));
    if (docSnap.exists()) {
      const data = docSnap.data();
      // Update form fields individually to keep reactivity and avoid overwriting needed metadata
      form.title = data.title || '';
      form.description = data.description || '';
      form.date = data.date || '';
      form.time = data.time || '';
      form.location = data.location || '';
      form.category = data.category || '';
      form.isPaid = data.isPaid || false;
      form.price = data.price || 0;
      form.targetAudience = data.targetAudience || 'Tous';
      form.imageUrl = data.imageUrl || '';
      form.isPoll = data.isPoll || false;
    }
  } catch (err) {
    console.error("Error loading event:", err);
    notify('Erreur lors de la récupération de l\'événement.', 'error');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (route.query.edit) {
    isEditing.value = true;
    eventId.value = route.query.edit;
    loadEventData(eventId.value);
  }
});

// Watch for route changes to handle case when user clicks "New Event" while editing
watch(() => route.query.edit, (newEditId) => {
  if (newEditId) {
    isEditing.value = true;
    eventId.value = newEditId;
    loadEventData(newEditId);
  } else {
    isEditing.value = false;
    eventId.value = null;
    // Reset form
    Object.assign(form, {
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      category: '',
      isPaid: false,
      price: 0,
      targetAudience: 'Tous',
      imageUrl: '',
      isPoll: false
    });
  }
});

const categories = [
  'Conférence',
  'Atelier',
  'Sport',
  'Culture',
  'Soirée',
  'Autre'
];

const majors = [
  'Tous',
  'Ingénierie',
  'Business',
  'Santé',
  'Tourisme',
  'Droit'
];

const handleImageUploaded = (url) => {
  form.imageUrl = url;
};

const handleSubmit = async () => {
  // Simple validation
  if (!form.title || !form.description || !form.date || !form.category) {
    error.value = 'Veuillez remplir tous les champs obligatoires.';
    return;
  }

  if (form.isPaid && form.price <= 0) {
    error.value = 'Le prix doit être supérieur à 0 pour un événement payant.';
    return;
  }

  if (!form.imageUrl) {
    error.value = 'Veuillez uploader une affiche pour votre événement.';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const currentUid = currentUser.value?.uid;
    const currentDisplayName = userProfile.value?.displayName || 'Club';

    if (!currentUid) {
      throw new Error("Vous devez être connecté pour publier un événement.");
    }

    // Ensure price is 0 if event is free
    const finalPrice = form.isPaid ? Number(form.price) : 0;

    // Create a clean data object for Firestore
    const eventData = {
      title: form.title.trim(),
      description: form.description.trim(),
      date: form.date,
      time: form.time || '',
      location: form.location.trim() || 'Campus UPM',
      category: form.category,
      isPaid: !!form.isPaid,
      price: finalPrice,
      targetAudience: form.targetAudience,
      imageUrl: form.imageUrl,
      isPoll: !!form.isPoll,
      status: form.isPoll ? 'poll' : 'confirmed'
    };

    console.log("Enregistrement de l'événement:", eventData);

    if (isEditing.value) {
      if (!eventId.value) throw new Error("Identifiant de l'événement manquant.");
      
      await updateDoc(doc(db, 'events', eventId.value), eventData);
      notify('Événement mis à jour avec succès !', 'success');
    } else {
      const newEventData = {
        ...eventData,
        clubId: currentUid,
        clubName: currentDisplayName
      };

      await addEvent(newEventData);
      notify('Événement créé avec succès !', 'success');
    }
    router.push('/admin');
  } catch (err) {
    console.error('Erreur lors de l\'enregistrement:', err);
    error.value = err.message || 'Une erreur est survenue lors de l\'enregistrement.';
    notify('Erreur lors de l\'enregistrement.', 'error');
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="create-event-view">
    <div class="container">
      <header class="page-header">
        <button class="back-btn" @click="router.back()">
          <ChevronLeft :size="20" />
          Retour au Dashboard
        </button>
        <h1>{{ isEditing ? 'Modifier l\'événement' : 'Créer un nouvel événement' }}</h1>
        <p>{{ isEditing ? 'Mettez à jour les informations de votre publication.' : 'Proposez une nouvelle activité ou lancez un sondage auprès des étudiants.' }}</p>
      </header>

      <form @submit.prevent="handleSubmit" class="event-form">
        <div class="form-grid">
          <div class="main-form">
            <div class="card">
              <div class="form-group">
                <label for="title">Titre de l'événement *</label>
                <input 
                  type="text" 
                  id="title" 
                  v-model="form.title" 
                  placeholder="Ex: Hackathon UPM 2026" 
                  required
                />
              </div>

              <div class="form-group">
                <label for="description">Description détaillée *</label>
                <textarea 
                  id="description" 
                  v-model="form.description" 
                  rows="6" 
                  placeholder="Décrivez votre événement en quelques lignes..." 
                  required
                ></textarea>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="date">Date *</label>
                  <input type="date" id="date" v-model="form.date" required />
                </div>
                <div class="form-group">
                  <label for="time">Heure</label>
                  <input type="time" id="time" v-model="form.time" />
                </div>
              </div>

              <div class="form-group">
                <label for="location">Lieu</label>
                <input 
                  type="text" 
                  id="location" 
                  v-model="form.location" 
                  placeholder="Ex: Amphithéâtre A, Campus UPM" 
                />
              </div>
            </div>

            <div class="card">
              <div class="form-group">
                <label>Affiche de l'événement *</label>
                <ImageUploader :initialUrl="form.imageUrl" @uploaded="handleImageUploaded" />
              </div>
            </div>
          </div>

          <aside class="side-form">
            <div class="card">
              <div class="form-group">
                <label>Type de publication</label>
                <div class="radio-card-group">
                  <label :class="['radio-card', { active: !form.isPoll }]">
                    <input type="radio" v-model="form.isPoll" :value="false" />
                    <div class="radio-content">
                      <span class="radio-title">Événement</span>
                      <span class="radio-desc">Publication directe</span>
                    </div>
                  </label>
                  <label :class="['radio-card', { active: form.isPoll }]">
                    <input type="radio" v-model="form.isPoll" :value="true" />
                    <div class="radio-content">
                      <span class="radio-title">Sondage</span>
                      <span class="radio-desc">Phase de vote</span>
                    </div>
                  </label>
                </div>
              </div>

              <div class="form-group">
                <label for="category">Catégorie *</label>
                <select id="category" v-model="form.category" required>
                  <option value="" disabled>Choisir une catégorie</option>
                  <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>

              <div class="form-group">
                <label>Public Cible</label>
                <TargetAudiencePicker v-model="form.targetAudience" />
              </div>

              <div class="divider"></div>

              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="form.isPaid" />
                  <span>Événement payant</span>
                </label>
              </div>

              <div v-if="form.isPaid" class="form-group">
                <label for="price">Prix (DH) *</label>
                <input 
                  type="number" 
                  id="price" 
                  v-model="form.price" 
                  min="1" 
                  required
                />
              </div>

              <p v-if="error" class="error-msg">{{ error }}</p>

              <button 
                type="submit" 
                class="submit-btn" 
                :disabled="loading"
              >
                <Save :size="20" />
                {{ loading ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Publier l\'événement') }}
              </button>
            </div>
          </aside>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-event-view {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 40px 20px;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 40px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: none;
  border: none;
  color: #64748b;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 15px;
  transition: color 0.2s;
}

.back-btn:hover {
  color: #4f46e5;
}

h1 {
  font-size: 28px;
  color: #1e293b;
  font-weight: 800;
  margin-bottom: 5px;
}

.page-header p {
  color: #64748b;
}

.event-form {
  display: flex;
  flex-direction: column;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 30px;
}

.main-form {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.card {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

label {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
}

input, select, textarea {
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 15px;
  background-color: white;
  transition: border-color 0.2s;
}

input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.radio-card-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.radio-card {
  border: 2px solid #e2e8f0;
  padding: 15px;
  border-radius: 12px;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;
}

.radio-card input {
  position: absolute;
  opacity: 0;
}

.radio-card.active {
  border-color: #4f46e5;
  background-color: #f5f3ff;
}

.radio-title {
  display: block;
  font-weight: 700;
  color: #1e293b;
  font-size: 14px;
  margin-bottom: 2px;
}

.radio-desc {
  font-size: 12px;
  color: #64748b;
}

.input-hint {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #64748b;
  margin-top: 5px;
}

.divider {
  height: 1px;
  background-color: #e2e8f0;
  margin: 10px 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-weight: 500;
}

.checkbox-label input {
  width: 18px;
  height: 18px;
}

.submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background-color: #4f46e5;
  color: white;
  border: none;
  padding: 16px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 10px;
}

.submit-btn:hover:not(:disabled) {
  background-color: #4338ca;
  transform: translateY(-2px);
}

.submit-btn:disabled {
  background-color: #94a3b8;
  cursor: not-allowed;
}

.error-msg {
  color: #ef4444;
  font-size: 14px;
  text-align: center;
  font-weight: 500;
}

@media (max-width: 900px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .side-form {
    order: -1;
  }
}
</style>
