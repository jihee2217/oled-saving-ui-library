/**
 * bwIndex.js
 * BW Index 트라이리니어 보간 순수 함수 모듈
 * PRD FR-2: 8개 RGB 꼭짓점 실측값 기반 트라이리니어 보간
 *
 * 색 값(0~255)은 빛의 양에 비례하지 않는다. 화면은 sRGB 감마 곡선을 따르므로
 * 보간하기 전에 색 값을 감마 2.2로 빛의 양(0~1)으로 바꾼다.
 * 근거: Galaxy S25 Edge 실측(2026-11-30, 1회차) — 검정 화면의 기본 전력을 뺀
 * BW = (회색 − 검정) / (흰색 − 검정)이 Gray 128에서 약 0.21(Wh)~0.25(mAh)였다.
 * 이 식(감마 2.2)은 0.19를 내고, 전력계가 소수 둘째 자리에서 버리므로 실측 범위는
 * 0.13~0.31이라 그 안에 든다. 색 값을 그대로 쓰는 방식(감마 1.0)은 0.48로 맞지 않았다.
 * 같은 측정의 실험 UI 화면 9개에서 이 식의 추정과 실측은 상관 0.997, 평균 절대 오차 0.053이었다
 * (추정이 평균 0.05 낮음, 실측은 JIDR 수정본 Table 3 · 학위논문 표 4-2, 2026-12-04 재계산).
 * 꼭짓점 8개(0 또는 255)는 감마와 상관없이 실측값과 같다.
 * 꼭짓점 값 자체도 기기마다 (색 − 검정) / (흰색 − 검정)으로 정규화한 5개 기종의 평균이다
 * (프로시딩 2026 봄, 표 4·5). 즉 BW는 기기의 기본 전력을 뺀 화면 몫이다.
 */

/** 색 값 → 빛의 양 변환에 쓰는 감마 (sRGB 근사). */
export const GAMMA = 2.2;

/**
 * 색 값(0~255)을 빛의 양(0~1)으로 바꾼다.
 * @param {number} v 0~255
 * @returns {number}
 */
export function toLinear(v) {
  const n = Math.min(255, Math.max(0, v)) / 255;
  return Math.pow(n, GAMMA);
}

// 8개 앵커점 실측 BW Index (r, g, b 각각 0 또는 1)
const ANCHORS = {
  V000: 0.00, // Black    (0,0,0)
  V100: 0.05, // Red      (1,0,0)
  V010: 0.25, // Green    (0,1,0)
  V001: 0.49, // Blue     (0,0,1)
  V110: 0.47, // Yellow   (1,1,0)
  V101: 0.72, // Magenta  (1,0,1)
  V011: 0.85, // Cyan     (0,1,1)
  V111: 1.00, // White    (1,1,1)
};

/**
 * 임의의 RGB 색상에 대한 BW Index를 트라이리니어 보간으로 계산(빛의 양 기준, 감마 2.2)
 * @param {number} r - Red   0~255
 * @param {number} g - Green 0~255
 * @param {number} b - Blue  0~255
 * @returns {number} BW Index (0.00 ~ 1.00)
 */
export function calcBwIndex(r, g, b) {
  const rn = toLinear(r);
  const gn = toLinear(g);
  const bn = toLinear(b);

  const { V000, V100, V010, V001, V110, V101, V011, V111 } = ANCHORS;

  return (
    V000 * (1 - rn) * (1 - gn) * (1 - bn) +
    V100 * rn       * (1 - gn) * (1 - bn) +
    V010 * (1 - rn) * gn       * (1 - bn) +
    V001 * (1 - rn) * (1 - gn) * bn       +
    V110 * rn       * gn       * (1 - bn) +
    V101 * rn       * (1 - gn) * bn       +
    V011 * (1 - rn) * gn       * bn       +
    V111 * rn       * gn       * bn
  );
}

/**
 * 8개 앵커점 자기검증 (6.1)
 * @returns {{ passed: boolean, results: Array }}
 */
export function selfValidate() {
  const cases = [
    { label: 'Black',   r: 0,   g: 0,   b: 0,   expected: 0.00 },
    { label: 'Red',     r: 255, g: 0,   b: 0,   expected: 0.05 },
    { label: 'Green',   r: 0,   g: 255, b: 0,   expected: 0.25 },
    { label: 'Blue',    r: 0,   g: 0,   b: 255, expected: 0.49 },
    { label: 'Yellow',  r: 255, g: 255, b: 0,   expected: 0.47 },
    { label: 'Magenta', r: 255, g: 0,   b: 255, expected: 0.72 },
    { label: 'Cyan',    r: 0,   g: 255, b: 255, expected: 0.85 },
    { label: 'White',   r: 255, g: 255, b: 255, expected: 1.00 },
  ];

  const results = cases.map(({ label, r, g, b, expected }) => {
    const actual = calcBwIndex(r, g, b);
    const diff = Math.abs(actual - expected);
    const passed = diff < 1e-9;
    return { label, expected, actual, diff, passed };
  });

  return {
    passed: results.every((r) => r.passed),
    results,
  };
}

