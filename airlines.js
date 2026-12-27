/* 集团与四家航空公司（唯一来源）。
   id：M 主航司、P 太平洋、A 美洲、O 大洋洲（与基地、机队数据中的字段一致）。
   iata/icao：虚构代码，未经 IATA/ICAO 分配，其中部分与现实代码重合，仅用于本项目。
   c1/c2：品牌色，取自你提供的原始 Logo（上/下两端的渐变色）。logo 为原始文件，请勿重绘。 */
window.TH = window.TH || {}; TH.data = TH.data || {};
TH.data.group = {
  zh: '璐鸣航空集团', en: 'Thalver Airlines Group',
  slogan: ['响彻云端，温润如玉。', 'Resonant above the clouds, gentle as jade.'],
  hq: ['香港（虚拟总部）', 'Hong Kong (virtual headquarters)'], hubIata: 'HKG',
  brandHsv: 'H192 S75 V100', brandHex: '#40d9ff',
  logo: 'assets/logos/thalver-main.png',
  alliance: 'ssa'
};
TH.data.airlines = [
  { id: 'M', role: 'parent', iata: 'TL', icao: 'THL', zh: '璐鸣航空', en: 'THALVER AIRLINES', title: 'Thalver Airlines',
    short: ['主航司', 'Parent airline'], logo: 'assets/logos/thalver-main.png', c1: '#3c5ee0', c2: '#592ec7', ink: '#ffffff',
    tag: ['集团主航司，负责全球旗舰航线与洲际连接', 'Group parent airline, responsible for global flagship routes and intercontinental connections'],
    intro: ['以香港为虚拟总部，连接亚洲、中东、欧洲与非洲，并承担跨太平洋、跨大西洋的旗舰航线，是集团品牌与服务标准的基准。',
            'Headquartered virtually in Hong Kong, it links Asia, the Middle East, Europe and Africa, flies the flagship trans-oceanic routes and sets the brand and service standard for the group.'],
    palette: [['午夜蓝', 'Midnight blue', '#3c5ee0'], ['蓝紫', 'Violet', '#592ec7'], ['冰蓝', 'Ice blue', '#9be8f4']] },
  { id: 'P', role: 'regional', iata: 'TZ', icao: 'THP', zh: '璐鸣太平洋', en: 'THALVER PACIFIC', title: 'Thalver Pacific',
    short: ['太平洋', 'Pacific'], logo: 'assets/logos/thalver-pacific.png', c1: '#fac3ad', c2: '#fcdec7', ink: '#3a2418',
    tag: ['太平洋区域航线', 'Pacific regional network'],
    intro: ['以日本、韩国与东南亚的基地为核心，经营太平洋西岸的区域航线，并与主航司在香港衔接。',
            'Built around bases in Japan, Korea and Southeast Asia, it operates western-Pacific regional routes and connects with the parent airline at Hong Kong.'],
    palette: [['珊瑚', 'Coral', '#fac3ad'], ['杏色', 'Apricot', '#fcdec7'], ['暖白', 'Warm white', '#fff6ee']] },
  { id: 'A', role: 'regional', iata: 'TI', icao: 'THB', zh: '璐鸣美洲', en: 'THALVER AMERICAS', title: 'Thalver Americas',
    short: ['美洲', 'Americas'], logo: 'assets/logos/thalver-americas.png', c1: '#4fc8de', c2: '#2135bc', ink: '#ffffff',
    tag: ['美洲区域航线', 'Americas regional network'],
    intro: ['以北美、中美与南美的基地为核心，经营美洲区域航线，并与主航司在跨太平洋航线上衔接。',
            'Built around bases across North, Central and South America, it operates Americas regional routes and connects with the parent airline on trans-Pacific services.'],
    palette: [['青蓝', 'Cyan', '#4fc8de'], ['靛蓝', 'Indigo', '#2135bc'], ['浅冰', 'Pale ice', '#d9f3fa']] },
  { id: 'O', role: 'regional', iata: 'TO', icao: 'THO', zh: '璐鸣大洋洲', en: 'THALVER OCEANIA', title: 'Thalver Oceania',
    short: ['大洋洲', 'Oceania'], logo: 'assets/logos/thalver-oceania.png', c1: '#656b6f', c2: '#7b8186', ink: '#ffffff',
    tag: ['大洋洲区域航线', 'Oceania regional network'],
    intro: ['以澳大利亚与新西兰的基地为核心，经营大洋洲区域航线，并与主航司在亚洲枢纽衔接。',
            'Built around bases in Australia and New Zealand, it operates Oceania regional routes and connects with the parent airline at Asian hubs.'],
    palette: [['石墨灰', 'Graphite', '#656b6f'], ['银灰', 'Silver', '#7b8186'], ['云白', 'Cloud white', '#eef1f4']] }
];
TH.data.airlineBy = TH.by(TH.data.airlines, 'id');
