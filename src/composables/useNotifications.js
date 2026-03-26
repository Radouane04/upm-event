import { ref } from 'vue';

const notifications = ref([]);

export default function useNotifications() {
  const notify = (message, type = 'success', duration = 3000) => {
    const id = Date.now();
    notifications.value.push({ id, message, type });
    
    setTimeout(() => {
      notifications.value = notifications.value.filter(n => n.id !== id);
    }, duration);
  };

  const removeNotification = (id) => {
    notifications.value = notifications.value.filter(n => n.id !== id);
  };

  return {
    notifications,
    notify,
    removeNotification
  };
}
