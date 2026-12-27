// 시도 이름 맞추기 — 사용자는 "경기도"·"경기"·"광주광역시"처럼 쓰는데 원천마다 표기가 달라(키스콘 "세종시"·"전남광주",
// 청약홈 "경기"), 다르게 쓰면 오류 없이 0건이 된다(2026-12-27 실측: 행정처분 '광주' 0건 / '전남광주' 1,046행).
// 입력을 짧은 이름 하나로 바꾸고, 원천별 표기는 각 클라이언트가 정한다.
const SIDO = {
  서울: ["서울특별시", "서울시"], 부산: ["부산광역시", "부산시"], 대구: ["대구광역시", "대구시"], 인천: ["인천광역시", "인천시"],
  광주: ["광주광역시"], 대전: ["대전광역시", "대전시"], 울산: ["울산광역시", "울산시"], 세종: ["세종특별자치시", "세종시"],
  경기: ["경기도"], 강원: ["강원특별자치도", "강원도"], 충북: ["충청북도"], 충남: ["충청남도"], 전북: ["전북특별자치도", "전라북도"],
  전남: ["전라남도"], 경북: ["경상북도"], 경남: ["경상남도"], 제주: ["제주특별자치도", "제주도"],
  전남광주: ["전남광주통합특별시", "광주전남"],
};
const ALIAS = new Map();
for (const [k, v] of Object.entries(SIDO)) for (const n of [k, ...v]) ALIAS.set(n, k);
export const SIDO_NAMES = Object.keys(SIDO);
export const GWANGJU_GU = ["동구", "서구", "남구", "북구", "광산구"];

/** "경기도 성남시" → { sido: "경기", rest: "성남시" }. 시도를 모르면 sido=null. */
export function parseSido(input) {
  const s = String(input ?? "").trim().replace(/\s+/g, " ");
  if (!s) return { sido: null, rest: "" };
  const [head, ...rest] = s.split(" ");
  return { sido: ALIAS.get(head) || null, rest: rest.join(" ") };
}

/** 시군구가 시군구 칸이나 주소의 낱말과 같은지. "성남시 분당구"는 두 낱말이 다 있어야 하고 "성남"은 "성남시"로도 맞춘다. */
export function matchSigungu(want, detail, addr) {
  const words = `${detail && detail !== "-" ? detail : ""} ${addr || ""}`.split(/[\s,()]+/).filter(Boolean);
  return String(want).trim().split(/\s+/).every((w) => words.some((x) => x === w || (!/[시군구]$/.test(w) && x.length === w.length + 1 && x.startsWith(w) && /[시군구]$/.test(x))));
}

/** 광주·전남이 '전남광주'로 합쳐진 자료에서 광주 쪽인지. 시군구 칸이 '-'면 주소로 판정한다. 판정 못 하면 null. */
export function isGwangju(detail, addr) {
  if (detail && detail !== "-") return GWANGJU_GU.includes(String(detail).split(" ")[0]);
  const a = String(addr || "");
  if (/광주광역시/.test(a) || /전남광주통합특별시\s+(동구|서구|남구|북구|광산구)/.test(a)) return true;
  if (/전라남도|전남광주통합특별시\s+\S+[시군](\s|$)/.test(a)) return false;
  return null;
}

export const unknownSidoReason = (v, field) =>
  `${field}='${v}'의 시도 이름을 알 수 없어 조회하지 않았습니다(0건이 아닙니다). 쓸 수 있는 이름: ${SIDO_NAMES.join(", ")} (정식 이름도 됩니다). 시군구는 따로 넣으세요.`;
