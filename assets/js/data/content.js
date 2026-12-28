/* 站点内容数据（唯一来源）：区域、会员体系、客舱配置、目的地、涂装、品牌历程。
   所有“虚拟设定”都在这里集中修改，页面会自动更新。
   带 draft:true 的条目是我根据现有资料起草的内容，请你确认或改写，不要当作最终定稿。 */
window.TH = window.TH || {}; TH.data = TH.data || {};

TH.data.mail = 'Contact@thalver.xyz';
TH.data.version = 'V13.5K';
TH.data.updated = '2026-12-28';

/* ---------- 区域 ---------- */
TH.data.regions = [
  { id: 'asia',   zh: '亚洲与中东', en: 'Asia and Middle East' },
  { id: 'europe', zh: '欧洲',       en: 'Europe' },
  { id: 'north',  zh: '北美与中美', en: 'North and Central America' },
  { id: 'south',  zh: '南美',       en: 'South America' },
  { id: 'africa', zh: '非洲',       en: 'Africa' },
  { id: 'oceania', zh: '大洋洲',    en: 'Oceania' }
];

/* ---------- 会员体系（虚拟）---------- */
TH.data.club = {
  xp: 8200,
  tiers: {
    silver:   { next: 5000,  label: ['银卡会员', 'Silver member'], title: ['银卡 · 入门', 'Silver · Entry'], mult: 1,    from: 0,
                desc: ['开启璐鸣航空数字品牌体验。', 'Begin your Thalver digital brand experience.'],
                benefits: [['会员专属编号', 'Dedicated membership number'], ['生日积分礼遇（模拟）', 'Birthday points privilege (simulated)'], ['会员活动参与资格', 'Access to member events']] },
    sapphire: { next: 20000, label: ['蓝宝石会员', 'Sapphire member'], title: ['蓝宝石 · 核心', 'Sapphire · Core'], mult: 1.25, from: 5000,
                desc: ['为核心会员提供更完整的品牌体验。', 'A more complete brand experience for core members.'],
                benefits: [['专属数字会员卡面', 'Exclusive digital membership card'], ['积分加成 1.25×（模拟）', '1.25× points multiplier (simulated)'], ['品牌优先体验资格', 'Priority brand experiences'], ['会员限定数字徽章', 'Exclusive digital badge']] },
    obsidian: { next: 20000, label: ['曜石会员', 'Obsidian member'], title: ['曜石 · 臻享', 'Obsidian · Prestige'], mult: 1.5,  from: 20000,
                desc: ['面向资深会员的高阶数字身份。', 'An elevated digital identity for distinguished members.'],
                benefits: [['曜石黑专属卡面', 'Exclusive Obsidian card design'], ['积分加成 1.5×（模拟）', '1.5× points multiplier (simulated)'], ['专属会员活动', 'Exclusive member events'], ['定制品牌数字礼遇', 'Curated digital brand privileges']] }
  },
  order: ['silver', 'sapphire', 'obsidian'],
  items: [
    { id: 'badge',  cost: 800,  name: ['数字纪念徽章', 'Digital commemorative badge'] },
    { id: 'theme',  cost: 1500, name: ['限定卡面主题', 'Limited card theme'] },
    { id: 'set',    cost: 3000, name: ['品牌数字收藏套装', 'Brand digital collection set'] }
  ],
  xpPerKm: [['first', 2.0], ['business', 1.5], ['premium', 1.2], ['economy', 1.0]],
  retain: [['sapphire', 4000], ['obsidian', 16000]]
};

/* ---------- 客舱：舱位基础设定 ---------- */
TH.data.cabinClass = {
  first:    { name: ['头等舱', 'First'], sw: 1.17, aisle: 0.6,  z0: 3.1, pitch: 2.35, seat: '#53456e', accent: '#e6c28c', suite: 1,
              desc: ['独立套间、全平躺睡床与专属迎宾服务。', 'Private suites with fully flat beds and a dedicated welcome.'],
              feat: [['套间式座椅，带门', 'Suite with door'], ['全平躺床', 'Fully flat bed'], ['按需用餐', 'Dine on demand']] },
  business: { name: ['商务舱', 'Business'], sw: 1.07, aisle: 0.7,  z0: 2.9, pitch: 1.7,  seat: '#344579', accent: '#a99aff', suite: 1,
              desc: ['每座直通过道，全平躺座椅与按需用餐。', 'Direct aisle access, lie-flat seats and dine-on-demand.'],
              feat: [['每座直达过道', 'Direct aisle access'], ['全平躺座椅', 'Lie-flat seat'], ['个人屏幕与充电', 'Personal screen and power']] },
  premium:  { name: ['超级经济舱', 'Premium Economy'], sw: 0.55, aisle: 0.65, z0: 2.7, pitch: 1.15, seat: '#2c5a76', accent: '#9be8f4', suite: 0,
              desc: ['更宽座椅、腿托与优先餐食。', 'Wider seats, leg rests and priority meals.'],
              feat: [['加宽座椅与腿托', 'Wider seat with leg rest'], ['更大的座椅间距', 'More legroom'], ['优先餐食', 'Priority meals']] },
  economy:  { name: ['经济舱', 'Economy'], sw: 0.47, aisle: 0.55, z0: 2.55, pitch: 0.95, seat: '#3a5096', accent: '#7f9dff', suite: 0,
              desc: ['可调头枕、个人屏幕与机上充电。', 'Adjustable headrests, personal screens and in-seat power.'],
              feat: [['可调头枕', 'Adjustable headrest'], ['个人屏幕', 'Seatback screen'], ['座椅电源', 'In-seat power']] }
};
TH.data.cabinOrder = ['first', 'business', 'premium', 'economy'];

/* 各机型的虚拟客舱配置（草案 draft）：
   hw 客舱半宽(米，影响透视图)、h 客舱高度；cls 为该机型提供的舱位及排列。
   排列写作 [外侧, 中间, 外侧] 的并排座位数。并非任何真实航空公司的配置，请按你的设想修改。 */
TH.data.cabinCfg = {
  'Airbus A380-800':     { hw: 3.2,  h: 2.5,  cls: { first: [[1, 2, 1], 2], business: [[1, 2, 1], 5], premium: [[2, 4, 2], 4], economy: [[3, 4, 3], 6] }, note: ['双层客舱：头等与商务位于上层，经济舱位于主甲板（虚拟设定）。', 'Double-deck cabin: First and Business upstairs, Economy on the main deck (fictional layout).'] },
  'Boeing 747-8i':       { hw: 3.05, h: 2.5,  cls: { first: [[1, 2, 1], 2], business: [[1, 2, 1], 5], premium: [[2, 4, 2], 4], economy: [[3, 4, 3], 6] }, note: ['上层客舱为商务舱，主甲板设头等、超级经济与经济舱（虚拟设定）。', 'Upper deck Business; First, Premium Economy and Economy on the main deck (fictional layout).'] },
  'Concorde':            { hw: 1.32, h: 1.95, cls: { first: [[2, 2], 8] }, note: ['全机单一舱位，2-2 排列，窄小的圆形舷窗（虚拟设定）。', 'Single class, 2-2 seating and small round windows (fictional layout).'] },
  'Boeing 777-9':        { hw: 2.95, h: 2.45, cls: { first: [[1, 2, 1], 2], business: [[1, 2, 1], 5], premium: [[2, 4, 2], 4], economy: [[3, 4, 3], 6] } },
  'Airbus A350-900':     { hw: 2.8,  h: 2.4,  cls: { business: [[1, 2, 1], 5], premium: [[2, 4, 2], 4], economy: [[3, 3, 3], 6] } },
  'Airbus A350-1000':    { hw: 2.8,  h: 2.4,  cls: { first: [[1, 2, 1], 2], business: [[1, 2, 1], 5], premium: [[2, 4, 2], 4], economy: [[3, 3, 3], 6] } },
  'Airbus A350-1000ULR': { hw: 2.8,  h: 2.4,  cls: { business: [[1, 2, 1], 5], premium: [[2, 4, 2], 4] }, note: ['超远程机型，只设商务与超级经济两个舱位（虚拟设定）。', 'Ultra-long-range type with only Business and Premium Economy (fictional layout).'] },
  'Boeing 787-10':       { hw: 2.75, h: 2.35, cls: { business: [[1, 2, 1], 5], premium: [[2, 3, 2], 4], economy: [[3, 3, 3], 6] } },
  'Boeing 787-9':        { hw: 2.75, h: 2.35, cls: { business: [[1, 2, 1], 5], premium: [[2, 3, 2], 4], economy: [[3, 3, 3], 6] } },
  'Airbus A330-900':     { hw: 2.65, h: 2.35, cls: { business: [[1, 2, 1], 4], premium: [[2, 3, 2], 3], economy: [[2, 4, 2], 6] } },
  'Airbus A321XLR':      { hw: 1.9,  h: 2.15, cls: { business: [[2, 2], 3], premium: [[3, 3], 3], economy: [[3, 3], 8] } },
  'Airbus A320neo':      { hw: 1.9,  h: 2.15, cls: { business: [[2, 2], 3], economy: [[3, 3], 8] } },
  'Airbus A319neo':      { hw: 1.9,  h: 2.15, cls: { business: [[2, 2], 2], economy: [[3, 3], 8] } },
  'Airbus A220':         { hw: 1.65, h: 2.1,  cls: { business: [[2, 2], 3], economy: [[2, 3], 8] } },
  'Boeing 737 MAX 10':   { hw: 1.8,  h: 2.15, cls: { business: [[2, 2], 3], economy: [[3, 3], 8] } },
  'COMAC C919':          { hw: 1.98, h: 2.15, cls: { business: [[2, 2], 3], economy: [[3, 3], 8] } },
  'Embraer E195-E2':     { hw: 1.4,  h: 2.0,  cls: { business: [[1, 2], 2], economy: [[2, 2], 8] } },
  'Embraer E190-E2':     { hw: 1.4,  h: 2.0,  cls: { business: [[1, 2], 2], economy: [[2, 2], 8] } }
};
/* 座位字母（航空惯例：A 起，不用 I）。列出常见排列，其余按顺序自动生成。 */
TH.data.seatLetters = {
  '1-2-1': ['A', 'DG', 'K'], '2-2': ['AC', 'DF'], '3-3': ['ABC', 'DEF'], '2-3': ['AC', 'DEF'], '1-2': ['A', 'CD'],
  '2-2-2': ['AC', 'DG', 'HK'], '2-3-2': ['AC', 'DEG', 'HK'], '2-4-2': ['AC', 'DEFG', 'HK'],
  '3-3-3': ['ABC', 'DEF', 'HJK'], '3-4-3': ['ABC', 'DEFG', 'HJK']
};

/* ---------- 目的地（24 座，均为基地城市）----------
   hl 为一句话的城市特色（一般性常识，不涉及运营承诺）；tags 用于筛选；
   photo 槽位为 dest-<IATA>，没有照片时显示设计好的占位。 */
TH.data.destinations = [
  { i: 'HKG', tags: ['city', 'hub'], hl: ['维多利亚港与山顶之间的垂直都市，也是璐鸣集团的虚拟总部。', 'A vertical city between Victoria Harbour and the Peak, and the virtual headquarters of the Thalver group.'] },
  { i: 'XMN', tags: ['coast', 'culture'], hl: ['海岛与老街相接的海滨城市，鼓浪屿与环岛路适合慢行。', 'A seaside city of islands and old streets; Gulangyu and the coastal road reward a slow day.'] },
  { i: 'PVG', tags: ['city', 'business'], hl: ['外滩与陆家嘴隔江相望，中国最大的商业都会之一。', 'The Bund faces Lujiazui across the river in one of China’s largest commercial cities.'] },
  { i: 'TFU', tags: ['culture', 'food'], hl: ['以美食、茶馆与大熊猫闻名，是前往川西高原的起点。', 'Known for food, teahouses and giant pandas, and the starting point for the western Sichuan plateau.'] },
  { i: 'SIN', tags: ['city', 'hub'], hl: ['花园城市与转机枢纽，滨海湾与小贩中心并存。', 'A garden city and transit hub where Marina Bay sits beside hawker centres.'] },
  { i: 'HND', tags: ['city', 'culture'], hl: ['离东京市中心最近的机场，从传统街区到新街区都在半小时内。', 'The airport closest to central Tokyo, with old quarters and new districts within half an hour.'] },
  { i: 'ICN', tags: ['city', 'culture'], hl: ['宫殿、胡同与未来感的街区共处，首尔是东北亚的文化节点。', 'Palaces, alleys and futuristic districts coexist in Seoul, a cultural node of Northeast Asia.'] },
  { i: 'BKK', tags: ['culture', 'food'], hl: ['寺庙、水上市场与夜市，东南亚最繁忙的城市之一。', 'Temples, floating markets and night bazaars in one of Southeast Asia’s busiest cities.'] },
  { i: 'DXB', tags: ['city', 'hub'], hl: ['沙漠中生长出的摩天城市，亚欧非三洲之间的转机桥梁。', 'A skyscraper city grown out of the desert, bridging Asia, Europe and Africa.'] },
  { i: 'DOH', tags: ['city', 'hub'], hl: ['海湾上的现代都城，伊斯兰艺术博物馆与滨海步道是城市名片。', 'A modern Gulf capital with the Museum of Islamic Art and a long waterfront promenade.'] },
  { i: 'LHR', tags: ['city', 'culture'], hl: ['泰晤士河畔的历史都城，欧洲最重要的国际航空门户之一。', 'A historic capital on the Thames and one of Europe’s principal international air gateways.'] },
  { i: 'CDG', tags: ['city', 'culture'], hl: ['塞纳河、博物馆与咖啡馆，欧洲大陆最具辨识度的城市之一。', 'The Seine, museums and cafés in one of continental Europe’s most recognisable cities.'] },
  { i: 'ZRH', tags: ['nature', 'business'], hl: ['湖泊与阿尔卑斯山脉近在咫尺，通往瑞士各地的铁路枢纽。', 'Lakes and the Alps close by, and the rail gateway to the rest of Switzerland.'] },
  { i: 'IST', tags: ['culture', 'hub'], hl: ['横跨欧亚两洲的城市，博斯普鲁斯海峡贯穿其中。', 'A city on two continents, split by the Bosphorus.'] },
  { i: 'BCN', tags: ['coast', 'culture'], hl: ['高迪的建筑与地中海海岸，城市与海滩只隔几站地铁。', 'Gaudí’s architecture and the Mediterranean coast, with beaches a few metro stops away.'] },
  { i: 'JFK', tags: ['city', 'business'], hl: ['曼哈顿天际线与五个行政区，北美最重要的国际门户。', 'The Manhattan skyline and five boroughs; North America’s principal international gateway.'] },
  { i: 'LAX', tags: ['coast', 'culture'], hl: ['海岸线、影视产业与多元社区，太平洋沿岸的美国门户。', 'Coastline, film industry and diverse neighbourhoods; the United States’ Pacific gateway.'] },
  { i: 'YVR', tags: ['nature', 'coast'], hl: ['山与海同框的城市，前往落基山脉与温哥华岛的起点。', 'A city framed by mountains and sea, and the start of trips to the Rockies and Vancouver Island.'] },
  { i: 'GIG', tags: ['coast', 'culture'], hl: ['面包山、基督像与科帕卡巴纳海滩构成的海湾城市。', 'A bay city of Sugarloaf, Christ the Redeemer and Copacabana beach.'] },
  { i: 'EZE', tags: ['city', 'culture'], hl: ['探戈、牛排与欧式街区，被称为“南美的巴黎”。', 'Tango, steak and European-style boulevards; often called the “Paris of South America”.'] },
  { i: 'SYD', tags: ['coast', 'city'], hl: ['歌剧院与海港大桥相望，海滩距市中心不远。', 'The Opera House faces the Harbour Bridge, with beaches not far from the centre.'] },
  { i: 'AKL', tags: ['nature', 'coast'], hl: ['火山丘与双港湾之上的“帆之城”，海岛航线的起点。', 'The “City of Sails” on volcanic hills between two harbours, and the start of island trips.'] },
  { i: 'ZQN', tags: ['nature'], hl: ['瓦卡蒂普湖与南阿尔卑斯山脉环绕的户外度假小镇。', 'An outdoor resort town ringed by Lake Wakatipu and the Southern Alps.'] },
  { i: 'CPT', tags: ['nature', 'coast'], hl: ['桌山下的海滨城市，好望角半岛与葡萄酒产区就在附近。', 'A seaside city under Table Mountain, near the Cape Peninsula and wine country.'] }
];
TH.data.destTags = [
  ['all', '全部', 'All'], ['city', '都市', 'City'], ['culture', '人文', 'Culture'], ['coast', '海岸', 'Coast'],
  ['nature', '自然', 'Nature'], ['food', '美食', 'Food'], ['hub', '转机枢纽', 'Hub'], ['business', '商务', 'Business']
];

/* ---------- 涂装 ----------
   std：四家航司的标准涂装（示意图由官方 Logo 与品牌色合成，非最终涂装设计稿）。
   special：特别涂装。厦门号、香港号的设计资料尚未提供，因此只建档、不绘制，等你提供后再补。 */
TH.data.liveries = {
  special: [
    { id: 'xiamen',   zh: '厦门号', en: 'Xiamen livery', airline: 'M', status: 'pending',
      note: ['特别涂装，设计资料待补充（设计稿、机型、机号、发布时间）。', 'Special livery. Design details are to be added (artwork, aircraft type, registration, release date).'] },
    { id: 'hongkong', zh: '香港号', en: 'Hong Kong livery', airline: 'M', status: 'pending',
      note: ['特别涂装，设计资料待补充（设计稿、机型、机号、发布时间）。', 'Special livery. Design details are to be added (artwork, aircraft type, registration, release date).'] },
    { id: 'future',   zh: '未来特别涂装', en: 'Future special liveries', airline: null, status: 'reserved',
      note: ['预留位置，用于今后发布的纪念或主题涂装。', 'Reserved space for commemorative and themed liveries announced later.'] }
  ]
};

/* ---------- 品牌与集团叙事 ---------- */
TH.data.values = [
  { t: ['从容', 'Composure'], d: ['服务有分寸，不打扰。', 'Attentive, never intrusive.'] },
  { t: ['清晰', 'Clarity'],   d: ['信息直接易懂。', 'Information that is direct and easy to follow.'] },
  { t: ['匠心', 'Craft'],     d: ['从涂装到界面保持一致。', 'Consistency from livery to interface.'] }
];
TH.data.timeline = [
  { t: ['确立品牌口号与视觉语言', 'Slogan and visual language established'] },
  { t: ['以香港为总部规划基地网络', 'Network planned around the Hong Kong headquarters'] },
  { t: ['组建美洲、太平洋、大洋洲区域品牌', 'Americas, Pacific and Oceania divisions formed'] },
  { t: ['上线品牌体验网站', 'Brand experience website launched'] },
  { t: ['加入虚拟航空联盟“星天联盟”', 'Joined the fictional Stellar Sky Alliance'], draft: true }
];
TH.data.news = [
  { t: ['客舱概念发布', 'Cabin concept unveiled'], d: ['冰川白与午夜蓝成为客舱主色。', 'Glacier white and midnight blue lead the cabin palette.'] },
  { t: ['会员体系更新', 'Club update'], d: ['公布三档会员的积分与保级规则。', 'Earning and retention rules set out for three tiers.'] },
  { t: ['机队档案上线', 'Fleet pages online'], d: ['每个民用机型现有独立详情页。', 'Every civil type now has its own page.'] }
];
TH.data.careers = [
  { t: ['飞行与客舱', 'Flight and cabin'], d: ['飞行员、乘务员。目前不接受真实申请。', 'Pilots and cabin crew. No real applications are accepted.'] },
  { t: ['地面与运行', 'Ground and operations'], d: ['签派、机务、地面服务。目前不接受真实申请。', 'Dispatch, maintenance and ground service. No real applications are accepted.'] },
  { t: ['品牌与数字', 'Brand and digital'], d: ['设计、产品、开发。目前不接受真实申请。', 'Design, product and engineering. No real applications are accepted.'] }
];
TH.data.sustain = [
  { t: ['机队更新', 'Fleet renewal'], d: ['以新一代高燃效机型为主力发展方向。', 'Prioritise newer, more fuel-efficient types.'] },
  { t: ['可持续航空燃料', 'Sustainable aviation fuel'], d: ['设定目标：逐步提高掺混比例。', 'Fictional goal: raise the blend over time.'] },
  { t: ['机上减塑', 'Less plastic'], d: ['减少一次性塑料用品。', 'Reduce single-use plastics on board.'] }
];

/* 浏览器本地存储的项目（隐私页自动列出） */
TH.data.storageKeys = [
  ['thalver-language', ['界面语言（中文 / English）', 'Interface language (中文 / English)']],
  ['thalver-member', ['会员演示数据（等级、积分、昵称、兑换记录）', 'Membership demo data (tier, points, nickname, redemptions)']],
  ['thalver-lite', ['是否开启精简模式', 'Whether lite mode is switched on']]
];
