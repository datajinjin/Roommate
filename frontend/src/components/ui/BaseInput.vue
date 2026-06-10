<script setup lang="ts">
defineProps<{ modelValue?: string; label?: string; placeholder?: string; type?: string; error?: string; disabled?: boolean; }>();
defineEmits(['update:modelValue']);
</script>
<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" class="label-base">{{ label }}</label>
    <input :type="type||'text'" :value="modelValue" :placeholder="placeholder" :disabled="disabled"
      :class="['input-base', error ? 'border-red-400 focus:border-red-400' : '']"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)" />
    <p v-if="error" class="text-xs text-red-500">{{ error }}</p>
  </div>
</template>
