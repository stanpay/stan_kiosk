/**
 * 키오스크 고정 현재 위치
 * 동문시장 택시승차대 (동문시장[북] 정류장 동측)
 */
export const KIOSK_FIXED_LOCATION = {
  latitude: 33.51317,
  longitude: 126.52738,
  /** 네이버 지도 축척 약 300m (정류장 탭 기본) */
  zoom: 15,
  /** 키오스크 화면이 바라보는 방향. 0=북, 90=동, 180=남, 270=서 */
  facingHeading: 180,
} as const;
