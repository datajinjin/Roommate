// 두 사용자의 라이프스타일 궁합 점수 (0~100)를 계산합니다.
// 가중치 합산 방식 — 항목별로 얼마나 잘 맞는지 점수화.

interface LifeStyle {
  smoking?: boolean | null;
  sleepTime?: string | null;
  cleanLevel?: number | null;
  petAllowed?: boolean | null;
  mbti?: string | null;
  drinking?: string | null;
}

interface MatchResult {
  score: number;            // 최종 점수 0~100
  breakdown: {              // 항목별 기여도 (UI 표시용)
    label: string;
    matched: boolean;
    detail: string;
  }[];
}

export function calculateMatchScore(me: LifeStyle, other: LifeStyle): MatchResult {
  const breakdown: MatchResult['breakdown'] = [];
  let earned = 0;
  let possible = 0;

  // 1) 흡연 여부 (가중치 30) — 가장 중요. 같으면 만점.
  possible += 30;
  if (me.smoking != null && other.smoking != null) {
    const matched = me.smoking === other.smoking;
    earned += matched ? 30 : 0;
    breakdown.push({
      label: '흡연 성향',
      matched,
      detail: matched
        ? (me.smoking ? '둘 다 흡연' : '둘 다 비흡연')
        : '흡연 성향이 달라요',
    });
  }

  // 2) 수면 패턴 (가중치 25) — 같으면 25, 인접하면 12.
  possible += 25;
  if (me.sleepTime && other.sleepTime) {
    const order = ['밤 11시 이전', '자정 이전', '새벽 1~2시', '새벽 2시 이후'];
    const i = order.indexOf(me.sleepTime);
    const j = order.indexOf(other.sleepTime);
    if (i >= 0 && j >= 0) {
      const gap = Math.abs(i - j);
      const pts = gap === 0 ? 25 : gap === 1 ? 14 : gap === 2 ? 6 : 0;
      earned += pts;
      breakdown.push({
        label: '수면 패턴',
        matched: gap <= 1,
        detail: gap === 0 ? '생활 리듬이 비슷해요'
              : gap === 1 ? '생활 리듬이 가까워요'
              : '생활 리듬 차이가 있어요',
      });
    }
  }

  // 3) 청결도 (가중치 25) — 차이 작을수록 높음.
  possible += 25;
  if (me.cleanLevel != null && other.cleanLevel != null) {
    const gap = Math.abs(me.cleanLevel - other.cleanLevel);
    const pts = gap === 0 ? 25 : gap === 1 ? 18 : gap === 2 ? 10 : 3;
    earned += pts;
    breakdown.push({
      label: '청결도',
      matched: gap <= 1,
      detail: gap === 0 ? '청결 기준이 같아요'
            : gap === 1 ? '청결 기준이 비슷해요'
            : '청결 기준 차이가 있어요',
    });
  }

  // 4) 반려동물 (가중치 12)
  possible += 12;
  if (me.petAllowed != null && other.petAllowed != null) {
    const matched = me.petAllowed === other.petAllowed;
    earned += matched ? 12 : 4;
    breakdown.push({
      label: '반려동물',
      matched,
      detail: matched ? '반려동물 생각이 같아요' : '반려동물 생각이 달라요',
    });
  }

  // 5) MBTI 궁합 보너스 (가중치 8) — 같은 알파벳 개수 기반.
  possible += 8;
  if (me.mbti && other.mbti && me.mbti.length === 4 && other.mbti.length === 4) {
    let same = 0;
    for (let k = 0; k < 4; k++) if (me.mbti[k] === other.mbti[k]) same++;
    const pts = Math.round((same / 4) * 8);
    earned += pts;
    breakdown.push({
      label: 'MBTI',
      matched: same >= 2,
      detail: `${me.mbti} × ${other.mbti} · ${same}/4 일치`,
    });
  }

  // 데이터가 하나도 없으면 50점(중립) 반환
  if (possible === 0) {
    return { score: 50, breakdown: [{ label: '정보 부족', matched: false, detail: '프로필을 채우면 궁합을 볼 수 있어요' }] };
  }

  const score = Math.round((earned / possible) * 100);
  return { score, breakdown };
}