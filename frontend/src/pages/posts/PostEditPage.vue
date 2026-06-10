<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { postService } from '@/services';
import { useUiStore } from '@/stores/ui.store';
import { ROOM_TYPE_LABELS } from '@/types';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseInput from '@/components/ui/BaseInput.vue';

const route = useRoute(); const router = useRouter(); const ui = useUiStore(); const loading = ref(false);
const form = ref({ title:'', description:'', location:'', district:'마포구', roomType:'ONEROOM', rent:0, deposit:0, moveInDate:'', preferGender:'ANY', tagNames:[] as string[] });
const tagInput = ref('');
const districts = ['강남구','관악구','광진구','마포구','성동구','서대문구','송파구','용산구','종로구','중구'];
const roomTypes = Object.entries(ROOM_TYPE_LABELS) as [string,string][];

onMounted(async () => {
  const r = await postService.getOne(route.params.id as string);
  const p = r.data.data;
  form.value = { title:p.title, description:p.description, location:p.location, district:p.district,
    roomType:p.roomType, rent:p.rent, deposit:p.deposit,
    moveInDate: p.moveInDate ? p.moveInDate.split('T')[0] : '', preferGender:p.preferGender,
    tagNames: p.tags.map((t:any) => t.name) };
});

function addTag() { const t = tagInput.value.trim(); if (t && !form.value.tagNames.includes(t) && form.value.tagNames.length < 8) { form.value.tagNames.push(t); tagInput.value = ''; } }
function removeTag(t: string) { form.value.tagNames = form.value.tagNames.filter(x => x !== t); }

async function handleSubmit() {
  loading.value = true;
  try {
    await postService.update(route.params.id as string, { ...form.value, moveInDate: form.value.moveInDate || null });
    ui.toast.success('수정되었습니다!'); router.push(`/posts/${route.params.id}`);
  } catch (e: any) { ui.toast.error('수정에 실패했습니다.'); }
  finally { loading.value = false; }
}
</script>

<template>
  <div class="page-container py-8 max-w-2xl">
    <div class="mb-6"><h1 class="text-h2 text-surface-900">방 정보 수정</h1></div>
    <form class="space-y-5" @submit.prevent="handleSubmit">
      <BaseInput v-model="form.title" label="제목" />
      <div class="grid sm:grid-cols-2 gap-4">
        <div><label class="label-base">방 유형</label><select v-model="form.roomType" class="input-base"><option v-for="[k,v] in roomTypes" :key="k" :value="k">{{ v }}</option></select></div>
        <div><label class="label-base">지역구</label><select v-model="form.district" class="input-base"><option v-for="d in districts" :key="d" :value="d">{{ d }}</option></select></div>
      </div>
      <BaseInput v-model="form.location" label="상세 주소" />
      <div class="grid sm:grid-cols-2 gap-4">
        <div><label class="label-base">월세 (만원)</label><input v-model.number="form.rent" type="number" min="0" class="input-base" /></div>
        <div><label class="label-base">보증금 (만원)</label><input v-model.number="form.deposit" type="number" min="0" class="input-base" /></div>
      </div>
      <div><label class="label-base">입주 가능일</label><input v-model="form.moveInDate" type="date" class="input-base" /></div>
      <div><label class="label-base">소개글</label><textarea v-model="form.description" rows="5" class="input-base resize-none"/></div>
      <div>
        <label class="label-base">태그</label>
        <div class="flex gap-2 mb-2"><input v-model="tagInput" type="text" class="input-base flex-1" @keydown.enter.prevent="addTag" /><BaseButton type="button" variant="secondary" @click="addTag">추가</BaseButton></div>
        <div class="flex flex-wrap gap-1.5">
          <span v-for="t in form.tagNames" :key="t" class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono bg-brand-50 text-brand-700 border border-brand-200 rounded-lg">
            {{ t }}<button type="button" @click="removeTag(t)" class="opacity-60 hover:opacity-100">×</button>
          </span>
        </div>
      </div>
      <div class="flex gap-3">
        <RouterLink :to="`/posts/${$route.params.id}`" class="flex-1"><BaseButton type="button" variant="secondary" class="w-full">취소</BaseButton></RouterLink>
        <BaseButton type="submit" class="flex-1" :loading="loading">저장</BaseButton>
      </div>
    </form>
  </div>
</template>
