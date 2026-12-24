// ===== 釜山五日遊：固定資料（行程由這裡維護）=====
// 修改行程：改 TRIP_ITEMS，commit + push 就會更新網站。

const TRIP = {
  title: '釜山五日遊',
  subtitle: 'Busan Winter Trip',
  start: '2027-01-20',
  end: '2027-01-24',
  people: ['姊', '尊', '盧'],
};

const FLIGHTS = [
  { dir: '去程', date: '1/20 (三)', from: '台北桃園', fromCode: 'TPE', dep: '02:40', to: '釜山金海', toCode: 'PUS', arr: '06:10', airline: '待補', flightNo: '待補', note: '凌晨班機，前一晚就要到機場' },
  { dir: '回程', date: '1/24 (日)', from: '釜山金海', fromCode: 'PUS', dep: '21:50', to: '台北桃園', toCode: 'TPE', arr: '23:40', airline: '待補', flightNo: '待補', note: '最晚 18:50 從飯店出發去機場' },
];

const HOTELS = [
  {
    key: 'haeundae', label: '住宿一', name: 'Kolon Seacloud Hotel', area: '海雲台', status: '暫定',
    nights: '1/20 (三) → 1/21 (四)，共 1 晚', nightDays: [1],
    checkIn: '待確認', checkOut: '待確認',
    address: '287 Haeundaehaebyeon-ro, Haeundae-gu（해운대해변로 287）',
    mapUrl: 'https://maps.app.goo.gl/E6F17TxBs3YvVyHbA',
    notes: ['櫃台在 4 樓（프론트 4층）', '就在海雲台海灘旁，步行到海雲台市場、海雲台站約 10 分鐘', '1/20 早上先寄放行李；1/21 退房後行李寄放到晚上'],
    lat: 35.1605, lng: 129.1624, color: '#7FB8E6',
  },
  {
    key: 'beomil', label: '住宿二', name: 'Allzib Archive 4H Busan', area: '凡一（西面南邊）', status: '暫定',
    nights: '1/21 (四) → 1/24 (日)，共 3 晚', nightDays: [2, 3, 4],
    checkIn: '待確認', checkOut: '待確認',
    address: '15 Jayupyeonghwa-ro, Busanjin-gu（자유평화로 15）',
    mapUrl: 'https://maps.app.goo.gl/RyamxX5CbStCNqWG8',
    notes: ['在凡一站／凡內谷站一帶（1 號線），離西面站 2 站，約 2 公里', '南浦、札嘎其、富平夜市都在 1 號線上', '地圖位置是依路名估計，以 Google 地圖連結為準'],
    lat: 35.1415, lng: 129.0605, color: '#F6A091',
  },
];

const DAYS = [
  { day: 1, date: '1/20', wd: '三', title: '海雲台', summary: '機場 → 海雲台寄行李 → 海雲台市場 → 新世界百貨 → 夜間遊艇 或 廣安里' },
  { day: 2, date: '1/21', wd: '四', title: '通行證日・東釜山', summary: 'Luge 啟用 Pass → Outlets 午餐 → 回飯店 → 14:00 天空膠囊 → 海邊小火車 → Spa Land → 夜間遊艇 → 搬到凡一' },
  { day: 3, date: '1/22', wd: '五', title: '松島・甘川・南浦・影島', summary: '松島纜車（Pass 到期前）→ 甘川 → BIFF 廣場 → 札嘎其 → 白淺灘 → Cafe Age → 光復時尚街＋國際市場 → 富平罐頭夜市 → 樂天百貨＋超市' },
  { day: 4, date: '1/23', wd: '六', title: '滑雪日', summary: '伊甸園山谷滑雪場 → 西面烤肉 → 西面地下街' },
  { day: 5, date: '1/24', wd: '日', title: '醫美・回程', summary: '醫美 → 下午二選一 → 回飯店拿行李 → 機場',
    plans: [{ key: 'A', label: '方案 A：南浦（推薦）', desc: '國際市場 → 光復時尚街 → 樂天超市' }, { key: 'B', label: '方案 B：西面＋住宿附近', desc: '田浦咖啡街 → 現代百貨＋釜山鎮市場' }] },
];

const CATS = {
  food:      { label: '美食', icon: '🍜', color: '#F6A091' },
  sight:     { label: '景點', icon: '📸', color: '#7FB8E6' },
  shop:      { label: '購物', icon: '🛍️', color: '#C3B1F0' },
  ski:       { label: '滑雪', icon: '⛷️', color: '#8FD3B6' },
  stay:      { label: '住宿', icon: '🏨', color: '#F7D48B' },
  transport: { label: '交通', icon: '✈️', color: '#F7D48B' },
};

// 每一筆：day, time, name, desc, cat, lat, lng, transport（到下一站的交通）
const TRIP_ITEMS = [
  // ===== Day 1 (1/20 三) — 海雲台＋東釜山 =====
  { day:1, time:'06:10', name:'抵達金海機場', desc:'桃園 02:40 起飛 → 金海 06:10 抵達\n🛂 入境＋領行李約 1 小時\n💰 機場先換少量韓元（約₩100,000–150,000）\n搭輕軌＋地鐵前往海雲台', cat:'transport', lat:35.1796, lng:128.9382, transport:'地鐵（轉乘一次）70分／公車 60分', pub:1800 },
  { day:1, time:'08:30', name:'海雲台飯店寄行李', desc:'先寄放行李，輕裝出發', cat:'stay', lat:35.1605, lng:129.1624, transport:'步行 10分鐘' },
  { day:1, time:'09:00', name:'海雲台市場', desc:'❗ 必吃：31公分刀削麵！超長麵條超有噱頭\n還有魚板、堅果黑糖餅（씨앗호떡）、現烤海鮮\n❗ 1月草莓正當季，又大又甜又便宜！', cat:'food', lat:35.1631, lng:129.1636, transport:'步行 10分鐘' },
  { day:1, time:'10:30', name:'海雲台海水浴場散步', desc:'冬日海邊散步，感受釜山海洋氛圍', cat:'sight', lat:35.1588, lng:129.1600, transport:'計程車 8分／公車 20分', taxi:8, pub:1550 },
  { day:1, time:'11:30', name:'新世界百貨 Centum City', desc:'❗ 必逛：金氏世界紀錄最大百貨公司\n美食街、免稅店、頂樓溜冰場\n伴手禮＋退稅一次搞定', cat:'shop', lat:35.1690, lng:129.1295, transport:'到遊艇：計程車 7分／公車 20分／步行 27分｜到廣安里：計程車 11分／公車 20分（含步行 12分）', taxi:[7, 11], pub:1550 },
  { day:1, time:'17:30', name:'🔄 Yacht Holic 夜間遊艇', desc:'二選一：夜間遊艇 或 廣安里海水浴場／廣安大橋\n💰 遊艇不能用 pass，自費約 ₩30,000/人\n海上看海雲台夜景＋廣安大橋燈光\nDay 2 遊艇訂不到或時間不行就改今晚搭', cat:'sight', lat:35.1562, lng:129.1452, transport:'計程車 15分鐘（搭遊艇就直接去吃晚餐）' },
  { day:1, time:'17:30', name:'🔄 廣安里海水浴場／廣安大橋', desc:'二選一：搭遊艇就跳過\n海邊咖啡廳放空，啤酒配廣安大橋燈光秀\n日落約 17:40，之後大橋燈光亮起', cat:'sight', lat:35.1532, lng:129.1187, transport:'步行 10分鐘' },
  { day:1, time:'19:00', name:'人蔘雞湯（晚餐）', desc:'❗ 必吃：冬天暖胃首選，一人一鍋', cat:'food', lat:35.1560, lng:129.1200, transport:'計程車 12分／公車 26分（轉乘一次）', taxi:12, pub:1550 },
  { day:1, time:'21:00', name:'海雲台飯店 Check-in', desc:'入住休息，明天是通行證日', cat:'stay', lat:35.1605, lng:129.1624, transport:'' },

  // ===== Day 2 (1/21 四) — 通行證日，晚上移動到西面 =====
  { day:2, time:'09:00', name:'退房，行李寄放海雲台飯店', desc:'🧳 早上先退房，行李寄放飯店，輕裝出發', cat:'stay', lat:35.1605, lng:129.1624, transport:'地鐵 35分（約 ₩1,600～1,800，可能要轉東海線，以現場為準）', pub:1800 },
  { day:2, time:'10:00', name:'Skyline Luge（🎫 啟用 Visit Busan Pass）', desc:'❗ 在這裡第一次掃碼啟用 pass，約 10:00 開始計時，Day 3 約 10:00 到期\n今天的通行證景點：Luge、海邊小火車、Spa Land（遊艇不能用 pass）\n明早松島纜車要在到期前掃碼\n🛷 可玩 2 趟，坐小車從山坡滑下來，海景超美\n📹 可免費借頭戴式攝影機，看完影片喜歡再買 ₩10,000', cat:'sight', lat:35.1920, lng:129.2130, transport:'步行' },
  { day:2, time:'11:30', name:'東釜山樂天 Outlets＋午餐（美食街）', desc:'吃飯＋逛街一次解決\n⚠️ 13:10 前要出發，先回海雲台飯店再走去尾浦', cat:'shop', lat:35.1912, lng:129.2117, transport:'計程車 16分／公車 40分', taxi:16, pub:1550 },
  { day:2, time:'13:30', name:'回海雲台飯店（放戰利品）', desc:'Outlets 買的東西先放飯店\n再走路去尾浦站搭天空膠囊', cat:'stay', lat:35.1605, lng:129.1624, transport:'步行 18分（到天空膠囊尾浦站）' },
  { day:2, time:'14:00', name:'天空膠囊（尾浦 → 青沙浦）✅ 已訂', desc:'✅ 已訂 14:00～14:30 尾浦出發時段，提早 10 分鐘到\n不用 pass，2-4人一車的透明膠囊，高架軌道沿海岸行駛\n💰 3人一台車 ₩45,000', cat:'sight', lat:35.1613, lng:129.1715, transport:'膠囊列車 約30分鐘' },
  { day:2, time:'14:45', name:'海邊小火車（青沙浦 → 松亭）', desc:'🎫 通行證景點：沿海岸線行駛的觀光列車\n⚡ 到松亭有時間可以在海邊走一下', cat:'sight', lat:35.1880, lng:129.2030, transport:'計程車 約20分鐘' },
  { day:2, time:'15:45', name:'Spa Land Centum City', desc:'🎫 通行證景點：韓國最大汗蒸幕\n多種主題池＋休息區，好好放鬆\n💰 原價 ₩22,000/人\n⚠️ 17:30 要離開去搭遊艇', cat:'sight', lat:35.1695, lng:129.1316, transport:'計程車 15分鐘' },
  { day:2, time:'18:00', name:'Yacht Holic 夜間遊艇（備案：釜山塔）', desc:'💰 不能用 pass，自費約 ₩30,000/人（約 18:00～19:00）\n⚠️ 確認在哪裡上船\n海上欣賞海雲台夜景\n🔄 備案：遊艇不行就改去釜山塔夜景（🎫 釜山 pass 可用）', cat:'sight', lat:35.1562, lng:129.1452, transport:'計程車／步行回海雲台飯店' },
  { day:2, time:'19:30', name:'海雲台飯店拿行李', desc:'拿寄放的行李，準備搬到凡一', cat:'stay', lat:35.1605, lng:129.1624, transport:'計程車 28分／地鐵 51分', taxi:28, pub:1800 },
  { day:2, time:'20:30', name:'移動到 Allzib Archive 4H Check-in', desc:'地鐵：海雲台站搭 2 號線到西面，轉 1 號線往新平方向 2 站到凡一站\n帶行李建議搭計程車', cat:'stay', lat:35.1415, lng:129.0605, transport:'計程車 15分鐘' },
  { day:2, time:'21:30', name:'荒嶺山烽火台', desc:'⚡ 有體力再去：俯瞰西面＋廣安大橋夜景\n搭計程車上山', cat:'sight', lat:35.1556, lng:129.0817, transport:'' },

  // ===== Day 3 (1/22 五) — 松島＋甘川＋南浦＋影島 =====
  { day:3, time:'08:30', name:'從凡一飯店出發', desc:'⚠️ 通行證約 10:00 到期，先去松島纜車', cat:'stay', lat:35.1415, lng:129.0605, transport:'計程車 22分／地鐵轉公車 45～55分', taxi:22, pub:1800 },
  { day:3, time:'09:15', name:'松島纜車', desc:'❗ 🎫 通行證景點：要在 pass 到期前掃碼！\n跨海纜車，腳下就是海\n⏳ 彈性：想多待可以延長約 15 分鐘（會縮短傍晚光復時尚街＋國際市場的時間）', cat:'sight', lat:35.0760, lng:129.0170, transport:'計程車 14分／公車 35～40分（轉乘一次）', taxi:14, pub:1550 },
  { day:3, time:'10:30', name:'甘川文化村', desc:'彩色階梯村落，小王子雕像必拍\n⏳ 彈性：想多待可以延長約 15 分鐘（會縮短傍晚光復時尚街＋國際市場的時間）', cat:'sight', lat:35.0973, lng:129.0105, transport:'計程車 10分／公車 25～30分', taxi:10, pub:1550 },
  { day:3, time:'12:30', name:'午餐：BIFF 廣場附近', desc:'在 BIFF 廣場附近找餐廳吃午餐', cat:'food', lat:35.0980, lng:129.0285, transport:'步行 3分鐘' },
  { day:3, time:'13:30', name:'BIFF 廣場', desc:'飯後吃糖餅當點心\n還有辣炒年糕、烤魷魚等小吃', cat:'food', lat:35.0976, lng:129.0280, transport:'步行' },
  { day:3, time:'13:45', name:'南浦洞換錢所', desc:'南浦洞匯率最好，大筆換錢在這', cat:'shop', lat:35.1000, lng:129.0295, transport:'步行' },
  { day:3, time:'14:00', name:'札嘎其市場（逛逛）', desc:'韓國最大海鮮市場，走過去看看就好\n⚠️ 聽說會宰觀光客，不在這裡吃', cat:'sight', lat:35.0966, lng:129.0306, transport:'計程車 8分／公車 20分', taxi:8, pub:1550 },
  { day:3, time:'14:30', name:'白淺灘文化村', desc:'影島海岸懸崖上的彩色村落\n沿步道慢慢走，看絕美海景\n⏳ 彈性：想多待可以延長約 15 分鐘（會縮短傍晚光復時尚街＋國際市場的時間）', cat:'sight', lat:35.0720, lng:129.0580, transport:'計程車 7分／公車 40～45分', taxi:7, pub:1550 },
  { day:3, time:'16:00', name:'Cafe Age 吊索咖啡廳', desc:'影島絕壁上的吊索咖啡廳\n搭吊索滑過海崖取咖啡，超刺激\n💰 吊索一次約 NT$400\n🌅 多待一點，日落前後最漂亮，約 17:30 出發\n⏳ 彈性：想多待可以延長約 15 分鐘（會縮短傍晚光復時尚街＋國際市場的時間）', cat:'sight', lat:35.0765, lng:129.0460, transport:'計程車 15分／公車 55～60分（到光復時尚街口）', taxi:15, pub:1550 },
  { day:3, time:'17:45', name:'光復時尚街＋國際市場（先看看）', desc:'Day 5 會再來，今天邊走邊看，先記下想買的\n逛到國際市場旁邊就是富平罐頭夜市\n⏳ 這段是緩衝：松島纜車、甘川、白淺灘、Cafe Age 如果都多待 15 分鐘，這裡只剩約 10 分鐘', cat:'shop', lat:35.0995, lng:129.0320, transport:'步行約 5分（夜市就在國際市場旁）' },
  { day:3, time:'19:00', name:'富平罐頭夜市（推薦國際炸雞、紅豆奶油艾草麻吉）', desc:'❗ 推薦：國際炸雞、紅豆奶油艾草麻吉\n攤販約 19:30 陸續開，早一點到可以邊逛邊等\n各種韓式小吃攤，邊走邊吃', cat:'food', lat:35.1041, lng:129.0271, transport:'計程車 5分／步行 18分', taxi:5 },
  { day:3, time:'20:15', name:'樂天百貨＋樂天超市（光復店）', desc:'買零食、伴手禮，慢慢逛，約 21:15 出發回飯店\n🛒 樂天超市營業到 23:00\n⚠️ 百貨可能比較早關，出發前確認', cat:'shop', lat:35.0975, lng:129.0365, transport:'計程車約 17分／地鐵約 25分（參考富平出發的時間）', taxi:17, pub:1600 },
  { day:3, time:'21:45', name:'回凡一飯店', desc:'明天滑雪，早點休息', cat:'stay', lat:35.1415, lng:129.0605, transport:'' },

  // ===== Day 4 (1/23 六) — 滑雪日 =====
  { day:4, time:'07:00', name:'從凡一飯店出發', desc:'帶好保暖衣物，準備滑雪去！', cat:'stay', lat:35.1415, lng:129.0605, transport:'地鐵/計程車到西面集合點 約10分鐘（看接駁集合地點）' },
  { day:4, time:'07:30', name:'出發前往滑雪場', desc:'KKday/Klook 一日套裝含接駁\n或三人包車前往（車程約90分鐘）', cat:'transport', lat:35.1578, lng:129.0598, transport:'包車/接駁 約90分鐘' },
  { day:4, time:'09:30', name:'伊甸園山谷滑雪場', desc:'❗ 必去：滑雪＋裝備租借＋纜車\n初學者可報教學班（約1hr）\n💰 KKday 一日套裝約 NT$3,900/人（含接送+雪票+雪衣+雪板）', cat:'ski', lat:35.4847, lng:128.9961, transport:'包車/接駁 約90分鐘回' },
  { day:4, time:'17:30', name:'西面烤肉一條街（晚餐）', desc:'滑完雪大口吃烤韓牛/豬五花補體力', cat:'food', lat:35.1578, lng:129.0598, transport:'步行 5分鐘' },
  { day:4, time:'19:00', name:'西面地下街', desc:'❗ 必逛：衣服、飾品、美妝、零食\n釜山最大地下購物街，價格親民好逛', cat:'shop', lat:35.1570, lng:129.0590, transport:'地鐵 1號線 2站 約10分鐘' },
  { day:4, time:'21:00', name:'回凡一飯店', desc:'滑雪一整天，好好休息', cat:'stay', lat:35.1415, lng:129.0605, transport:'' },

  // ===== Day 5 (1/24 日) — 醫美＋回程 =====
  { day:5, time:'09:00', name:'退房，行李寄放飯店', desc:'輕裝出發，最後一天', cat:'stay', lat:35.1415, lng:129.0605, transport:'地鐵/計程車 約10分鐘' },
  { day:5, time:'10:00', name:'醫美', desc:'❗ 一定要先預約！大約留 2～3 小時', cat:'shop', lat:35.1560, lng:129.0600, transport:'方案 A 到國際市場：計程車 17分／地鐵 25～30分｜方案 B 到西面／田浦：時間待查（醫美地點確定後再調）', taxi:[14, 17], pub:1600 },
  { day:5, plan:'A', time:'13:00', name:'國際市場', desc:'⚡ 可選：先逛國際市場，再走去光復時尚街\n各式韓國小物', cat:'shop', lat:35.1017, lng:129.0281, transport:'步行 6分' },
  { day:5, plan:'A', time:'13:25', name:'光復時尚街', desc:'衣服、美妝、伴手禮，一路逛到底', cat:'shop', lat:35.0995, lng:129.0320, transport:'步行 9分' },
  { day:5, plan:'A', time:'15:30', name:'樂天超市（光復店）補漏買', desc:'Day 3 已經買過，這裡補漏買的就好，時間可以很短\n⚠️ 1/24 是週日，確認超市有沒有公休\n⚠️ 17:15 前出發回飯店', cat:'shop', lat:35.0975, lng:129.0365, transport:'計程車 12分／地鐵 32分', taxi:12, pub:1600 },
  { day:5, plan:'B', time:'13:00', name:'西面／田浦咖啡街：午餐＋逛逛', desc:'醫美完在西面一帶吃午餐\n田浦咖啡街找間咖啡廳坐坐、逛小店', cat:'food', lat:35.1553, lng:129.0640, transport:'往住宿方向（交通時間待查）' },
  { day:5, plan:'B', time:'15:00', name:'現代百貨（釜山店）＋釜山鎮市場', desc:'都在住宿附近，逛完回飯店很近\n實際位置和步行時間出發前用地圖確認', cat:'shop', lat:35.1395, lng:129.0610, transport:'住宿附近' },
  { day:5, plan:'B', time:'17:30', name:'⚡ 附近超市補漏買（可略）', desc:'Day 3 已經買過，有漏買的再補，時間很短\n⚠️ 1/24 是週日，確認超市有沒有公休', cat:'shop', lat:35.1415, lng:129.0605, transport:'回飯店' },
  { day:5, time:'18:00', name:'回飯店拿行李，出發去機場', desc:'⚠️ 最晚起飛前 3 小時出發（18:50 前）\n凡一到機場約 50～60 分鐘（1號線到西面→2號線到沙上→輕軌）', cat:'stay', lat:35.1415, lng:129.0605, transport:'地鐵+輕軌 約50～60分鐘' },
  { day:5, time:'19:00', name:'金海機場', desc:'21:50 起飛 → 桃園 23:40 抵達', cat:'transport', lat:35.1796, lng:128.9382, transport:'' },];

// ===== 共編清單的初始內容（第一次連上雲端時寫入一次）=====
const PACKING_CATS = ['📄 證件文件', '💰 金錢通訊', '🧥 衣物', '🧴 盥洗保養', '🔌 電子用品', '🎿 滑雪', '📱 APP', '📌 出發前預約', '📦 其他'];

const SEED_PACKING = [
  { cat: '📄 證件文件', text: '護照（效期 6 個月以上）' },
  { cat: '📄 證件文件', text: '機票電子憑證' },
  { cat: '📄 證件文件', text: '旅遊保險' },
  { cat: '📄 證件文件', text: 'K-ETA', note: '出發前確認台灣護照是否仍可免申請' },
  { cat: '💰 金錢通訊', text: '韓元現金', note: '台灣先換少量，南浦洞換錢所匯率較好' },
  { cat: '💰 金錢通訊', text: '信用卡（海外回饋高的）' },
  { cat: '💰 金錢通訊', text: '韓國 SIM 卡／eSIM／WiFi 機' },
  { cat: '💰 金錢通訊', text: 'T-money 交通卡', note: '機場便利商店可買' },
  { cat: '🧥 衣物', text: '厚外套／羽絨衣', note: '1 月釜山很冷，滑雪場更冷' },
  { cat: '🧥 衣物', text: '發熱衣' },
  { cat: '🧥 衣物', text: '圍巾、手套、毛帽' },
  { cat: '🧥 衣物', text: '防滑保暖鞋' },
  { cat: '🧥 衣物', text: '換洗衣物' },
  { cat: '🧴 盥洗保養', text: '盥洗用品＆保養品' },
  { cat: '🧴 盥洗保養', text: '個人藥品' },
  { cat: '🔌 電子用品', text: '充電器＆行動電源' },
  { cat: '🔌 電子用品', text: '韓國轉接頭（圓形雙孔）' },
  { cat: '🎿 滑雪', text: '防曬＆太陽眼鏡' },
  { cat: '🎿 滑雪', text: '防水手套', note: '滑雪套裝不一定有含' },
  { cat: '📱 APP', text: 'Naver Map' },
  { cat: '📱 APP', text: 'Papago 翻譯' },
  { cat: '📱 APP', text: 'Kakao T（叫計程車）' },
  { cat: '📌 出發前預約', text: '兩間飯店確認訂房', shared: true },
  { cat: '📌 出發前預約', text: 'Visit Busan Pass 24hr', shared: true, note: 'Day 2 約 10:00 在 Luge 啟用，Day 3 松島纜車要在到期前掃碼' },
  { cat: '📌 出發前預約', text: 'Blue Line Park 天空膠囊', shared: true, done: true, note: '已訂 1/21 14:00～14:30 尾浦出發' },
  { cat: '📌 出發前預約', text: 'Skyline Luge', shared: true, note: '確認要不要先預約時段' },
  { cat: '📌 出發前預約', text: 'Yacht Holic 夜間遊艇', shared: true, note: '不能用 pass；確認上船地點' },
  { cat: '📌 出發前預約', text: '伊甸園山谷滑雪一日套裝（KKday／Klook）', shared: true, note: '確認接駁集合地點' },
  { cat: '📌 出發前預約', text: '醫美診所（Day 5）', shared: true, note: '大約留 2～3 小時' },
];

const SEED_SPOTS = [
  { type: 'food', name: '31 公分刀削麵', area: '海雲台市場', day: 1 },
  { type: 'food', name: '堅果黑糖餅（씨앗호떡）', area: '海雲台市場／BIFF 廣場', day: 1 },
  { type: 'food', name: '當季草莓', area: '海雲台市場', day: 1, note: '1 月正當季' },
  { type: 'food', name: '人蔘雞湯', area: '廣安里附近', day: 1, note: '一人一鍋' },
  { type: 'food', name: '糖餅、辣炒年糕、烤魷魚', area: 'BIFF 廣場', day: 3 },
  { type: 'food', name: '國際炸雞', area: '富平罐頭夜市', day: 3 },
  { type: 'food', name: '紅豆奶油艾草麻吉', area: '富平罐頭夜市', day: 3 },
  { type: 'food', name: '烤韓牛／豬五花', area: '西面烤肉一條街', day: 4 },
  { type: 'photo', name: '海雲台海水浴場', area: '海雲台', day: 1 },
  { type: 'photo', name: '廣安大橋夜景', area: '廣安里／遊艇上', day: 1 },
  { type: 'photo', name: 'Skyline Luge', area: '東釜山', day: 2, note: '可借頭戴式攝影機' },
  { type: 'photo', name: '天空膠囊', area: '尾浦 → 青沙浦', day: 2 },
  { type: 'photo', name: '松島跨海纜車', area: '松島', day: 3 },
  { type: 'photo', name: '甘川文化村小王子雕像', area: '甘川', day: 3 },
  { type: 'photo', name: '白淺灘文化村海景步道', area: '影島', day: 3 },
  { type: 'photo', name: 'Cafe Age 吊索咖啡廳', area: '影島', day: 3 },
  { type: 'photo', name: '伊甸園山谷滑雪場', area: '梁山', day: 4 },
  { type: 'photo', name: '荒嶺山烽火台夜景', area: '西面', day: 2, note: '有體力再去' },
];

const EXPENSE_CATS = ['餐飲', '交通', '住宿', '門票', '購物', '伴手禮', '醫美', '其他'];
