import { pool } from '../config/database';
import { execute } from '../models/db';

const products = [
  [1001, '北欧风陶瓷花瓶', '家居用品', '简舍', 89.00, 120, 4.60, 85, 320, 0.0320, 0.0285, 0.0120, 0.0300],
  [1002, '实木收纳盒三件套', '家居用品', '木心', 129.00, 85, 4.30, 62, 210, 0.0280, 0.0250, 0.0180, 0.0400],
  [1003, '竹纤维毛巾套装', '家居用品', '素棉', 39.90, 500, 4.80, 180, 650, 0.0450, 0.0380, 0.0080, 0.0150],
  [1004, '智能香薰机', '家居用品', '简舍', 259.00, 18, 3.20, 25, 90, 0.0180, 0.0150, 0.0450, 0.1200],
  [1005, 'Type-C快充数据线', '数码配件', '闪连', 29.90, 350, 4.50, 220, 780, 0.0520, 0.0460, 0.0150, 0.0200],
  [1006, '无线蓝牙耳机', '数码配件', '声韵', 199.00, 65, 4.10, 48, 175, 0.0220, 0.0190, 0.0250, 0.0500],
  [1007, '手机支架桌面款', '数码配件', '稳立', 49.90, 280, 4.40, 130, 460, 0.0380, 0.0330, 0.0100, 0.0250],
  [1008, '便携充电宝20000mAh', '数码配件', '闪连', 159.00, 12, 3.40, 30, 105, 0.0160, 0.0140, 0.0550, 0.0900],
  [1009, '玻尿酸保湿面膜', '美妆护肤', '润妍', 69.90, 200, 4.70, 150, 530, 0.0420, 0.0360, 0.0090, 0.0180],
  [1010, '哑光口红礼盒', '美妆护肤', '花颜', 299.00, 45, 4.20, 35, 120, 0.0200, 0.0170, 0.0220, 0.0350],
  [1011, '有机坚果混合装', '食品饮料', '味原', 59.90, 25, 3.30, 40, 140, 0.0250, 0.0210, 0.0480, 0.0800],
  [1012, '冷萃咖啡液', '食品饮料', '晨萃', 599.00, 150, 4.90, 95, 360, 0.0350, 0.0300, 0.0050, 0.0100],
];

const reviews = [
  [1001, '花瓶质感很好，放在客厅很有格调', 5, 'positive', null],
  [1001, '颜色和图片一致，做工精细', 4, 'positive', null],
  [1001, '稍微有点小，但整体不错', 4, 'positive', null],
  [1001, '收到有一个小缺口，客服很快处理了', 3, 'neutral', '包装破损'],
  [1002, '收纳盒很实用，大小合适', 5, 'positive', null],
  [1002, '木头味道有点重，放几天好了', 3, 'neutral', null],
  [1002, '尺寸偏小，放不了太多东西', 3, 'negative', '尺寸偏小'],
  [1002, '做工还行，但价格偏贵', 3, 'neutral', null],
  [1003, '毛巾很柔软，吸水性好', 5, 'positive', null],
  [1003, '用了几次没掉色，质量不错', 5, 'positive', null],
  [1003, '性价比很高，回购了', 5, 'positive', null],
  [1003, '比超市便宜，质量一样好', 4, 'positive', null],
  [1004, '用了两次就坏了，不推荐', 1, 'negative', '质量差'],
  [1004, '香味很淡，没什么效果', 2, 'negative', '质量差'],
  [1004, '发货太慢了，等了一周多', 2, 'negative', '发货慢'],
  [1004, '和描述差太远，色差大', 1, 'negative', '色差大'],
  [1004, '噪音很大，影响睡眠', 2, 'negative', '质量差'],
  [1004, '包装简陋，差点摔坏', 2, 'negative', '包装破损'],
  [1005, '充电速度很快，线材结实', 5, 'positive', null],
  [1005, '用了两个月没问题', 4, 'positive', null],
  [1005, '性价比高，买了好几根', 5, 'positive', null],
  [1005, '接头有点松，但能用', 3, 'neutral', null],
  [1006, '音质不错，佩戴舒适', 4, 'positive', null],
  [1006, '续航可以，连接稳定', 4, 'positive', null],
  [1006, '降噪效果一般', 3, 'neutral', null],
  [1006, '左耳偶尔断连', 2, 'negative', '质量差'],
  [1007, '支架很稳，角度可调', 5, 'positive', null],
  [1007, '小巧不占地方，方便', 4, 'positive', null],
  [1007, '夹子力度够，不会滑', 4, 'positive', null],
  [1008, '充电速度慢，容量虚标', 1, 'negative', '质量差'],
  [1008, '太重了不方便携带', 2, 'negative', null],
  [1008, '用了一次就充不进了', 1, 'negative', '质量差'],
  [1008, '物流太慢，等了十天', 2, 'negative', '物流慢'],
  [1008, '做工粗糙，外壳有毛刺', 2, 'negative', '做工粗糙'],
  [1008, '和宣传完全不符', 1, 'negative', '质量差'],
  [1009, '面膜很补水，用完皮肤滑滑的', 5, 'positive', null],
  [1009, '精华很多，性价比高', 5, 'positive', null],
  [1009, '敏感肌用着没问题', 4, 'positive', null],
  [1009, '回购第三次了，一直很好', 5, 'positive', null],
  [1009, '敷完第二天皮肤还是润的', 5, 'positive', null],
  [1010, '颜色很正，不沾杯', 4, 'positive', null],
  [1010, '礼盒包装好看，送人合适', 5, 'positive', null],
  [1010, '有点干，需要打底', 3, 'neutral', null],
  [1010, '色号和图片有色差', 3, 'negative', '色差大'],
  [1011, '味道怪怪的，不太新鲜', 2, 'negative', '质量差'],
  [1011, '包装破损，坚果碎了很多', 2, 'negative', '包装破损'],
  [1011, '发货太慢，收到快过期了', 1, 'negative', '发货慢'],
  [1011, '分量少，不值这个价', 2, 'negative', null],
  [1011, '有股油耗味，不敢吃了', 1, 'negative', '质量差'],
  [1012, '咖啡味道浓郁，方便冲泡', 5, 'positive', null],
  [1012, '冷萃口感顺滑，比速溶好太多', 5, 'positive', null],
  [1012, '出差携带方便，每天一杯', 5, 'positive', null],
  [1012, '回购好几次了，品质稳定', 5, 'positive', null],
];

function generateCampaignData() {
  const campaigns = [
    { name: '春季大促2026', productIds: [1001, 1002, 1003, 1005, 1006, 1009, 1010, 1012] },
    { name: '3.8女王节', productIds: [1001, 1003, 1009, 1010, 1012] },
    { name: '新品首发季', productIds: [1004, 1007, 1008, 1011] },
  ];

  const records: any[] = [];
  const startDate = new Date('2026-03-01');

  for (const campaign of campaigns) {
    for (const productId of campaign.productIds) {
      const product = products.find((p) => p[0] === productId);
      if (!product) continue;

      const basePrice = product[4] as number;
      const baseRating = product[5] as number;

      for (let day = 0; day < 31; day++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + day);
        const dateStr = date.toISOString().slice(0, 10);

        const isCampaignPeriod = day >= 5 && day <= 20;
        const multiplier = isCampaignPeriod ? (2.5 + Math.random() * 2) : (0.6 + Math.random() * 0.5);

        const exposure = Math.round(800 * multiplier + Math.random() * 200);
        const clickRate = 0.08 + Math.random() * 0.07;
        const clickCount = Math.round(exposure * clickRate);
        const cartRate = 0.25 + Math.random() * 0.15;
        const addToCartCount = Math.round(clickCount * cartRate);
        const orderRate = 0.35 + Math.random() * 0.2;
        const orderCount = Math.round(addToCartCount * orderRate);
        const payRate = 0.75 + Math.random() * 0.15;
        const payCount = Math.round(orderCount * payRate);
        const gmv = Math.round(payCount * basePrice * (0.85 + Math.random() * 0.15) * 100) / 100;
        const refundRate = baseRating < 3.5 ? (0.08 + Math.random() * 0.07) : (0.02 + Math.random() * 0.03);
        const refundCount = Math.round(payCount * refundRate);

        records.push([
          campaign.name,
          productId,
          dateStr,
          exposure,
          clickCount,
          addToCartCount,
          orderCount,
          payCount,
          gmv,
          refundCount,
        ]);
      }
    }
  }

  return records;
}

const competitors = [
  ['家居用品', '北欧风陶瓷花瓶', '宜家', 79.00, '简约北欧设计 陶瓷手工花瓶', '手工制作,多色可选,防水内壁'],
  ['家居用品', '北欧风陶瓷花瓶', '网易严选', 99.00, '日式简约陶瓷花瓶 客厅装饰', '高温烧制,釉面光滑,防滑底座'],
  ['家居用品', '实木收纳盒三件套', '林氏木业', 109.00, '实木收纳盒套装 桌面整理', '榫卯结构,环保漆面,可叠放'],
  ['家居用品', '智能香薰机', '小米', 199.00, '米家智能香薰机 APP控制', 'APP远程控制,定时开关,低噪运行'],
  ['数码配件', 'Type-C快充数据线', '安克', 35.90, 'Anker尼龙编织快充线 100W', '100W快充,尼龙编织,1.8m加长'],
  ['数码配件', '无线蓝牙耳机', '漫步者', 169.00, '漫步者LolliPods 真无线耳机', 'aptX高清解码,24h续航,触控操作'],
  ['数码配件', '便携充电宝20000mAh', '罗马仕', 129.00, '罗马仕20000mAh快充移动电源', '22.5W快充,双USB输出,LED电量显示'],
  ['美妆护肤', '玻尿酸保湿面膜', '珀莱雅', 79.90, '珀莱雅双抗面膜 深层补水', '双抗配方,烟酰胺加持,蚕丝膜布'],
  ['美妆护肤', '哑光口红礼盒', '完美日记', 199.00, '完美日记哑光口红套装 4色', '丝绒质地,不拔干,4色组合'],
  ['食品饮料', '有机坚果混合装', '三只松鼠', 49.90, '三只松鼠每日坚果 750g', '0添加,低温烘焙,独立小包'],
  ['食品饮料', '冷萃咖啡液', '永璞', 499.00, '永璞冷萃咖啡液 30颗装', '阿拉比卡豆,10倍浓缩,1秒速溶'],
  ['食品饮料', '冷萃咖啡液', '隅田川', 399.00, '隅田川鲜萃咖啡液 24颗', '鲜萃锁香,0蔗糖,冷热双泡'],
];

async function seedMock() {
  await execute('DELETE FROM product_mock_data');
  await execute('DELETE FROM review_mock_data');
  await execute('DELETE FROM campaign_mock_data');
  await execute('DELETE FROM competitor_mock_data');
  console.log('Cleared existing mock data.');

  for (const p of products) {
    await execute(
      `INSERT INTO product_mock_data (product_id, product_name, category_name, brand_name, price, stock, rating, sales_7d, sales_30d, conversion_rate_7d, conversion_rate_30d, refund_rate_7d, shipping_delay_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      p
    );
  }
  console.log(`Seeded ${products.length} products.`);

  for (const r of reviews) {
    await execute(
      `INSERT INTO review_mock_data (product_id, review_text, rating, sentiment, issue_tag) VALUES (?, ?, ?, ?, ?)`,
      r
    );
  }
  console.log(`Seeded ${reviews.length} reviews.`);

  const campaignData = generateCampaignData();
  for (const c of campaignData) {
    await execute(
      `INSERT INTO campaign_mock_data (campaign_name, product_id, stat_date, exposure, click_count, add_to_cart_count, order_count, pay_count, gmv, refund_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }
  console.log(`Seeded ${campaignData.length} campaign records.`);

  for (const comp of competitors) {
    await execute(
      `INSERT INTO competitor_mock_data (category_name, product_name, competitor_name, price, title_text, selling_points) VALUES (?, ?, ?, ?, ?, ?)`,
      comp
    );
  }
  console.log(`Seeded ${competitors.length} competitor entries.`);

  await pool.end();
  console.log('Mock data seeding complete.');
}

seedMock().catch((err) => {
  console.error('Seed mock failed:', err);
  process.exit(1);
});
