import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ToastType = 'success'|'error'|'info';
interface Toast { id: number; type: ToastType; message: string; }

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<Toast[]>([]);
  let n = 0;
  function add(type: ToastType, message: string) {
    const id = ++n;
    toasts.value.push({ id, type, message });
    setTimeout(() => remove(id), 3500);
  }
  function remove(id: number) { toasts.value = toasts.value.filter(t => t.id !== id); }
  const toast = { success:(m:string)=>add('success',m), error:(m:string)=>add('error',m), info:(m:string)=>add('info',m) };
  return { toasts, toast, remove };
});
