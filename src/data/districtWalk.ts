import type { FaqDistrict } from "./faq";
import type { LocalizedText } from "../lib/i18n";
import { KIOSK_FIXED_LOCATION } from "./kioskLocation";
import { CRUISE_MAP_STOPS } from "./transportCruise";
import type { LatLngTuple } from "./travelerCenterWalk";

export type DistrictWalkRoute = {
  destination: { latitude: number; longitude: number };
  destinationLabel: LocalizedText;
  path: readonly LatLngTuple[];
  distanceM: number;
  minutes: number;
  /** 큰 지도에서 여행자센터 안내와 비슷한 화면 간격이 되도록 더 촘촘히 둔다 */
  footprintIntervalM: number;
  footprintEdgeSkipM: number;
};

const CHILSUNG_SHUTTLE_STOP =
  CRUISE_MAP_STOPS.find((stop) => stop.id === "cruise-jungang") ??
  CRUISE_MAP_STOPS[0];

const START: LatLngTuple = [
  KIOSK_FIXED_LOCATION.latitude,
  KIOSK_FIXED_LOCATION.longitude,
];

/** 키오스크(동문시장 택시승차대) → 각 상점가 안내 지점 도보 경로 */
export const DISTRICT_WALK_ROUTES: Record<FaqDistrict, DistrictWalkRoute> = {
  칠성로: {
    destination: {
      latitude: CHILSUNG_SHUTTLE_STOP.latitude,
      longitude: CHILSUNG_SHUTTLE_STOP.longitude,
    },
    destinationLabel: {
      ko: "칠성로 상점가",
      en: "Chilsung-ro Market",
      ja: "七星路商店街",
      zh: "七星路商店街",
    },
    distanceM: 140,
    minutes: 2,
    footprintIntervalM: 10,
    footprintEdgeSkipM: 8,
    path: [
      START,
      [33.513163, 126.527374],
      [33.513167, 126.527213],
      [33.513173, 126.527021],
      [33.513176, 126.527001],
      [33.513183, 126.526986],
      [33.513192, 126.526972],
      [33.513199, 126.526964],
      [33.513187, 126.526894],
      [33.513173, 126.526786],
      [33.513193, 126.526659],
      [33.513196, 126.526517],
      [33.513193, 126.526378],
      [33.513201, 126.526054],
      [33.513204, 126.525952],
      [33.513205, 126.525927],
      [CHILSUNG_SHUTTLE_STOP.latitude, CHILSUNG_SHUTTLE_STOP.longitude],
    ],
  },
  중앙지하: {
    destination: { latitude: 33.51316, longitude: 126.5265891 },
    destinationLabel: {
      ko: "중앙지하상가",
      en: "Underground Mall",
      ja: "中央地下商店街",
      zh: "中央地下商场",
    },
    distanceM: 75,
    minutes: 1,
    footprintIntervalM: 8,
    footprintEdgeSkipM: 6,
    path: [
      START,
      [33.513163, 126.527374],
      [33.513167, 126.527213],
      [33.513173, 126.527021],
      [33.513176, 126.527001],
      [33.513183, 126.526986],
      [33.513192, 126.526972],
      [33.513199, 126.526964],
      [33.513187, 126.526894],
      [33.513173, 126.526786],
      [33.513193, 126.526659],
      [33.513194, 126.52659],
      [33.51316, 126.5265891],
    ],
  },
  중앙로: {
    destination: { latitude: 33.5106452, longitude: 126.5233692 },
    destinationLabel: {
      ko: "중앙로 상점가",
      en: "Jungang-ro Market",
      ja: "中央路商店街",
      zh: "中央路商店街",
    },
    distanceM: 660,
    minutes: 9,
    footprintIntervalM: 32,
    footprintEdgeSkipM: 18,
    path: [
      START,
      [33.513163, 126.527374],
      [33.51307, 126.52737],
      [33.513011, 126.527366],
      [33.512984, 126.52736],
      [33.512985, 126.527313],
      [33.512988, 126.527234],
      [33.51299, 126.527183],
      [33.512991, 126.52716],
      [33.512983, 126.527086],
      [33.512986, 126.526891],
      [33.512978, 126.52682],
      [33.51298, 126.526794],
      [33.512979, 126.52673],
      [33.512978, 126.526669],
      [33.512979, 126.526646],
      [33.512985, 126.526594],
      [33.512987, 126.526517],
      [33.512998, 126.526193],
      [33.512999, 126.526178],
      [33.513, 126.526146],
      [33.513002, 126.526111],
      [33.513001, 126.526093],
      [33.513012, 126.526043],
      [33.513019, 126.525734],
      [33.513028, 126.525481],
      [33.513024, 126.525439],
      [33.513024, 126.525425],
      [33.513028, 126.525388],
      [33.513033, 126.525348],
      [33.513033, 126.525343],
      [33.513033, 126.525331],
      [33.513043, 126.524999],
      [33.513005, 126.524948],
      [33.512979, 126.524945],
      [33.512944, 126.52492],
      [33.512898, 126.524864],
      [33.512881, 126.524823],
      [33.512895, 126.524783],
      [33.512862, 126.52474],
      [33.512835, 126.524732],
      [33.512701, 126.524727],
      [33.512473, 126.52472],
      [33.512463, 126.524718],
      [33.51243, 126.524717],
      [33.512391, 126.524715],
      [33.51238, 126.524715],
      [33.512133, 126.524703],
      [33.512037, 126.524696],
      [33.511958, 126.524689],
      [33.511905, 126.524678],
      [33.511892, 126.524674],
      [33.51187, 126.524668],
      [33.511847, 126.524663],
      [33.51183, 126.524662],
      [33.511795, 126.524651],
      [33.511722, 126.524625],
      [33.511655, 126.5246],
      [33.511572, 126.524565],
      [33.511496, 126.524534],
      [33.511442, 126.52451],
      [33.511453, 126.524478],
      [33.511472, 126.524419],
      [33.511494, 126.52436],
      [33.511502, 126.524337],
      [33.511384, 126.524282],
      [33.511368, 126.524275],
      [33.511299, 126.52424],
      [33.511311, 126.524197],
      [33.511343, 126.523903],
      [33.511359, 126.5237],
      [33.511318, 126.523694],
      [33.511322, 126.52365],
      [33.511338, 126.52347],
      [33.511351, 126.523307],
      [33.511334, 126.52328],
      [33.51132, 126.523267],
      [33.511308, 126.523261],
      [33.511265, 126.52325],
      [33.511136, 126.523234],
      [33.511087, 126.523228],
      [33.511057, 126.523224],
      [33.511024, 126.523226],
      [33.510898, 126.523213],
      [33.510853, 126.523208],
      [33.510814, 126.523205],
      [33.510784, 126.523205],
      [33.510787, 126.523234],
      [33.510743, 126.523238],
      [33.510742, 126.523258],
      [33.510703, 126.523255],
      [33.510699, 126.523328],
      [33.510706, 126.523328],
      [33.510703, 126.523374],
      [33.5106452, 126.5233692],
    ],
  },
};

export function districtDirectionsUrl(district: FaqDistrict): string {
  const route = DISTRICT_WALK_ROUTES[district];
  const startName = encodeURIComponent("현재 위치");
  const endName = encodeURIComponent(route.destinationLabel.ko);
  const { latitude: slat, longitude: slng } = KIOSK_FIXED_LOCATION;
  const { latitude: elat, longitude: elng } = route.destination;
  return `https://map.naver.com/v5/directions/${slng},${slat},${startName},${slng},${slat}/${elng},${elat},${endName},${elng},${elat}/-/walk`;
}
