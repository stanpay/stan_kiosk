import type { LocalizedText } from "../lib/i18n";

export type FaqDistrict = "칠성로" | "중앙지하" | "중앙로";

export type FaqCategoryId = "general" | "districts";

export type FaqAnswerByDistrict = Partial<Record<FaqDistrict, LocalizedText>>;

export type FaqItem = {
  id: string;
  /** 질문 버튼에 표시할 짧은 메뉴명 */
  menuLabel: LocalizedText;
  /** 전체 질문 문구 */
  question: LocalizedText;
  category: FaqCategoryId;
  /** 일반 안내용 단일 답변 */
  answer?: LocalizedText;
  /** 상권별 답변 (겹치는 질문 통합) */
  answersByDistrict?: FaqAnswerByDistrict;
  /** 답변과 함께 매장정보로 이동하는 CTA */
  storesCta?: boolean;
  /** 남는 답변 영역에 여행자센터 도보 지도를 표시 */
  centerWalkMap?: boolean;
  /** 상점가 소개·위치 답변에 지도보기 버튼과 길안내 QR을 표시 */
  districtWalkMap?: boolean;
  /** 답변 아래 해당 화면으로 이동하는 CTA */
  pageCta?: {
    to: string;
    label: LocalizedText;
  };
};

export const FAQ_DISTRICTS: FaqDistrict[] = ["칠성로", "중앙지하", "중앙로"];

export const FAQ_CATEGORIES: { id: FaqCategoryId; label: LocalizedText }[] = [
  {
    id: "general",
    label: {
      ko: "일반 안내",
      en: "General Info",
      ja: "一般案内",
      zh: "一般指南",
    },
  },
  {
    id: "districts",
    label: {
      ko: "상점가 FAQ",
      en: "Market FAQ",
      ja: "商店街FAQ",
      zh: "商店街FAQ",
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "g1",
    menuLabel: {
      ko: "여행자소비쿠폰 발급",
      en: "Traveler Coupon",
      ja: "旅行者クーポン発行",
      zh: "旅行者消费券发放",
    },
    question: {
      ko: "여행자소비쿠폰은 무엇인가요?",
      en: "What is the traveler consumption coupon?",
      ja: "旅行者消費クーポンとは何ですか？",
      zh: "什么是旅行者消费券？",
    },
    category: "general",
    answer: {
      ko: "여행자소비쿠폰은 원도심상점가(칠성로,지하상가,중앙로)상권 내에서 즉시 사용할 수 있는 국내외 관광객에게 발행되는 소비쿠폰이며, 제주여행자센터에서 발급받을 수 있습니다.",
      en: "The traveler consumption coupon is issued to domestic and international visitors and can be used immediately in the old downtown markets (Chilsung-ro, Underground Mall, Jungang-ro). Pick it up at the Jeju Traveler Center.",
      ja: "旅行者消費クーポンは、旧市街商店街（七星路・地下商店街・中央路）で即時利用できる国内外観光客向けクーポンで、済州トラベラーセンターで受け取れます。",
      zh: "旅行者消费券面向国内外游客发放，可在原都心商店街（七星路、地下商场、中央路）即时使用，可在济州旅行者中心领取。",
    },
    centerWalkMap: true,
  },
  {
    id: "g2",
    menuLabel: {
      ko: "여행자센터 위치",
      en: "Center Location",
      ja: "センターの場所",
      zh: "中心位置",
    },
    question: {
      ko: "제주여행자센터의 위치는 어디인가요?",
      en: "Where is the Jeju Traveler Center?",
      ja: "済州トラベラーセンターはどこですか？",
      zh: "济州旅行者中心在哪里？",
    },
    category: "general",
    answer: {
      ko: "제주여행자센터는 칠성로상점가 내, 제주시 중앙로 43 1층에 있습니다.",
      en: "The Jeju Traveler Center is on the 1st floor of 43 Jungang-ro, Jeju-si, inside Chilsung-ro Market.",
      ja: "済州トラベラーセンターは七星路商店街内、済州市中央路43 1階にあります。",
      zh: "济州旅行者中心位于七星路商店街内，济州市中央路43号1层。",
    },
    centerWalkMap: true,
  },
  {
    id: "g3",
    menuLabel: {
      ko: "여행자소비쿠폰 사용",
      en: "Using the Coupon",
      ja: "クーポンの使い方",
      zh: "消费券使用",
    },
    question: {
      ko: "여행자소비쿠폰은 어떻게 사용하나요?",
      en: "How do I use the traveler consumption coupon?",
      ja: "旅行者消費クーポンはどう使いますか？",
      zh: "如何使用旅行者消费券？",
    },
    category: "general",
    answer: {
      ko: "여행자소비쿠폰은 상점가 안에서 '쿠폰 사용 가능' 표시(깃발,스티커)가 있는 참여매장에서 결제할 때 직원에게 보여주면 즉시 5000원이 할인됩니다. 다만 최소 구매금액(1만원), 사용기한, 1회 혹은 1인 사용 제한등은 쿠폰 안내문 또는 여행자센터 안내 기준으로 적용됩니다.",
      en: "Show the coupon to staff when paying at participating shops marked 'Coupon accepted' (flags/stickers) to get an instant 5,000 KRW discount. Minimum purchase (10,000 KRW), validity, and one-time/per-person limits follow the coupon guide or Traveler Center rules.",
      ja: "商店街内の『クーポン利用可』表示（旗・シール）がある参加店舗で支払い時に見せると、すぐに5,000ウォン割引されます。最低購入額（1万ウォン）、有効期限、1回/1人制限などはクーポン案内またはセンター案内に従います。",
      zh: "在商店街内有“可用优惠券”标识（旗帜、贴纸）的参与店铺结账时出示，即可立即减免5,000韩元。最低消费（1万韩元）、有效期、每人/每次限制等以券面说明或旅行者中心公告为准。",
    },
  },
  {
    id: "g4",
    menuLabel: {
      ko: "여행자소비쿠폰 상점",
      en: "Participating Shops",
      ja: "クーポン利用店舗",
      zh: "可用店铺",
    },
    question: {
      ko: "여행자소비쿠폰을 사용할 수 있는 상점은 어디인가요?",
      en: "Which shops accept the traveler coupon?",
      ja: "クーポンが使えるお店はどこですか？",
      zh: "哪些店铺可以使用旅行者消费券？",
    },
    category: "general",
    answer: {
      ko: "여행자소비쿠폰사용 이벤트 참여매장 정보를 확인하시려면 아래 버튼을 터치해 주세요.",
      en: "Tap the button below to see shops participating in the traveler coupon event.",
      ja: "クーポン利用イベント参加店舗を確認するには、下のボタンをタッチしてください。",
      zh: "请点击下方按钮查看旅行者消费券活动参与店铺。",
    },
    storesCta: true,
  },
  {
    id: "g5",
    menuLabel: {
      ko: "면세환급",
      en: "Tax Refund",
      ja: "免税還付",
      zh: "退税",
    },
    question: {
      ko: "면세 환급이 가능한가요?",
      en: "Is tax refund available?",
      ja: "免税還付はできますか？",
      zh: "可以退税吗？",
    },
    category: "general",
    answer: {
      ko: "상점가에서 면세환급을 받으시려면, 'TAX FREE' 혹은 '사후면세' 표시가 있는 매장에서 가능합니다. 결제 때 여권을 제시해 영수증을 받고, 여행자센터에서 면세환급 받으시거나 출국 시 제주공항 및 여객터미널에서 환급하면 됩니다. 일부 매장에서 즉시환급 서비스를 제공하며 제주여행자센터에 텍스리펀기(즉시환급기)가 설치되어 있습니다.",
      en: "Tax refund is available at shops marked TAX FREE / duty-free. Present your passport when paying, get the receipt, then refund at the Traveler Center or at Jeju Airport/ferry terminal when departing. Some shops offer instant refund; a tax-refund machine is installed at the Jeju Traveler Center.",
      ja: "商店街で免税還付を受けるには『TAX FREE』または『事後免税』表示のある店舗で可能です。支払い時にパスポートを提示して領収書を受け取り、トラベラーセンターで還付するか、出国時に済州空港・旅客ターミナルで還付できます。一部店舗は即時還付に対応し、センターにタックスリファンド機があります。",
      zh: "在标有 TAX FREE 或“事后免税”的店铺可办理退税。结账时出示护照领取收据，可在旅行者中心退税，或在出境时于济州机场、客运码头退税。部分店铺提供即时退税，济州旅行者中心设有退税机。",
    },
  },
  {
    id: "d-intro",
    menuLabel: {
      ko: "상점가 소개",
      en: "About Markets",
      ja: "商店街紹介",
      zh: "商店街介绍",
    },
    question: {
      ko: "각 상점가는 어떤 곳인가요?",
      en: "What is each market like?",
      ja: "各商店街はどんなところですか？",
      zh: "各商店街是什么样的地方？",
    },
    category: "districts",
    districtWalkMap: true,
    answersByDistrict: {
      칠성로: {
        ko: "제주칠성로상점가는 제주시 구도심 한가운데 있는 패션, 쇼핑거리입니다. 브랜드 의류, 스포츠웨어, 잡화점과 카페가 쭉 이어져 있어서 '제주의 명동'이라고도 불립니다. 거리 곳곳에 카페, 식당, 간단한 분식도 있고, 바로 옆 중앙지하상가, 동문시장, 관덕정, 산지천 산책로까지 이어져 쇼핑하다가 시장 구경이나 산책 코스로 자연스럽게 연결하기 좋습니다.",
        en: "Jeju Chilsung-ro Market is a fashion and shopping street in the heart of Jeju’s old downtown—often called “Jeju’s Myeongdong.” Brand apparel, sportswear, variety shops, and cafes line the street, connecting easily to the Underground Mall, Dongmun Market, Gwandeokjeong, and Sanji Stream.",
        ja: "済州七星路商店街は旧市街中心のファッション・ショッピング街で、『済州の明洞』とも呼ばれます。ブランド衣料、スポーツウェア、雑貨店、カフェが続き、中央地下商店街、東門市場、観徳亭、山地川遊歩道にも自然につながります。",
        zh: "济州七星路商店街位于旧城区中心，是时尚购物街，也被称为“济州的明洞”。品牌服装、运动装、杂货店和咖啡店连成一片，可轻松通往中央地下商场、东门市场、观德亭和山地川步道。",
      },
      중앙지하: {
        ko: "제주중앙지하상가는 제주시 원도심 중앙로 아래를 따라 이어지는 지하 실내 쇼핑아케이드입니다. 의류, 신발, 화장품, 잡화점이 빽빽하게 모여 있고, 카페와 휴식공간도 있어서 날씨와 상관없이 쇼핑하기 좋습니다. 의류, 신발, 가방, 액세서리, 화장품 등 소매점이 중심이고 가격대도 비교적 합리적이며, 출입구가 여러 곳이라 버스정류장, 공영주차장과 동선이 편리합니다.",
        en: "Jeju Jungang Underground Mall is an indoor arcade under Jungang-ro in the old downtown. Clothing, shoes, cosmetics, and variety shops are packed together with cafes and rest areas—great in any weather. Prices are relatively reasonable, and multiple exits connect conveniently to bus stops and public parking.",
        ja: "済州中央地下商店街は中央路の下を走る屋内ショッピングアーケードです。衣料・靴・化粧品・雑貨が密集し、カフェや休憩スペースもあり天候を気にせず買い物できます。出入口が多くバス停・公営駐車場への動線も便利です。",
        zh: "济州中央地下商场是沿中央路下方延伸的室内购物廊。服装、鞋、化妆品、杂货店密集，也有咖啡与休息区，不受天气影响。价格相对实惠，多个出入口连接公交站与公营停车场。",
      },
      중앙로: {
        ko: "제주중앙로상점가는 제주시 원도심 '한짓골' 일대의 골목형 상점가로, 의류, 잡화 쇼핑과 로컬 먹거리, 문화행사가 함께 있는 거리입니다. 중앙로 일대에 이어진 상점 밀집 거리로, 도민들이 자주 찾는 생활형 상권입니다. 의류, 잡화, 식당이 섞여 있어서 구경하면서 천천히 걷기 좋습니다.",
        en: "Jeju Jungang-ro Market is an alley-style shopping street around Hanjitgol in the old downtown, mixing apparel, local food, and cultural events. It’s a everyday shopping area popular with locals—great for a slow stroll among clothes, goods, and eateries.",
        ja: "済州中央路商店街は旧市街『ハンジッゴル』一帯の路地型商店街で、衣料・雑貨・ローカルグルメ・文化イベントが楽しめます。住民もよく訪れる生活型商店街で、ゆっくり歩くのにぴったりです。",
        zh: "济州中央路商店街是旧城区“汉吉谷”一带的巷弄型商店街，融合服装、杂货、本地美食与文化活动，是居民常去的生活商圈，适合边逛边慢慢走。",
      },
    },
  },
  {
    id: "d-location",
    menuLabel: {
      ko: "상점가 위치",
      en: "Locations",
      ja: "場所",
      zh: "位置",
    },
    question: {
      ko: "각 상점가는 어디에 위치해 있나요?",
      en: "Where is each market located?",
      ja: "各商店街はどこにありますか？",
      zh: "各商店街在哪里？",
    },
    category: "districts",
    districtWalkMap: true,
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가는 제주시 원도심 쪽, 중앙로와 동문시장 사이의 산지천 근처 관덕로13길 일대에 위치해 있습니다. 동문재래시장이나 흑돼지거리에서 걸어서 5~10분 정도 거리에 있습니다.",
        en: "Chilsung-ro Market is around Gwandeok-ro 13-gil near Sanji Stream, between Jungang-ro and Dongmun Market—about a 5–10 minute walk from Dongmun Traditional Market or Black Pork Street.",
        ja: "七星路商店街は中央路と東門市場の間、山地川近くの観徳路13ギル一帯にあり、東門在来市場や黒豚通りから徒歩約5〜10分です。",
        zh: "七星路商店街位于中央路与东门市场之间、山地川附近的观德路13街一带，从东门传统市场或黑猪街步行约5–10分钟。",
      },
      중앙지하: {
        ko: "중앙지하상가에 가시려면, 중앙로와 서문로, 동문로 교차점마다 지하로 내려가는 계단, 에스컬레이터 입구들 중 '중앙지하상가'라고 적힌 간판을 찾으시면 쉽게 들어가실 수 있습니다.",
        en: "To enter the Underground Mall, look for “Jungang Underground Mall” signs at stair/escalator entrances near intersections of Jungang-ro, Seomun-ro, and Dongmun-ro.",
        ja: "中央地下商店街へは、中央路・西門路・東門路の交差点付近の階段・エスカレーター入口で『中央地下商店街』の看板を探してください。",
        zh: "前往中央地下商场时，在中央路、西门路、东门路交叉口附近的楼梯或扶梯入口寻找标有“中央地下商场”的指示牌即可进入。",
      },
      중앙로: {
        ko: "중앙로상점가는 제주시 원도심 남문사거리부터 중앙로사거리 일대에 위치하고 있으며 동문시장과 인접해 있습니다.",
        en: "Jungang-ro Market stretches from Nammun Intersection to Jungang-ro Intersection in the old downtown, next to Dongmun Market.",
        ja: "中央路商店街は南門交差点から中央路交差点一帯にあり、東門市場に隣接しています。",
        zh: "中央路商店街位于南门十字路口至中央路十字路口一带，毗邻东门市场。",
      },
    },
  },
  {
    id: "d-hours",
    menuLabel: {
      ko: "운영시간",
      en: "Hours",
      ja: "営業時間",
      zh: "营业时间",
    },
    question: {
      ko: "각 상점가의 운영 시간은 어떻게 되나요?",
      en: "What are each market’s hours?",
      ja: "各商店街の営業時間は？",
      zh: "各商店街的营业时间是？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가의 거리 자체는 24시간 열려 있지만, 가게들은 보통 늦은 오전에 10~11시에 문을 열어 밤 9~10시쯤 문을 닫습니다. 매장마다 차이가 있으니 필요시에는 개별 시간을 확인해 주세요.",
        en: "The street is open 24 hours, but most shops open around 10–11 a.m. and close around 9–10 p.m. Hours vary by store—please check individually if needed.",
        ja: "通り自体は24時間開放ですが、店舗は通常午前10〜11時に開店し、夜9〜10時頃閉店します。店舗ごとに異なるので必要に応じて確認してください。",
        zh: "街道本身24小时开放，店铺通常上午10–11点开门，晚上9–10点左右关门。各店时间不同，请按需确认。",
      },
      중앙지하: {
        ko: "중앙지하상가에는 일반적으로 오전 10시 전후에 문을 열어 저녁 9시쯤 문을 닫는 점포가 많습니다. 매장마다 조금씩 다르니, 너무 이른 시간이나 늦은 시간은 피하시는 게 좋습니다.",
        en: "Many shops in the Underground Mall open around 10 a.m. and close around 9 p.m. Times vary—avoid very early or late visits.",
        ja: "中央地下商店街は多くの店舗が午前10時頃開店、夜9時頃閉店です。店舗差があるので極端に早い・遅い時間は避けてください。",
        zh: "中央地下商场多数店铺约上午10点开门、晚上9点关门。各店略有差异，建议避开过早或过晚时段。",
      },
      중앙로: {
        ko: "중앙로상점가의 거리는 상시 통행 가능하고, 매장 영업시간은 보통 10~20시 전후로 가게마다 다릅니다. 청년몰은 보통 11~20시에 운영하며, 둘째, 넷째 일요일은 휴무입니다.",
        en: "The street is always walkable; shop hours are usually about 10 a.m.–8 p.m. and vary. The Youth Mall typically runs 11 a.m.–8 p.m. and is closed on the 2nd and 4th Sundays.",
        ja: "通りは常時通行可能で、店舗はおおむね10〜20時前後。青年モールは通常11〜20時、第2・第4日曜は休館です。",
        zh: "街道可随时通行，店铺营业时间多为10–20点左右。青年商场通常11–20点营业，第二、第四个周日休息。",
      },
    },
  },
  {
    id: "d-contact",
    menuLabel: {
      ko: "연락처",
      en: "Contact",
      ja: "連絡先",
      zh: "联系方式",
    },
    question: {
      ko: "각 상점가의 공식 연락처는 어떻게 되나요?",
      en: "What are the official contacts?",
      ja: "各商店街の公式連絡先は？",
      zh: "各商店街的官方联系方式是？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가의 공식 연락처는 제주칠성로상점가조합입니다. 문의 전화는 064-723-1510 이고, 주소는 제주시 관덕로13길 12(일도일동) 입니다.",
        en: "Official contact: Jeju Chilsung-ro Market Association. Tel: 064-723-1510. Address: 12 Gwandeok-ro 13-gil, Jeju-si (Ildo 1-dong).",
        ja: "公式連絡先は済州七星路商店街組合です。電話 064-723-1510、住所は済州市観徳路13ギル12（一徒一洞）。",
        zh: "官方联系：济州七星路商店街组合。电话：064-723-1510。地址：济州市观德路13街12号（一徒一洞）。",
      },
      중앙지하: {
        ko: "제주중앙지하상가 공식 문의 전화는 064-752-8776 입니다.",
        en: "Official phone for Jeju Jungang Underground Mall: 064-752-8776.",
        ja: "済州中央地下商店街の公式電話は 064-752-8776 です。",
        zh: "济州中央地下商场官方电话：064-752-8776。",
      },
      중앙로: {
        ko: "중앙로상점가상인회의 주소는 제주특별자치도 제주시 관덕로 8길 25 입니다.",
        en: "Jungang-ro Market Merchants Association address: 25 Gwandeok-ro 8-gil, Jeju-si, Jeju Special Self-Governing Province.",
        ja: "中央路商店街商人会の住所は済州特別自治道済州市観徳路8ギル25です。",
        zh: "中央路商店街商会地址：济州特别自治道济州市观德路8街25号。",
      },
    },
  },
  {
    id: "d-products",
    menuLabel: {
      ko: "판매품목",
      en: "Products",
      ja: "取扱商品",
      zh: "售卖商品",
    },
    question: {
      ko: "각 상점가에서는 주로 어떤 상품을 판매하나요?",
      en: "What do the markets mainly sell?",
      ja: "各商店街では主に何を売っていますか？",
      zh: "各商店街主要卖什么？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가는 의류, 신발, 가방 같은 패션 아이템이 중심입니다. 스포츠 브랜드, 캐주얼 브랜드의류, 액세서리, 생활소품까지 다양해서 옷 구경하기 좋습니다.",
        en: "Chilsung-ro focuses on fashion—clothes, shoes, and bags—plus sports/casual brands, accessories, and lifestyle goods.",
        ja: "七星路は衣料・靴・バッグなどのファッションが中心。スポーツ・カジュアルブランド、アクセサリー、生活雑貨も豊富です。",
        zh: "七星路以服装、鞋、包等时尚商品为主，也有运动/休闲品牌、配饰和生活杂货。",
      },
      중앙지하: {
        ko: "중앙지하상가에는 의류, 신발, 가방, 액세서리, 화장품 같은 패션, 뷰티 상품이 가장 많습니다. 생활용품과 간단한 기념품, 간식거리도 함께 판매하고 있습니다.",
        en: "The Underground Mall mainly offers fashion and beauty—clothes, shoes, bags, accessories, cosmetics—plus daily goods, souvenirs, and snacks.",
        ja: "中央地下商店街はファッション・ビューティー（衣料・靴・バッグ・アクセサリー・化粧品）が中心で、生活用品・土産・軽食もあります。",
        zh: "中央地下商场以服装、鞋、包、配饰、化妆品等时尚美妆为主，也有日用品、纪念品和小吃。",
      },
      중앙로: {
        ko: "중앙로상점가에는 의류, 신발, 가방, 액세서리 같은 생활 쇼핑이 많고, 골목시장 느낌의 잡화, 분식, 간식도 있습니다. 청년몰 쪽은 로컬 브랜드 소품이나 디저트 매장도 만날 수 있습니다.",
        en: "Jungang-ro has everyday shopping (clothes, shoes, bags, accessories) plus alley-market goods, snacks, and street food. The Youth Mall also has local-brand goods and dessert shops.",
        ja: "中央路は衣料・靴・バッグ・アクセサリーなどの生活買い物が多く、路地市場風の雑貨や軽食もあります。青年モールにはローカルブランドやデザート店も。",
        zh: "中央路多有服装、鞋、包、配饰等生活购物，也有巷弄市场风格的杂货和小吃。青年商场还有本地品牌小物和甜品店。",
      },
    },
  },
  {
    id: "d-bus",
    menuLabel: {
      ko: "버스",
      en: "Bus",
      ja: "バス",
      zh: "公交",
    },
    question: {
      ko: "각 상점가에 버스로 오려면 어느 노선을 타야 하나요?",
      en: "Which buses go to each market?",
      ja: "各商店街へはどのバスですか？",
      zh: "去各商店街要坐哪路公交？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가에 버스로 오시려면 공항, 연동 쪽에서는 300번, 315번 등 중앙로를 지나는 시내버스를 이용하시면 됩니다. '중앙로'나 '관덕정' 주변 정류장에서 내려서 도보 5분 정도 걸으시면 칠성로 입구에 도착합니다.",
        en: "From the airport/Yeon-dong area, take city buses such as 300 or 315 via Jungang-ro. Get off near Jungang-ro or Gwandeokjeong and walk about 5 minutes to the Chilsung-ro entrance.",
        ja: "空港・連洞方面からは300・315番など中央路経由の市内バスを利用。『中央路』『観徳亭』周辺で降り、徒歩約5分で七星路入口です。",
        zh: "从机场、连洞方向可乘坐途经中央路的市内公交如300、315路，在“中央路”或“观德亭”附近下车，步行约5分钟到七星路入口。",
      },
      중앙지하: {
        ko: "제주중앙지하상가에 버스로 오시려면, '동문로터리(동문시장)'나 '중앙로사거리' 또는 관덕정 정류장에서 내려 3~5분만 걸으면 됩니다. 이쪽을 지나는 대표 노선은 302, 315, 316, 325, 365, 411, 412번 등입니다.",
        en: "For the Underground Mall, get off at Dongmun Rotary (Dongmun Market), Jungang-ro Intersection, or Gwandeokjeong—then walk 3–5 minutes. Key routes include 302, 315, 316, 325, 365, 411, and 412.",
        ja: "中央地下商店街は『東門ロータリー（東門市場）』『中央路交差点』『観徳亭』で降り徒歩3〜5分。代表路線は302・315・316・325・365・411・412など。",
        zh: "去中央地下商场可在“东门环岛（东门市场）”“中央路十字路口”或观德亭站下车，步行3–5分钟。主要线路：302、315、316、325、365、411、412等。",
      },
      중앙로: {
        ko: "중앙로상점가에 버스로 오실때는 '중앙로사거리' 또는 관덕정, 서문시장, 동문시장 정류장에 내리면 가깝습니다. 중앙로사거리를 경유하는 노선은 316, 325, 326-1, 332, 302, 365, 370번 / 제주연안여객터미널 315, 466 등이 있습니다.",
        en: "For Jungang-ro Market, alight at Jungang-ro Intersection, Gwandeokjeong, Seomun Market, or Dongmun Market. Routes via Jungang-ro Intersection include 316, 325, 326-1, 332, 302, 365, 370; from Jeju Coastal Ferry Terminal: 315, 466, etc.",
        ja: "中央路商店街は『中央路交差点』『観徳亭』『西門市場』『東門市場』が便利。中央路交差点経由は316・325・326-1・332・302・365・370、沿岸旅客ターミナルからは315・466など。",
        zh: "去中央路商店街可在中央路十字路口、观德亭、西门市场、东门市场下车。途经中央路十字路口的线路有316、325、326-1、332、302、365、370；从济州沿岸客运码头有315、466等。",
      },
    },
    pageCta: {
      to: "/transport?tab=stops",
      label: {
        ko: "정류장 지도 보기",
        en: "View stop map",
        ja: "停留所マップを見る",
        zh: "查看车站地图",
      },
    },
  },
  {
    id: "d-parking",
    menuLabel: {
      ko: "주차",
      en: "Parking",
      ja: "駐車",
      zh: "停车",
    },
    question: {
      ko: "각 상점가 주변에 주차장이 있나요?",
      en: "Is there parking near each market?",
      ja: "各商店街の近くに駐車場はありますか？",
      zh: "各商店街附近有停车场吗？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 근처 주차장으로는 칠성골 공영주차장과 칠성상가 제2 공영주차장이 있고, 조금만 걸으면 관덕정 서측 공영주차장이나 동문시장 공영주차장, 칠성로 북쪽끝 입구 뒷편에 공영주차장 등 이용할 수 있습니다.",
        en: "Nearby: Chilsunggol Public Parking and Chilsung Market Parking 2. A short walk also reaches Gwandeokjeong West Parking, Dongmun Market Parking, and parking behind the north entrance of Chilsung-ro.",
        ja: "近くに七星ゴル公営駐車場、七星商店街第2公営駐車場があり、少し歩けば観徳亭西側・東門市場・七星路北側入口裏の公営駐車場も利用できます。",
        zh: "附近有七星谷公营停车场、七星商场第2公营停车场；稍走还可使用观德亭西侧、东门市场及七星路北端入口后方的公营停车场。",
      },
      중앙지하: {
        ko: "중앙지하상가 근처에 '중앙지하상가 동측/서측 공영주차장'이 있고, 걸어서 5~10분 거리엔 관덕정 서측 공영주차장, 북수구 공영주차장, 동문시장 공영주차장도 이용할 수 있습니다.",
        en: "There are east/west public lots for the Underground Mall; within a 5–10 minute walk are also Gwandeokjeong West, Buksu, and Dongmun Market parking.",
        ja: "中央地下商店街の東側／西側公営駐車場があり、徒歩5〜10分圏に観徳亭西側・北水口・東門市場の公営駐車場もあります。",
        zh: "中央地下商场附近有东侧/西侧公营停车场，步行5–10分钟还有观德亭西侧、北水口、东门市场公营停车场。",
      },
      중앙로: {
        ko: "중앙로상점가 가까운 주차장으로 한짓골 인근의 '중앙로상점가 공영주차장'과 관덕정 서측, 북수구, 동문시장 공영주차장, 중앙지하상가 인근 주차장을 이용할 수 있습니다.",
        en: "Nearby options include Jungang-ro Market Public Parking near Hanjitgol, plus Gwandeokjeong West, Buksu, Dongmun Market, and Underground Mall parking.",
        ja: "ハンジッゴル近くの中央路商店街公営駐車場のほか、観徳亭西側・北水口・東門市場・中央地下商店街付近の駐車場が使えます。",
        zh: "可使用汉吉谷附近的中央路商店街公营停车场，以及观德亭西侧、北水口、东门市场、中央地下商场附近停车场。",
      },
    },
    pageCta: {
      to: "/facilities?kind=parking",
      label: {
        ko: "주차장 지도 보기",
        en: "View parking map",
        ja: "駐車場マップを見る",
        zh: "查看停车场地图",
      },
    },
  },
  {
    id: "d-restroom",
    menuLabel: {
      ko: "화장실",
      en: "Restrooms",
      ja: "トイレ",
      zh: "洗手间",
    },
    question: {
      ko: "각 상점가에 화장실은 어디에 있나요?",
      en: "Where are the restrooms?",
      ja: "各商店街のトイレはどこですか？",
      zh: "各商店街的洗手间在哪里？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 안에는 총8개의 화장실이 있고, 가장 가까운화장실은 산지천변 영빈모텔 옆에 위치해 있습니다. 장애인 화장실도 있습니다. 중앙지하상가, 동문공설시장 종합안내센터 옆, 탑동광장 등에 위치해 있습니다.",
        en: "There are 8 restrooms in/around Chilsung-ro. The nearest is beside Yeongbin Motel along Sanji Stream (accessible restroom available). Others are at the Underground Mall, beside Dongmun Market info center, Tapdong Square, etc.",
        ja: "七星路周辺にトイレは計8か所。最も近いのは山地川沿いのヨンビンモーテル横で、多目的トイレもあります。中央地下商店街、東門公設市場案内センター横、塔洞広場などにもあります。",
        zh: "七星路一带共有8处洗手间，最近的在山地川边迎宾旅馆旁，设有无障碍卫生间。另有中央地下商场、东门公设市场综合问讯处旁、塔洞广场等处。",
      },
      중앙지하: {
        ko: "중앙지하상가 화장실은 중앙로 구간은 5, 7번 출입구 쪽, 동문로 구간은 1, 2번 출입구 쪽, 9번출입구 쪽에 있습니다. 상가 안 안내표지를 따라가면 찾을 수 있습니다.",
        en: "Underground Mall restrooms: Jungang-ro section near exits 5 & 7; Dongmun-ro section near exits 1, 2, and 9. Follow indoor signs.",
        ja: "中央地下商店街のトイレは中央路区間が5・7番出入口付近、東門路区間が1・2番、9番出入口付近。館内案内表示に従ってください。",
        zh: "中央地下商场洗手间：中央路段在5、7号出入口附近；东门路段在1、2号及9号出入口附近，按场内指示即可找到。",
      },
      중앙로: {
        ko: "중앙로상점가에서 화장실은 중앙로상점가주차장 옆 공용화장실과 동문시장 안내센터 쪽 화장실을 이용할 수 있습니다. 관덕정, 탑동광장 주변 공중화장실도 비교적 가깝습니다.",
        en: "Use the public restroom beside Jungang-ro Market parking or near the Dongmun Market info center. Public toilets around Gwandeokjeong and Tapdong Square are also nearby.",
        ja: "中央路商店街駐車場横の共用トイレや東門市場案内センター側のトイレが利用できます。観徳亭・塔洞広場周辺の公衆トイレも近いです。",
        zh: "可使用中央路商店街停车场旁的公用洗手间或东门市场问讯处附近洗手间；观德亭、塔洞广场周边公厕也较近。",
      },
    },
    pageCta: {
      to: "/facilities?kind=toilet",
      label: {
        ko: "화장실 지도 보기",
        en: "View restroom map",
        ja: "トイレマップを見る",
        zh: "查看洗手间地图",
      },
    },
  },
  {
    id: "d-smoking",
    menuLabel: {
      ko: "흡연",
      en: "Smoking",
      ja: "喫煙",
      zh: "吸烟",
    },
    question: {
      ko: "각 상점가에서 흡연은 어디서 할 수 있나요?",
      en: "Where can I smoke?",
      ja: "各商店街で喫煙できる場所は？",
      zh: "各商店街哪里可以吸烟？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 거리 대부분은 보행자 공간이라 금연 구역인 곳이 많습니다. 골목 바깥쪽 흡연구역이나 재떨이가 있는 공간에서만 잠깐 피우시는 게 안전합니다.",
        en: "Most of Chilsung-ro is a pedestrian/no-smoking area. Smoke only in designated spots outside the alleys or where ashtrays are provided.",
        ja: "七星路の多くは歩行者空間で禁煙です。路地外側の喫煙所や灰皿のある場所でのみ喫煙してください。",
        zh: "七星路大部分为步行/禁烟区，请仅在巷外指定吸烟区或有烟灰缸处短暂吸烟。",
      },
      중앙지하: {
        ko: "중앙지하상가는 실내 공공장소이므로 전 구역 금연입니다. 흡연은 지상으로 올라가 지정된 야외 흡연구역에서만 해 주세요.",
        en: "The Underground Mall is entirely no-smoking as an indoor public space. Smoke only in designated outdoor areas upstairs.",
        ja: "中央地下商店街は屋内公共空間のため全域禁煙。喫煙は地上の指定屋外喫煙所のみでお願いします。",
        zh: "中央地下商场为室内公共场所，全区禁烟。请仅在地上指定户外吸烟区吸烟。",
      },
      중앙로: {
        ko: "중앙로상점가 골목 안은 원칙적으로 금연인 곳이 많습니다. 흡연은 출입구 밖 지상 지정 흡연구역이나 흡연부스에서만 해주세요. 현장 안내 표지를 따라가면 찾을 수 있습니다.",
        en: "Many Jungang-ro alleys are no-smoking. Use designated outdoor smoking areas or booths outside entrances—follow on-site signs.",
        ja: "中央路の路地内は原則禁煙が多いです。出入口外の指定喫煙所や喫煙ブースのみで。現地案内表示に従ってください。",
        zh: "中央路巷内原则上多为禁烟，请仅在出入口外指定吸烟区或吸烟亭，按现场指示寻找。",
      },
    },
  },
  {
    id: "d-pet",
    menuLabel: {
      ko: "반려동물",
      en: "Pets",
      ja: "ペット",
      zh: "宠物",
    },
    question: {
      ko: "각 상점가에 반려동물을 데려가도 되나요?",
      en: "Can I bring pets?",
      ja: "各商店街にペットを連れて行けますか？",
      zh: "可以带宠物去各商店街吗？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가는 야외 거리라 목줄을 잘 착용하면 반려동물과 함께 산책하시는 분들도 있습니다. 다만 실내 매장 입장은 가게마다 규정이 다르니, 들어가기 전에 직원에게 한 번 여쭤보시는 게 좋습니다.",
        en: "As an outdoor street, many people walk pets on a leash on Chilsung-ro. Indoor shop entry rules vary—please ask staff before entering.",
        ja: "屋外の通りなのでリード着用でペットと散歩する人もいます。店内入場は店舗ごとに異なるので、入る前に店員に確認してください。",
        zh: "因是户外街道，不少人牵绳带宠物散步。室内店铺规定各异，进入前请先询问店员。",
      },
      중앙지하: {
        ko: "중앙지하상가는 반려동물 동반이 가능합니다. 다만, 반려동물 동반고객 상가방문 시 이용 기준에 한합니다. 필요시 방문 전 064-752-8776으로 확인하시기 바랍니다.",
        en: "Pets are allowed in the Underground Mall subject to visitor guidelines. Call 064-752-8776 before visiting if needed.",
        ja: "中央地下商店街はペット同伴可ですが、利用基準に従います。必要なら事前に 064-752-8776 へご確認ください。",
        zh: "中央地下商场可携带宠物，但须遵守相关使用规定。如有需要请提前致电 064-752-8776 确认。",
      },
      중앙로: {
        ko: "중앙로상점가에서 반려동물과 거리 산책은 가능하지만, 매장 내부 출입은 가게별로 제한이 다릅니다. 캐리어를 지참하거나, 입장 전 직원에게 확인하시는게 확실합니다.",
        en: "Street walks with pets are fine on Jungang-ro, but indoor entry varies by shop. Bring a carrier or ask staff before entering.",
        ja: "中央路でペットとの散歩は可能ですが、店内は店舗ごとに制限あり。キャリー持参か、入場前に店員へ確認を。",
        zh: "中央路可带宠物在街上散步，但店内规定因店而异。建议携带宠物包或入店前向店员确认。",
      },
    },
  },
  {
    id: "d-food",
    menuLabel: {
      ko: "음식점",
      en: "Restaurants",
      ja: "飲食店",
      zh: "餐饮",
    },
    question: {
      ko: "각 상점가에서 유명한 음식점이 어디인가요?",
      en: "What are popular restaurants?",
      ja: "各商店街の人気飲食店は？",
      zh: "各商店街有哪些人气餐厅？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가에서 많이 찾는 음식점으로는 해바라기, 양씨네전복칼국수, 쿠미 돈까스, 도도라멘, 제주조개칼국수, 아주반점, 온차, 칠성뷔페, 탑부평, 스시도모다찌 초밥 칠성점 등이 있습니다.",
        en: "Popular spots on Chilsung-ro include Haebaragi, Yang’s Abalone Kalguksu, Kumi Tonkatsu, Dodo Ramen, Jeju Clam Kalguksu, Aju Chinese Restaurant, Oncha, Chilsung Buffet, Tapbupyeong, and Sushi Domodacchi Chilsung.",
        ja: "七星路で人気なのはヘバラギ、ヤン氏アワビカルグクス、クミトンカツ、ドドラメン、済州貝カルグクス、アジュ飯店、オンチャ、七星ビュッフェ、タッププピョン、寿司ドモダッチ七星店など。",
        zh: "七星路人气餐厅包括向日葵、杨氏鲍鱼刀切面、库米炸猪排、多多拉面、济州蛤蜊刀切面、亚洲饭店、温茶、七星自助、塔富平、寿司友多驰七星店等。",
      },
      중앙지하: {
        ko: "중앙지하상가 안에서 식사로 많이 찾는 곳은 푸짐한밥상(돈까스, 돌솥비빔밥), 용우동(우동, 분식)이고, 간단한 간식, 브런치는 샌드데이(샌드위치), 맘스터치 같은 매장도 있습니다.",
        en: "Inside the Underground Mall, popular meals include Pujimhan Bapsang (tonkatsu, hot-pot bibimbap) and Yong Udon; for snacks/brunch try Sand Day and Mom’s Touch.",
        ja: "中央地下商店街内の食事人気はプジマン・バプサン（トンカツ・石焼ビビンバ）、ヨンうどん。軽食・ブランチはサンドデイ、マムスタッチなど。",
        zh: "中央地下商场内人气用餐有丰盛饭桌（炸猪排、石锅拌饭）、龙乌冬；轻食/早午餐可选三明治日、妈妈汉堡等。",
      },
      중앙로: {
        ko: "중앙로상점가에는 전통 먹거리뿐만 아니라 다양한 종류의 음식점이 많이 있습니다. 한짓골 거리에는 젊은 층을 위한, 골목시장 안에는 여러 세대가 함께 할 수 있는 음식점이 있습니다.",
        en: "Jungang-ro offers traditional and varied dining—youth-oriented spots on Hanjitgol Street and multi-generational eateries in the alley market.",
        ja: "中央路には伝統グルメから多様な飲食店が揃います。ハンジッゴルは若い世代向け、路地市場内は世代を超えて楽しめる店が多いです。",
        zh: "中央路既有传统美食也有多样餐厅：汉吉谷街偏年轻客群，巷内市场则有适合各年龄层的店铺。",
      },
    },
  },
  {
    id: "d-cafe",
    menuLabel: {
      ko: "카페",
      en: "Cafes",
      ja: "カフェ",
      zh: "咖啡店",
    },
    question: {
      ko: "각 상점가에서 유명한 카페는 어디인가요?",
      en: "What are popular cafes?",
      ja: "各商店街の人気カフェは？",
      zh: "各商店街有哪些人气咖啡店？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 주변에서 많이 찾는 카페는 한옥카페 마음에온, 뉴스페이스커피, 블레스크, 백억커피, 스타벅스 제주칠성점 등이 있습니다.",
        en: "Popular cafes near Chilsung-ro: Hanok Cafe Maeumeon, New Space Coffee, Blesque, 10 Billion Coffee, and Starbucks Jeju Chilsung.",
        ja: "七星路周辺の人気カフェは韓屋カフェ『マウメオン』、ニュースペースコーヒー、ブレスク、百億コーヒー、スターバックス済州七星店など。",
        zh: "七星路附近人气咖啡有韩屋咖啡“心之温”、New Space Coffee、Blesque、百亿咖啡、星巴克济州七星店等。",
      },
      중앙지하: {
        ko: "중앙지하상가에서 많이 찾는 카페로는 샌드데이, 산도롱앤또똣, 샤베르 등이 있습니다. 매장 입점은 변동될 수 있어 현장 안내도나 지도앱 확인이 가장 정확합니다.",
        en: "Popular cafes in the Underground Mall include Sand Day, Sandorong & Ttoddot, and Chaber. Tenants may change—check on-site maps or map apps.",
        ja: "中央地下商店街の人気カフェはサンドデイ、サンドロン＆トットッ、シャベルなど。出店は変わることがあるので現地案内や地図アプリで確認を。",
        zh: "中央地下商场人气咖啡有三明治日、山多龙与多多、Chaber 等。入驻店铺可能变动，请以现场导览或地图应用为准。",
      },
      중앙로: {
        ko: "중앙로상점가에서 많이 찾는 카페로는 한짓골 거리의 '풍류', '윤재커피', 중앙로 대도로변 '관심사', '컴플렉스','카페띠아모' 같은 곳이 있습니다.",
        en: "Popular Jungang-ro cafes include Pungryu and Yunjae Coffee on Hanjitgol Street, and Gwansimsa, Complex, and Cafe Tiamo along the main road.",
        ja: "中央路の人気カフェはハンジッゴルの『風流』『ユンジェコーヒー』、大通り沿いの『関心事』『コンプレックス』『カフェティアモ』など。",
        zh: "中央路人气咖啡包括汉吉谷街的“风流”“润宰咖啡”，以及中央路干道旁的“关心事”“Complex”“Cafe Tiamo”等。",
      },
    },
  },
  {
    id: "d-convenience",
    menuLabel: {
      ko: "편의점",
      en: "Convenience Stores",
      ja: "コンビニ",
      zh: "便利店",
    },
    question: {
      ko: "각 상점가에 편의점은 어디에 있나요?",
      en: "Where are convenience stores?",
      ja: "各商店街のコンビニはどこですか？",
      zh: "各商店街的便利店在哪里？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 근처의 편의점은 CU칠성로점(관덕로11길 8-3), GS25 제주칠성로점(관덕로15길 22), GS25 제주탑동점(중앙로 21)이 있습니다.",
        en: "Near Chilsung-ro: CU Chilsung-ro (8-3 Gwandeok-ro 11-gil), GS25 Jeju Chilsung-ro (22 Gwandeok-ro 15-gil), GS25 Jeju Tapdong (21 Jungang-ro).",
        ja: "七星路近くのコンビニは CU七星路店（観徳路11ギル8-3）、GS25済州七星路店（観徳路15ギル22）、GS25済州塔洞店（中央路21）。",
        zh: "七星路附近便利店：CU七星路店（观德路11街8-3）、GS25济州七星路店（观德路15街22）、GS25济州塔洞店（中央路21）。",
      },
      중앙지하: {
        ko: "중앙지하상가에서 가까운 편의점은 지하상가슈퍼 등이 있습니다.",
        en: "Near the Underground Mall you’ll find shops like Underground Mall Super.",
        ja: "中央地下商店街近くには地下商店街スーパーなどがあります。",
        zh: "中央地下商场附近有地下商场超市等。",
      },
      중앙로: {
        ko: "중앙로상점가 근처의 편의점은 GS25 제주문화점(중앙로 62), CU 제주중앙로점(중앙로14길 1), CU 제주탑동중앙점(중앙로8길 5) 등이 있고, 칠성로 쪽으로 조금 더 걸으면 GS25 제주칠성로점(관덕로15길 15), 세븐일레븐 제주칠성로점(관덕로15길 22)도 가깝습니다.",
        en: "Near Jungang-ro: GS25 Jeju Culture (62 Jungang-ro), CU Jeju Jungang-ro (1 Jungang-ro 14-gil), CU Jeju Tapdong Jungang (5 Jungang-ro 8-gil). A bit toward Chilsung-ro: GS25 Jeju Chilsung-ro and 7-Eleven Jeju Chilsung-ro.",
        ja: "中央路近くは GS25済州文化店、CU済州中央路店、CU済州塔洞中央店など。七星路方面へ少し歩けば GS25・セブンイレブン済州七星路店も近いです。",
        zh: "中央路附近有 GS25济州文化店、CU济州中央路店、CU济州塔洞中央店等；往七星路再走一点还有 GS25、7-Eleven 济州七星路店。",
      },
    },
  },
  {
    id: "d-stay",
    menuLabel: {
      ko: "숙소",
      en: "Lodging",
      ja: "宿泊",
      zh: "住宿",
    },
    question: {
      ko: "각 상점가 주변에 숙소는 어디에 있나요?",
      en: "Where can I stay nearby?",
      ja: "各商店街周辺の宿は？",
      zh: "各商店街附近有哪些住宿？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 근처엔 탑동, 동문시장 방면으로 호텔 리젠트마린 더 블루, 호텔 휘슬락, 쉐라톤 제주호텔, 맹그로브 제주 시티, 아스타호텔, 제주 스테이 호텔 같은 숙소 외 게스트하우스가 몇곳이 있습니다.",
        en: "Toward Tapdong and Dongmun Market: Hotel Regent Marine The Blue, Hotel Whistle Lock, Sheraton Jeju, Mangrove Jeju City, Asta Hotel, Jeju Stay Hotel, plus several guesthouses.",
        ja: "塔洞・東門市場方面にホテルリジェントマリン・ザ・ブルー、ホテルウィッスラック、シェラトン済州、マングローブ済州シティ、アスタホテル、済州ステイホテルなどのほかゲストハウスもあります。",
        zh: "塔洞、东门市场方向有丽晶海洋蓝酒店、Whistle Lock酒店、济州喜来登、红树林济州城市、阿斯塔酒店、济州Stay酒店等，另有多家民宿。",
      },
      중앙지하: {
        ko: "중앙지하상가 주변에는 도보 10~15분 권에 관덕정 쪽에 스타즈호텔 제주로베로, 동문시장 쪽에 휘슬락, 탑동쪽 리젠트마린 더 블루, 오션스위츠 등의 호텔과 게스트하우스가 많습니다.",
        en: "Within a 10–15 minute walk: Staz Hotel Jeju Robero near Gwandeokjeong; Whistle Lock toward Dongmun Market; Regent Marine The Blue and Ocean Suites toward Tapdong, plus many guesthouses.",
        ja: "徒歩10〜15分圏に観徳亭側スタッズホテル済州ロベロ、東門市場側ウィッスラック、塔洞側リジェントマリン・ザ・ブルー、オーシンスイーツなどのホテルとゲストハウスがあります。",
        zh: "步行10–15分钟范围内：观德亭侧有Staz Hotel Jeju Robero，东门市场侧有Whistle Lock，塔洞侧有丽晶海洋蓝、Ocean Suites等酒店及民宿。",
      },
      중앙로: {
        ko: "중앙로상점가의 도보권 숙소는 탑동, 동문시장 방면에 몰려 있고, 게스트하우스, 호텔 휘슬락, 리젠트마린 더 블루, 오션스위츠, 라마다프라자 제주 같은 곳이 가까운 편입니다.",
        en: "Walkable lodging clusters toward Tapdong and Dongmun Market: guesthouses, Hotel Whistle Lock, Regent Marine The Blue, Ocean Suites, and Ramada Plaza Jeju.",
        ja: "徒歩圏の宿は塔洞・東門市場方面に集中。ゲストハウス、ホテルウィッスラック、リジェントマリン・ザ・ブルー、オーシンスイーツ、ラマダプラザ済州などが近いです。",
        zh: "步行可达住宿多集中在塔洞、东门市场一带，有民宿、Whistle Lock酒店、丽晶海洋蓝、Ocean Suites、华美达广场济州等。",
      },
    },
  },
  {
    id: "d-tourism",
    menuLabel: {
      ko: "관광",
      en: "Sightseeing",
      ja: "観光",
      zh: "观光",
    },
    question: {
      ko: "각 상점가 주변의 관광지나 이벤트가 있나요?",
      en: "Any nearby sights or events?",
      ja: "周辺の観光地やイベントは？",
      zh: "附近有景点或活动吗？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가 주변엔 동문시장, 관덕정, 제주목관아, 산지천 산책로, 탑동광장 같은 볼거리가 있습니다. 주말이나 성수기에는 플리마켓, 버스킹, 프로모션 행사 등이 열릴 때가 있고, 9월 산지천축제, 10월 탐라문화제, 칠성로 굿데이페스타처럼 시기별(5월, 10~11월 또는 12월 크리스마스이브 날짜변동 있을수 있음) 로 이벤트가 열리니 방문 전 일정을 확인해보시기 바랍니다.",
        en: "Nearby sights: Dongmun Market, Gwandeokjeong, Jeju Mokgwana, Sanji Stream path, Tapdong Square. Weekends/peak season may bring flea markets, busking, and promos. Seasonal events include Sanji Stream Festival (Sep), Tamna Cultural Festival (Oct), and Chilsung-ro Good Day Festa (dates may vary)—check schedules before visiting.",
        ja: "周辺には東門市場、観徳亭、済州牧官衙、山地川遊歩道、塔洞広場など。週末・繁忙期はフリマや路上ライブも。山地川祭り（9月）、耽羅文化祭（10月）、七星路グッドデイフェスタなど季節イベントがあるので事前確認を。",
        zh: "附近有东门市场、观德亭、济州牧官衙、山地川步道、塔洞广场等。周末或旺季常有跳蚤市场、街头表演。另有9月山地川节、10月耽罗文化节、七星路Good Day Festa等季节活动（日期或有变动），请出行前确认。",
      },
      중앙지하: {
        ko: "중앙지하상가의 가까운 관광지는 동문시장, 관덕정, 제주목관아, 산지천, 탑동광장 등입니다. 주말, 시즌엔 동문시장, 탑동 일대에서 행사나 공연이 열리기도 합니다.",
        en: "Nearby sights: Dongmun Market, Gwandeokjeong, Jeju Mokgwana, Sanji Stream, Tapdong Square. Weekends and peak seasons often bring events/performances around Dongmun Market and Tapdong.",
        ja: "近い観光地は東門市場、観徳亭、済州牧官衙、山地川、塔洞広場など。週末・シーズンは東門市場や塔洞一帯でイベント・公演があることも。",
        zh: "附近景点：东门市场、观德亭、济州牧官衙、山地川、塔洞广场等。周末或旺季，东门市场与塔洞一带常有活动或演出。",
      },
      중앙로: {
        ko: "중앙로상점가 주변 관광지는 관덕정, 제주목관아, 동문시장 야시장, 산지천, 탑동광장 등입니다. 시즌에 따라 영화문화예술센터 일대에서 소규모 행사, 공연이 열리기도 합니다.",
        en: "Nearby: Gwandeokjeong, Jeju Mokgwana, Dongmun night market, Sanji Stream, Tapdong Square. Seasonal small events/shows may run around the Film & Culture Arts Center.",
        ja: "周辺は観徳亭、済州牧官衙、東門市場夜市、山地川、塔洞広場など。シーズンにより映画文化芸術センター一帯で小規模イベント・公演もあります。",
        zh: "附近有观德亭、济州牧官衙、东门夜市、山地川、塔洞广场等。旺季电影文化艺术中心一带也可能有小型活动或演出。",
      },
    },
  },
  {
    id: "d-rest",
    menuLabel: {
      ko: "휴게공간",
      en: "Rest Areas",
      ja: "休憩スペース",
      zh: "休息区",
    },
    question: {
      ko: "각 상점가에 휴게 공간이 있나요?",
      en: "Are there rest areas?",
      ja: "各商店街に休憩スペースはありますか？",
      zh: "各商店街有休息区吗？",
    },
    category: "districts",
    answersByDistrict: {
      칠성로: {
        ko: "칠성로상점가는 차 없는 거리로 조성되면서 구간 중간중간에 벤치 같은 휴게 공간이 있고, 상점가 고객센터 주변에서도 잠깐 쉬어가기 좋습니다.",
        en: "As a car-free street, Chilsung-ro has benches along the way, and the customer center area is also good for a short break.",
        ja: "車の通らない通りとして整備され、区間ごとにベンチなどの休憩スペースがあり、お客様センター周辺でも休めます。",
        zh: "七星路为步行街，沿途设有座椅等休息处，客户中心附近也很适合稍作休息。",
      },
      중앙지하: {
        ko: "중앙지하상가 중앙 통로 쪽에 벤치와 휴게 공간이 마련돼 있습니다. 쉼터 같은 휴게 공간이 있고 관광안내 키오스크 주변에서도 잠깐 쉬기 좋습니다.",
        en: "Benches and rest spots are along the central corridor, including lounge areas near tourism info kiosks.",
        ja: "中央通路沿いにベンチや休憩スペースがあり、観光案内キオスク周辺でも休めます。",
        zh: "中央通道旁设有座椅和休息区，旅游咨询亭附近也适合稍作休息。",
      },
      중앙로: {
        ko: "중앙로상점가 거리 중간중간에는 벤치가 있고 쉬어갈 만한 곳이 많습니다. 근처 산지천 산책로, 탑동광장도 휴식하기 좋습니다.",
        en: "Benches are scattered along Jungang-ro. Sanji Stream path and Tapdong Square nearby are also great for resting.",
        ja: "通りの途中にベンチが多く、近くの山地川遊歩道や塔洞広場も休憩に適しています。",
        zh: "中央路沿途多有座椅，附近山地川步道、塔洞广场也很适合休息。",
      },
    },
  },
];
