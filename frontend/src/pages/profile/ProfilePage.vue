<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { userService } from '@/services';
import { useUiStore } from '@/stores/ui.store';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseInput from '@/components/ui/BaseInput.vue';

const auth = useAuthStore(); const ui = useUiStore();
const editing = ref(false); const loading = ref(false);
const form = ref({ name:'', age:'', gender:'ANY', bio:'', job:'', location:'', mbti:'', sleepTime:'', smoking:false, drinking:'', petAllowed:false, cleanLevel:3, instagramUrl:'' });

onMounted(() => {
  if (!auth.user) return;
  const u = auth.user;
  form.value = { name:u.name, age:String(u.age||''), gender:(u.gender||'ANY') as string,
    bio:u.bio||'', job:u.job||'', location:u.location||'', mbti:u.mbti||'',
    sleepTime:u.sleepTime||'', smoking:u.smoking||false, drinking:u.drinking||'',
    petAllowed:u.petAllowed||false, cleanLevel:u.cleanLevel||3, instagramUrl:u.instagramUrl||'' };
});

async function handleSave() {
  loading.value = true;
  try {
    const payload: any = { ...form.value, age: form.value.age ? parseInt(form.value.age) : null };
    const r = await userService.updateMe(payload);
    auth.user = r.data.data; ui.toast.success('프로필이 업데이트되었습니다!'); editing.value = false;
  } catch { ui.toast.error('업데이트에 실패했습니다.'); }
  finally { loading.value = false; }
}

const mbtiList = ['INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP','ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP'];
const sleepOptions = ['밤 11시 이전','자정 이전','새벽 1~2시','새벽 2시 이후'];
const drinkOptions = ['거의 안함','가끔 (월 1-2회)','주 1회 정도','자주'];
</script>

<template>
  <div class="page-container py-8 max-w-2xl">
    <div class="flex items-center justify-between mb-6">
      <div><h1 class="text-h2 text-surface-900">내 프로필</h1><p class="text-sm text-surface-500 mt-0.5">라이프스타일 정보를 채울수록 매칭 확률이 높아져요</p></div>
      <BaseButton v-if="!editing" variant="secondary" @click="editing=true">수정하기</BaseButton>
    </div>

    <div class="card p-6 space-y-5">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-700 shrink-0">{{ auth.user?.name?.[0] }}</div>
        <div><div class="text-lg font-semibold text-surface-900">{{ auth.user?.name }}</div><div class="text-sm text-surface-500">{{ auth.user?.email }}</div></div>
      </div>

      <template v-if="!editing">
        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div v-if="auth.user?.age" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">나이</span><span class="font-medium">{{ auth.user.age }}세</span></div>
          <div v-if="auth.user?.job" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">직업</span><span class="font-medium">{{ auth.user.job }}</span></div>
          <div v-if="auth.user?.location" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">위치</span><span class="font-medium">{{ auth.user.location }}</span></div>
          <div v-if="auth.user?.mbti" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">MBTI</span><span class="font-mono font-medium text-brand-600">{{ auth.user.mbti }}</span></div>
          <div v-if="auth.user?.sleepTime" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">취침 시간</span><span class="font-medium">{{ auth.user.sleepTime }}</span></div>
          <div class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">흡연</span><span class="font-medium">{{ auth.user?.smoking ? '흡연' : '비흡연' }}</span></div>
          <div v-if="auth.user?.drinking" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">음주</span><span class="font-medium">{{ auth.user.drinking }}</span></div>
          <div class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">반려동물</span><span class="font-medium">{{ auth.user?.petAllowed ? '있음' : '없음' }}</span></div>
          <div v-if="auth.user?.cleanLevel" class="flex justify-between py-2 border-b border-surface-100"><span class="text-surface-500">청결도</span><span class="font-medium">{{ auth.user.cleanLevel }}/5</span></div>
        </div>
        <p v-if="auth.user?.bio" class="text-sm text-surface-700 leading-relaxed">{{ auth.user.bio }}</p>
      </template>

      <template v-else>
        <div class="grid sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.name" label="이름" />
          <BaseInput v-model="form.age" label="나이" type="number" placeholder="예: 25" />
          <BaseInput v-model="form.job" label="직업" placeholder="예: 직장인, 대학생" />
          <BaseInput v-model="form.location" label="현재 거주지" placeholder="예: 서울 마포구" />
        </div>

        <div>
          <label class="label-base">MBTI</label>
          <div class="grid grid-cols-8 gap-1">
            <button v-for="m in mbtiList" :key="m" type="button"
              :class="['py-1 text-xs font-mono rounded border transition-all', form.mbti===m ? 'bg-brand-500 text-white border-brand-500' : 'border-surface-200 text-surface-600 hover:border-surface-300']"
              @click="form.mbti=m">{{ m }}</button>
          </div>
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="label-base">취침 시간</label>
            <select v-model="form.sleepTime" class="input-base">
              <option value="">선택 안함</option>
              <option v-for="s in sleepOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div>
            <label class="label-base">음주 빈도</label>
            <select v-model="form.drinking" class="input-base">
              <option value="">선택 안함</option>
              <option v-for="d in drinkOptions" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div>
            <label class="label-base">청결도 (1~5)</label>
            <input v-model.number="form.cleanLevel" type="range" min="1" max="5" class="w-full mt-2" />
            <div class="flex justify-between text-xs text-surface-400 mt-1"><span>1 (자유로운 편)</span><span>5 (매우 깔끔)</span></div>
          </div>
          <div class="flex flex-col gap-3 pt-2">
            <label class="flex items-center gap-2 cursor-pointer">
              <input v-model="form.smoking" type="checkbox" class="rounded" /><span class="text-sm">흡연자</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input v-model="form.petAllowed" type="checkbox" class="rounded" /><span class="text-sm">반려동물 있음</span>
            </label>
          </div>
        </div>

        <div>
          <label class="label-base">자기소개</label>
          <textarea v-model="form.bio" rows="3" placeholder="생활 방식, 성격 등을 자유롭게 적어주세요" class="input-base resize-none"/>
        </div>

        <div class="flex gap-3">
          <BaseButton variant="secondary" class="flex-1" @click="editing=false">취소</BaseButton>
          <BaseButton class="flex-1" :loading="loading" @click="handleSave">저장</BaseButton>
        </div>
      </template>
    </div>
  </div>
</template>
