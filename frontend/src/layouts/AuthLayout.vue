<template>
  <div class="min-h-screen bg-surface-50 flex items-center justify-center px-4">
    <div class="w-full max-w-sm">
      <RouterLink to="/" class="flex items-center justify-center mb-8 gap-2 group">
        <div class="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center transition-transform group-hover:scale-105">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <span class="text-lg font-semibold tracking-tight text-surface-900">RoomMate</span>
      </RouterLink>
      <RouterView />
    </div>
  </div>
</template>
