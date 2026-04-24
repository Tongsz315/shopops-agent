import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function setupDatabase() {
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  };

  let connection;
  try {
    console.log('正在连接 MySQL...');
    connection = await mysql.createConnection(connectionConfig);
    console.log('✅ MySQL 连接成功！');

    console.log('\n正在删除旧数据库（如存在）...');
    await connection.query('DROP DATABASE IF EXISTS shopops');
    console.log('\n正在创建数据库...');
    await connection.query('CREATE DATABASE shopops CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('✅ 数据库 shopops 已创建！');

    console.log('\n正在选择数据库...');
    await connection.query('USE shopops');

    const schemaPath = path.join(__dirname, '../../../schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('\n正在执行 schema.sql...');
    await connection.query(schemaSql);
    console.log('✅ 所有表已创建！');

    console.log('\n正在插入工具注册数据...');
    await connection.query(`
      INSERT INTO tool_registry (tool_name, tool_desc, tool_type, protocol_type, method, enabled, timeout_ms) VALUES
      ('ProductInfoTool', '商品基础画像', 'query', 'mcp', 'POST', 1, 5000),
      ('OrderStatsTool', '订单统计', 'query', 'mcp', 'POST', 1, 5000),
      ('ReviewInsightTool', '评论分析', 'query', 'mcp', 'POST', 1, 5000),
      ('InventoryTool', '库存风险', 'query', 'mcp', 'POST', 1, 5000),
      ('CompetitorTool', '竞品对比', 'query', 'mcp', 'POST', 1, 5000),
      ('NotifyTool', '通知推送', 'notify', 'mcp', 'POST', 1, 5000)
      ON DUPLICATE KEY UPDATE tool_name=tool_name
    `);
    console.log('✅ 工具注册数据已插入！');

    console.log('\n正在插入 Mock 数据...');
    await connection.query(`
      INSERT INTO product_mock_data (product_id, product_name, category_name, brand_name, price, stock, rating, sales_7d, sales_30d, conversion_rate_7d, conversion_rate_30d, refund_rate_7d, shipping_delay_rate) VALUES
      (1001, '北欧风陶瓷花瓶', '家居用品', '简舍', 89.00, 12, 4.60, 85, 320, 0.0320, 0.0285, 0.0120, 0.0300),
      (1002, '实木收纳盒三件套', '家居用品', '木心', 129.00, 85, 4.30, 62, 210, 0.0280, 0.0250, 0.0180, 0.0400),
      (1003, '竹纤维毛巾套装', '家居用品', '素棉', 39.90, 500, 4.80, 180, 650, 0.0450, 0.0380, 0.0080, 0.0150),
      (1004, '智能香薰机', '家居用品', '简舍', 259.00, 18, 3.20, 25, 90, 0.0180, 0.0150, 0.0450, 0.1200),
      (1005, 'Type-C快充数据线', '数码配件', '闪连', 29.90, 350, 4.50, 220, 780, 0.0520, 0.0460, 0.0150, 0.0200),
      (1006, '无线蓝牙耳机', '数码配件', '声韵', 199.00, 65, 4.10, 48, 175, 0.0220, 0.0190, 0.0250, 0.0500),
      (1007, '手机支架桌面款', '数码配件', '稳立', 49.90, 280, 4.40, 130, 460, 0.0380, 0.0330, 0.0100, 0.0250),
      (1008, '便携充电宝20000mAh', '数码配件', '闪连', 159.00, 12, 3.40, 30, 105, 0.0160, 0.0140, 0.0550, 0.0900),
      (1009, '玻尿酸保湿面膜', '美妆护肤', '润妍', 69.90, 200, 4.70, 150, 530, 0.0420, 0.0360, 0.0090, 0.0180),
      (1010, '哑光口红礼盒', '美妆护肤', '花颜', 299.00, 45, 4.20, 35, 120, 0.0200, 0.0170, 0.0220, 0.0350),
      (1011, '有机坚果混合装', '食品饮料', '味原', 59.90, 25, 3.30, 40, 140, 0.0250, 0.0210, 0.0480, 0.0800),
      (1012, '冷萃咖啡液', '食品饮料', '晨萃', 599.00, 150, 4.90, 95, 360, 0.0350, 0.0300, 0.0050, 0.0100)
      ON DUPLICATE KEY UPDATE product_name=product_name
    `);
    console.log('✅ product_mock_data 已插入 (12条)！');

    await connection.query(`
      INSERT INTO review_mock_data (product_id, review_text, rating, sentiment, issue_tag) VALUES
      (1001, '质量很好，很喜欢', 5, 'positive', NULL),
      (1001, '发货有点慢', 3, 'neutral', 'shipping'),
      (1001, '包装破损了', 2, 'negative', 'packaging'),
      (1001, '非常好用', 5, 'positive', NULL),
      (1001, '价格实惠', 4, 'positive', NULL),
      (1002, '材质很好', 5, 'positive', NULL),
      (1002, '尺寸有点小', 3, 'neutral', 'size'),
      (1002, '做工精细', 5, 'positive', NULL),
      (1002, '性价比高', 4, 'positive', NULL),
      (1002, '有点气味', 3, 'neutral', 'quality'),
      (1003, '非常柔软', 5, 'positive', NULL),
      (1003, '颜色很正', 5, 'positive', NULL),
      (1003, '吸水性强', 5, 'positive', NULL),
      (1003, '很好用', 5, 'positive', NULL),
      (1003, '包装精美', 4, 'positive', NULL),
      (1004, '香味很好闻', 4, 'positive', NULL),
      (1004, '经常断连', 2, 'negative', 'connection'),
      (1004, '续航时间短', 3, 'neutral', 'battery'),
      (1004, '外观漂亮', 4, 'positive', NULL),
      (1004, '噪音有点大', 3, 'neutral', 'noise'),
      (1005, '充电速度快', 5, 'positive', NULL),
      (1005, '线材耐用', 4, 'positive', NULL),
      (1005, '长度刚好', 5, 'positive', NULL),
      (1005, '性价比超高', 5, 'positive', NULL),
      (1005, '传输稳定', 4, 'positive', NULL),
      (1006, '音质不错', 4, 'positive', NULL),
      (1006, '佩戴舒适', 5, 'positive', NULL),
      (1006, '电池续航一般', 3, 'neutral', 'battery'),
      (1006, '连接稳定', 4, 'positive', NULL),
      (1006, '价格偏贵', 3, 'neutral', 'price')
      ON DUPLICATE KEY UPDATE review_text=review_text
    `);
    console.log('✅ review_mock_data 已插入 (30条)！');

    await connection.query(`
      INSERT INTO campaign_mock_data (campaign_name, product_id, stat_date, exposure, click_count, add_to_cart_count, order_count, pay_count, gmv, refund_count) VALUES
      ('618大促', 1001, '2026-06-15', 1000, 100, 20, 15, 12, 1068, 1),
      ('618大促', 1001, '2026-06-16', 1200, 120, 25, 18, 15, 1335, 0),
      ('618大促', 1001, '2026-06-17', 1100, 110, 22, 16, 14, 1246, 1),
      ('618大促', 1002, '2026-06-15', 800, 80, 15, 12, 10, 1290, 1),
      ('618大促', 1002, '2026-06-16', 900, 90, 18, 14, 12, 1548, 0),
      ('618大促', 1003, '2026-06-15', 1500, 150, 30, 25, 22, 877.8, 0),
      ('618大促', 1003, '2026-06-16', 1800, 180, 36, 30, 28, 1117.2, 1),
      ('618大促', 1004, '2026-06-15', 500, 50, 10, 8, 6, 1554, 1),
      ('618大促', 1004, '2026-06-16', 600, 60, 12, 9, 7, 1813, 0),
      ('618大促', 1005, '2026-06-15', 2000, 200, 40, 32, 28, 837.2, 0),
      ('618大促', 1005, '2026-06-16', 2500, 250, 50, 40, 35, 1046.5, 1),
      ('618大促', 1005, '2026-06-17', 2200, 220, 44, 35, 30, 897, 0),
      ('双11预热', 1001, '2026-11-01', 800, 80, 16, 12, 10, 890, 0),
      ('双11预热', 1001, '2026-11-02', 900, 90, 18, 14, 12, 1068, 1),
      ('双11预热', 1002, '2026-11-01', 600, 60, 12, 10, 8, 1032, 0),
      ('双11预热', 1002, '2026-11-02', 700, 70, 14, 11, 9, 1161, 1),
      ('双11预热', 1003, '2026-11-01', 1200, 120, 24, 20, 18, 718.2, 0),
      ('双11预热', 1003, '2026-11-02', 1400, 140, 28, 23, 20, 798, 0),
      ('双11预热', 1004, '2026-11-01', 400, 40, 8, 6, 5, 1295, 0),
      ('双11预热', 1004, '2026-11-02', 500, 50, 10, 8, 6, 1554, 1),
      ('年货节', 1001, '2026-01-20', 700, 70, 14, 11, 9, 801, 0),
      ('年货节', 1001, '2026-01-21', 800, 80, 16, 12, 10, 890, 1),
      ('年货节', 1002, '2026-01-20', 500, 50, 10, 8, 6, 774, 0),
      ('年货节', 1002, '2026-01-21', 600, 60, 12, 9, 7, 903, 0),
      ('年货节', 1003, '2026-01-20', 1000, 100, 20, 16, 14, 558.6, 0),
      ('年货节', 1003, '2026-01-21', 1100, 110, 22, 18, 15, 598.5, 0),
      ('年货节', 1005, '2026-01-20', 1500, 150, 30, 24, 20, 598, 0),
      ('年货节', 1005, '2026-01-21', 1600, 160, 32, 26, 22, 657.8, 1),
      ('周年庆', 1001, '2026-04-01', 900, 90, 18, 14, 12, 1068, 0),
      ('周年庆', 1001, '2026-04-02', 1000, 100, 20, 16, 13, 1157, 0)
      ON DUPLICATE KEY UPDATE campaign_name=campaign_name
    `);
    console.log('✅ campaign_mock_data 已插入 (30条)！');

    await connection.query(`
      INSERT INTO competitor_mock_data (category_name, product_name, competitor_name, price, title_text, selling_points) VALUES
      ('家居用品', '北欧风陶瓷花瓶', '北欧印象', 79.00, '北欧简约陶瓷花瓶', '北欧风格,手工制作,防摔材质'),
      ('家居用品', '北欧风陶瓷花瓶', '宜家家居', 89.99, '宜家风格陶瓷花瓶', '宜家品质,简约设计,耐用'),
      ('家居用品', '实木收纳盒三件套', '木语', 119.00, '实木收纳盒套装', '天然木材,环保材质,大容量'),
      ('家居用品', '竹纤维毛巾套装', '竹之语', 35.90, '竹纤维毛巾三件套', '竹纤维,吸水快,柔软'),
      ('数码配件', 'Type-C快充数据线', '快充王', 24.90, '快充数据线', '快充,耐用,防断裂'),
      ('数码配件', '无线蓝牙耳机', '音浪', 179.00, '无线蓝牙耳机', '蓝牙5.0,佩戴舒适,续航长'),
      ('数码配件', '无线蓝牙耳机', '听风者', 219.00, '降噪蓝牙耳机', '主动降噪,HiFi音质,折叠设计'),
      ('家居用品', '智能香薰机', '香氛物語', 239.00, '智能香薰机', 'APP控制,定时喷雾,七彩夜灯'),
      ('美妆护肤', '玻尿酸保湿面膜', '水之润', 59.00, '玻尿酸面膜', '深层补水,服帖设计,温和配方'),
      ('美妆护肤', '哑光口红礼盒', '魅丽', 279.00, '哑光口红套装', '持久不脱色,色彩饱满,滋润护唇')
      ON DUPLICATE KEY UPDATE competitor_name=competitor_name
    `);
    console.log('✅ competitor_mock_data 已插入 (10条)！');

    await connection.query(`
      INSERT INTO user (username, email, role, status) VALUES
      ('admin', 'admin@shopops.com', 'admin', 1),
      ('operator1', 'op1@shopops.com', 'operator', 1),
      ('operator2', 'op2@shopops.com', 'operator', 1)
      ON DUPLICATE KEY UPDATE username=username
    `);
    console.log('✅ user 表已插入默认用户！');

    console.log('\n========== 数据库初始化完成！==========');
    console.log('数据库: shopops');
    console.log('表数量: 10 张');
    console.log('Mock 数据: product(12) + review(30) + campaign(30) + competitor(10) + user(3)');

  } catch (error) {
    console.error('❌ 数据库设置失败:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
