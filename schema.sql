-- ShopOps Agent schema.sql
-- MySQL 8.0+

CREATE TABLE user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL,
  email VARCHAR(128),
  role VARCHAR(32) DEFAULT 'operator',
  status TINYINT DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE task (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_no VARCHAR(64) NOT NULL UNIQUE,
  task_type VARCHAR(64) NOT NULL,
  task_name VARCHAR(128) NOT NULL,
  input_payload JSON NOT NULL,
  status VARCHAR(32) NOT NULL,
  priority INT DEFAULT 3,
  triggered_by VARCHAR(32) DEFAULT 'manual',
  created_by BIGINT,
  start_time DATETIME,
  finish_time DATETIME,
  error_message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE task_step_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id BIGINT NOT NULL,
  step_no INT NOT NULL,
  step_name VARCHAR(128) NOT NULL,
  tool_name VARCHAR(128),
  input_payload JSON,
  output_payload JSON,
  status VARCHAR(32) NOT NULL,
  duration_ms INT DEFAULT 0,
  retry_count INT DEFAULT 0,
  error_message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_task_id (task_id)
);

CREATE TABLE task_result (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id BIGINT NOT NULL,
  summary TEXT,
  structured_result JSON,
  report_markdown LONGTEXT,
  report_json JSON,
  adopted TINYINT DEFAULT 0,
  feedback_score INT,
  feedback_comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_task_id (task_id)
);

CREATE TABLE tool_registry (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tool_name VARCHAR(128) NOT NULL UNIQUE,
  tool_desc VARCHAR(255),
  tool_type VARCHAR(64),
  protocol_type VARCHAR(32) DEFAULT 'mcp',
  endpoint VARCHAR(255),
  method VARCHAR(16) DEFAULT 'POST',
  enabled TINYINT DEFAULT 1,
  timeout_ms INT DEFAULT 5000,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE notify_record (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id BIGINT NOT NULL,
  channel VARCHAR(32) NOT NULL,
  receiver VARCHAR(128) NOT NULL,
  message TEXT NOT NULL,
  send_status VARCHAR(32) NOT NULL,
  response_payload JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product_mock_data (
  product_id BIGINT PRIMARY KEY,
  product_name VARCHAR(128) NOT NULL,
  category_name VARCHAR(128),
  brand_name VARCHAR(128),
  price DECIMAL(10,2),
  stock INT DEFAULT 0,
  rating DECIMAL(3,2),
  sales_7d INT DEFAULT 0,
  sales_30d INT DEFAULT 0,
  conversion_rate_7d DECIMAL(6,4),
  conversion_rate_30d DECIMAL(6,4),
  refund_rate_7d DECIMAL(6,4),
  shipping_delay_rate DECIMAL(6,4),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE review_mock_data (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL,
  review_text TEXT NOT NULL,
  rating INT,
  sentiment VARCHAR(16),
  issue_tag VARCHAR(64),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product_id (product_id)
);

CREATE TABLE campaign_mock_data (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  campaign_name VARCHAR(128) NOT NULL,
  product_id BIGINT NOT NULL,
  stat_date DATE NOT NULL,
  exposure INT DEFAULT 0,
  click_count INT DEFAULT 0,
  add_to_cart_count INT DEFAULT 0,
  order_count INT DEFAULT 0,
  pay_count INT DEFAULT 0,
  gmv DECIMAL(12,2) DEFAULT 0,
  refund_count INT DEFAULT 0,
  INDEX idx_campaign_name (campaign_name),
  INDEX idx_product_id (product_id)
);

CREATE TABLE competitor_mock_data (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category_name VARCHAR(128),
  product_name VARCHAR(128),
  competitor_name VARCHAR(128),
  price DECIMAL(10,2),
  title_text VARCHAR(255),
  selling_points TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
