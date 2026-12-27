/* 星天联盟数据（唯一来源）。
   联盟：STELLAR SKY ALLIANCE / 星天联盟，口号 “We belong to the Starry!”。虚拟航空联盟，非现实联盟。
   成员共 22 家。璐鸣航空集团作为一个整体是一个成员（group:true），旗下四家航司不单独列为联盟成员。
   其余 21 家成员目前只有名称：以下字段先留空，等成员提供后填写，页面会自动显示（不要编造）：
     iata / icao：航司代码；hubs：基地 IATA 数组（需在 airports.js 中有坐标）；region：[中文,English]；
     intro：[中文,English]；logo：图片路径；site：官网链接；en：英文名；since：加入时间。
   py 为汉语拼音，仅在英文界面作为名称的音译显示。 */
window.TH = window.TH || {}; TH.data = TH.data || {};
TH.data.alliance = {
  zh: '星天联盟', en: 'STELLAR SKY ALLIANCE', slogan: 'We belong to the Starry!',
  logo: 'assets/logos/stellar-sky-alliance.jpg',
  blue: '#1045b8',
  members: [
    { id: 'zgbf',  zh: '中国北方航空', py: 'Zhongguo Beifang Hangkong' },
    { id: 'lxhk',  zh: '旅行航空',     py: 'Lüxing Hangkong' },
    { id: 'yxhk',  zh: '颜夕航空',     py: 'Yanxi Hangkong' },
    { id: 'kfgj',  zh: '咖啡国际航空', py: 'Kafei Guoji Hangkong' },
    { id: 'lyhk',  zh: '凌云航空',     py: 'Lingyun Hangkong' },
    { id: 'tlhk',  zh: '天蓝航空',     py: 'Tianlan Hangkong' },
    { id: 'xyhk',  zh: '星翼航空',     py: 'Xingyi Hangkong' },
    { id: 'wxhk',  zh: '无限航空',     py: 'Wuxian Hangkong' },
    { id: 'hxhk',  zh: '和谐航空',     py: 'Hexie Hangkong' },
    { id: 'thalver', zh: '璐鸣航空集团', en: 'Thalver Airlines Group', py: 'Luming Hangkong Jituan', group: true,
      logo: 'assets/logos/thalver-main.png', region: ['全球 · 亚洲、欧洲、美洲、非洲、大洋洲', 'Global · Asia, Europe, the Americas, Africa and Oceania'] },
    { id: 'ahe',   zh: '安赫尔航空',   py: 'Anheer Hangkong' },
    { id: 'zggj',  zh: '中国国家航空', py: 'Zhongguo Guojia Hangkong' },
    { id: 'hkhk',  zh: '海口航空',     py: 'Haikou Hangkong' },
    { id: 'lxhk2', zh: '凌霄航空',     py: 'Lingxiao Hangkong' },
    { id: 'fjhk',  zh: '梵净航空',     py: 'Fanjing Hangkong' },
    { id: 'lfhk',  zh: '翎风航空',     py: 'Lingfeng Hangkong' },
    { id: 'fmhk',  zh: '蜂蜜航空',     py: 'Fengmi Hangkong' },
    { id: 'jxhk',  zh: '见贤航空',     py: 'Jianxian Hangkong' },
    { id: 'lyhk2', zh: '流云航空',     py: 'Liuyun Hangkong' },
    { id: 'jnhk',  zh: '济南航空',     py: 'Jinan Hangkong' },
    { id: 'luochen', zh: '洛辰航空',   py: 'Luochen Hangkong' },
    { id: 'hxhk2', zh: '海峡航空',     py: 'Haixia Hangkong' }
  ]
};
TH.data.allianceBy = TH.by(TH.data.alliance.members, 'id');
