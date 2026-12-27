/* 照片槽。把照片放进 assets/photos/ 并用下面的文件名即可，页面自动显示；没有照片时页面会显示设计好的占位底图。
   建议：横图 2400×1350（首屏）或 1600×1000（其他），JPG 质量 80；若同时放同名 .webp，支持的浏览器会优先使用。
   请只使用你拥有版权或明确允许使用的照片，并在 credits 中填写署名（页面会自动显示图注）。 */
window.TH = window.TH || {}; TH.data = TH.data || {};
TH.data.photoCredits = {
  /* 例：hero: 'Photographer / Source (CC BY-SA 4.0)', 'dest-SYD': '…' */
};
(function () {
  var P = TH.data.photos = {}, C = TH.data.photoCredits;
  function add(slot, file, zh, en, eager) { P[slot] = { src: 'assets/photos/' + file, alt: [zh, en], credit: C[slot] || '', eager: !!eager }; }
  add('hero', 'hero.jpg', '飞机在云层之上飞行', 'An airliner flying above the clouds', true);
  add('network', 'network.jpg', '夜间的机场航站楼', 'Airport terminal at night');
  add('fleet', 'fleet.jpg', '停机坪上的客机', 'Airliners on the apron');
  ['first', 'business', 'premium', 'economy'].forEach(function (k) { add('cabin-' + k, 'cabin-' + k + '.jpg', '客舱实景', 'Cabin photograph'); });
  ['HKG', 'XMN', 'PVG', 'TFU', 'SIN', 'HND', 'ICN', 'BKK', 'DXB', 'DOH', 'LHR', 'CDG', 'ZRH', 'IST', 'BCN', 'JFK', 'LAX', 'YVR', 'GIG', 'EZE', 'SYD', 'AKL', 'ZQN', 'CPT'].forEach(function (c) {
    add('dest-' + c, 'dest/' + c + '.jpg', c + ' 城市风光', 'City view: ' + c);
  });
  ['M', 'P', 'A', 'O'].forEach(function (id) { add('liv-' + id, 'liveries/' + id + '.jpg', '涂装照片', 'Livery photograph'); });
  ['xiamen', 'hongkong', 'ssa'].forEach(function (id) { add('liv-' + id, 'liveries/' + id + '.jpg', '特别涂装照片', 'Special livery photograph'); });
})();
