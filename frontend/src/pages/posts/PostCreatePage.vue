<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { postService } from '@/services';
import { useUiStore } from '@/stores/ui.store';
import { ROOM_TYPE_LABELS } from '@/types';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseInput from '@/components/ui/BaseInput.vue';

const router = useRouter(); const ui = useUiStore(); const loading = ref(false);
const form = ref({ title:'', description:'', location:'', district:'마포구', roomType:'ONEROOM', rent:0, deposit:0, moveInDate:'', preferGender:'ANY', tagNames:[] as string[] });
const tagInput = ref('');

const districts = ['강남구','관악구','광진구','마포구','성동구','서대문구','송파구','용산구','종로구','중구'];
const roomTypes = Object.entries(ROOM_TYPE_LABELS) as [string,string][];
const genders = [['ANY','무관'],['MALE','남성 선호'],['FEMALE','여성 선호']];

function addTag() {
  const t = tagInput.value.trim();
  if (t && !form.value.tagNames.includes(t) && form.value.tagNames.length < 8) { form.value.tagNames.push(t); tagInput.value = ''; }
}
function removeTag(t: string) { form.value.tagNames = form.value.tagNames.filter(x => x !== t); }

async function handleSubmit() {
  if (!form.value.title || !form.value.description) { ui.toast.error('제목과 내용을 입력해주세요.'); return; }
  loading.value = true;
  try {
    const r = await postService.create({ ...form.value, moveInDate: form.value.moveInDate || null });
    ui.toast.success('등록되었습니다!');
    router.push(`/posts/${r.data.data.id}`);
  } catch (e: any) { ui.toast.error(e?.response?.data?.error?.message || '등록에 실패했습니다.'); }
  finally { loading.value = false; }
}
</script>

<template>
  <div class="page-container py-8 max-w-2xl">
    <RouterLink to="/posts" class="inline-flex items-center gap-1.5 text-sm text-surface-500 hover:text-surface-900 mb-6 transition-colors group">
      <svg class="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      목록으로
    </RouterLink>
    <div class="mb-6"><h1 class="text-h2 text-surface-900">방 등록</h1><p class="text-sm text-surface-500 mt-1">룸메이트를 구하는 방 정보를 등록하세요</p></div>

    <div class="mb-5 p-3 bg-brand-50 border border-brand-100 rounded-xl">
      <p class="text-xs text-brand-700 leading-relaxed">
        💡 RoomMate는 <strong>보증금은 기존 입주자가 부담</strong>하고,
        <strong>월세를 함께 나눌</strong> 룸메이트를 찾는 서비스예요.
      </p>
    </div>

    <form class="space-y-5" @submit.prevent="handleSubmit">
      <BaseInput v-model="form.title" label="제목" placeholder="예: 마포구 합정 투룸 룸메이트 구해요" />

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="label-base">방 유형</label>
          <select v-model="form.roomType" class="input-base">
            <option v-for="[k,v] in roomTypes" :key="k" :value="k">{{ v }}</option>
          </select>
        </div>
        <div>
          <label class="label-base">지역구</label>
          <select v-model="form.district" class="input-base">
            <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
          </select>
        </div>
      </div>

      <BaseInput v-model="form.location" label="상세 주소" placeholder="예: 서울 마포구 합정동 (역 도보 5분)" />

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="label-base">월 분담금 (만원)</label>
          <input v-model.number="form.rent" type="number" min="0" class="input-base" placeholder="예: 35" />
          <p class="text-xs text-surface-400 mt-1">룸메이트가 매달 부담할 금액이에요.</p>
        </div>
        <div>
          <label class="label-base">보증금 (만원)</label>
          <input v-model.number="form.deposit" type="number" min="0" class="input-base" placeholder="0 입력 시 '협의'" />
          <p class="text-xs text-surface-400 mt-1">월세 1~2개월분 권장. 비우면 협의로 표시돼요.</p>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="label-base">선호 성별</label>
          <div class="flex gap-2">
            <button v-for="[k,v] in genders" :key="k" type="button"
              :class="['px-3 py-1.5 text-sm rounded-lg border transition-all flex-1', form.preferGender===k ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-surface-600 border-surface-200 hover:border-surface-300']"
              @click="form.preferGender=k">{{ v }}</button>
          </div>
        </div>
        <div><label class="label-base">입주 가능일 (선택)</label><input v-model="form.moveInDate" type="date" class="input-base" /></div>
      </div>

      <div>
        <label class="label-base">소개글</label>
        <textarea v-model="form.description" rows="5" placeholder="방 특징, 생활 방식, 원하는 룸메이트 스타일을 자세히 적어주세요" class="input-base resize-none"/>
      </div>

      <div>
        <label class="label-base">라이프스타일 태그 (최대 8개)</label>
        <div class="flex gap-2 mb-2">
          <input v-model="tagInput" type="text" placeholder="예: 조용한편, 금연, 야간형" class="input-base flex-1" @keydown.enter.prevent="addTag" />
          <BaseButton type="button" variant="secondary" @click="addTag">추가</BaseButton>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <span v-for="t in form.tagNames" :key="t" class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono bg-brand-50 text-brand-700 border border-brand-200 rounded-lg">
            {{ t }}<button type="button" @click="removeTag(t)" class="opacity-60 hover:opacity-100">×</button>
          </span>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-2">
          <button v-for="s in ['조용한편','깔끔해요','야간형','아침형','금연','재택근무','반려동물있음','요리좋아함']" :key="s" type="button"
            :class="['px-2 py-1 text-xs border rounded-lg transition-all', form.tagNames.includes(s) ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-200 text-surface-500 hover:border-surface-300']"
            @click="form.tagNames.includes(s) ? removeTag(s) : (form.tagNames.length < 8 && form.tagNames.push(s))">
            {{ s }}
          </button>
        </div>
      </div>

      <div class="flex gap-3 pt-2">
        <RouterLink to="/posts" class="flex-1"><BaseButton type="button" variant="secondary" class="w-full">취소</BaseButton></RouterLink>
        <BaseButton type="submit" class="flex-1" :loading="loading">등록하기</BaseButton>
      </div>
    </form>
  </div>
</template>
