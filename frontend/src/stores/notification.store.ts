import { defineStore } from 'pinia';
import { ref } from 'vue';
import { notificationService } from '@/services';

interface Notification {
  id: string;
  title: string;
  message: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref<Notification[]>([]);
  const unreadCount = ref(0);

  async function fetch() {
    try {
      const r = await notificationService.getAll();
      notifications.value = r.data.data.notifications;
      unreadCount.value = r.data.data.unreadCount;
    } catch {}
  }

  async function readOne(id: string) {
    await notificationService.read(id);
    const n = notifications.value.find(n => n.id === id);
    if (n && !n.read) { n.read = true; unreadCount.value = Math.max(0, unreadCount.value - 1); }
  }

  async function readAll() {
    await notificationService.readAll();
    notifications.value.forEach(n => n.read = true);
    unreadCount.value = 0;
  }

  function reset() {
    notifications.value = [];
    unreadCount.value = 0;
  }

  return { notifications, unreadCount, fetch, readOne, readAll, reset };
});