CREATE DATABASE IF NOT EXISTS internet_technologies
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE internet_technologies;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  auth_provider VARCHAR(50) NOT NULL DEFAULT 'email',
  password_hash VARCHAR(255) NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'visitor',
  terms_accepted_at TIMESTAMP NULL,
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  applies_to VARCHAR(50) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS market_settings (
  id TINYINT UNSIGNED NOT NULL,
  market_name VARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  venue_name VARCHAR(150) NOT NULL,
  opening_time TIME NOT NULL,
  closing_time TIME NOT NULL,
  weekend_closing_time TIME NULL,
  entry_price DECIMAL(8, 2) NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vendors (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id INT UNSIGNED NULL,
  business_name VARCHAR(150) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  description TEXT NULL,
  stall_number VARCHAR(50) NULL,
  contact_email VARCHAR(254) NULL,
  image_url VARCHAR(2048) NULL,
  website_url VARCHAR(2048) NULL,
  social_url VARCHAR(2048) NULL,
  application_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
  profile_views INT UNSIGNED NOT NULL DEFAULT 0,
  direction_requests INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_vendors_owner_id (owner_id),
  KEY idx_vendors_category_id (category_id),
  CONSTRAINT fk_vendors_owner
    FOREIGN KEY (owner_id) REFERENCES users (id)
    ON DELETE SET NULL,
  CONSTRAINT fk_vendors_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS events (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  event_date DATE NOT NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  venue_name VARCHAR(150) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  category_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(2048) NULL,
  PRIMARY KEY (id),
  KEY idx_events_category_id (category_id),
  KEY idx_events_event_date (event_date),
  CONSTRAINT fk_events_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS feedback (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_feedback_user_id (user_id),
  KEY idx_feedback_vendor_id (vendor_id),
  CONSTRAINT chk_feedback_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_feedback_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_feedback_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favourite_vendors (
  user_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, vendor_id),
  KEY idx_favourite_vendors_vendor_id (vendor_id),
  CONSTRAINT fk_favourite_vendors_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_favourite_vendors_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS saved_events (
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, event_id),
  KEY idx_saved_events_event_id (event_id),
  CONSTRAINT fk_saved_events_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_saved_events_event
    FOREIGN KEY (event_id) REFERENCES events (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_vendors (
  event_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (event_id, vendor_id),
  KEY idx_event_vendors_vendor_id (vendor_id),
  CONSTRAINT fk_event_vendors_event
    FOREIGN KEY (event_id) REFERENCES events (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_event_vendors_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  sender_id INT UNSIGNED NOT NULL,
  recipient_id INT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY idx_messages_sender_sent (sender_id, sent_at),
  KEY idx_messages_recipient_sent (recipient_id, sent_at),
  CONSTRAINT fk_messages_sender
    FOREIGN KEY (sender_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_messages_recipient
    FOREIGN KEY (recipient_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  target_audience VARCHAR(50) NOT NULL,
  created_by INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY idx_notifications_audience_created (target_audience, created_at),
  KEY idx_notifications_created_by (created_by),
  CONSTRAINT fk_notifications_creator
    FOREIGN KEY (created_by) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vendor_images (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  vendor_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(2048) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_vendor_images_vendor_order (vendor_id, sort_order),
  CONSTRAINT fk_vendor_images_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  vendor_id INT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10, 2) NULL,
  image_url VARCHAR(2048) NULL,
  PRIMARY KEY (id),
  KEY idx_products_vendor (vendor_id),
  CONSTRAINT fk_products_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO market_settings (
  id, market_name, start_date, end_date, venue_name,
  opening_time, closing_time, weekend_closing_time, entry_price
)
SELECT 1, 'Paisley Christmas Market', '2026-11-20', '2026-12-24',
       'Abbey Close, Paisley', '11:00:00', '20:00:00', '21:00:00', 0
WHERE NOT EXISTS (SELECT 1 FROM market_settings WHERE id = 1);

INSERT INTO categories (name, applies_to)
SELECT 'Craft & design', 'vendor'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Craft & design' AND applies_to = 'vendor');

INSERT INTO categories (name, applies_to)
SELECT 'Gifts & home', 'vendor'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Gifts & home' AND applies_to = 'vendor');

INSERT INTO categories (name, applies_to)
SELECT 'Food & drink', 'vendor'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Food & drink' AND applies_to = 'vendor');

INSERT INTO categories (name, applies_to)
SELECT 'Fashion', 'vendor'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Fashion' AND applies_to = 'vendor');

INSERT INTO categories (name, applies_to)
SELECT 'Family', 'vendor'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Family' AND applies_to = 'vendor');

INSERT INTO categories (name, applies_to)
SELECT 'Workshops', 'event'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Workshops' AND applies_to = 'event');

INSERT INTO categories (name, applies_to)
SELECT 'Family fun', 'event'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Family fun' AND applies_to = 'event');

INSERT INTO categories (name, applies_to)
SELECT 'Live music', 'event'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Live music' AND applies_to = 'event');

INSERT INTO vendors (
  business_name, category_id, description, stall_number, image_url, application_status
)
SELECT 'Kiln & Kind', c.id, 'Hand-thrown ceramics for everyday rituals.', 'A12', 'vendor-kiln.png', 'approved'
FROM categories c
WHERE c.name = 'Craft & design' AND c.applies_to = 'vendor'
  AND NOT EXISTS (SELECT 1 FROM vendors WHERE business_name = 'Kiln & Kind');

INSERT INTO vendors (
  business_name, category_id, description, stall_number, image_url, application_status
)
SELECT 'The Wee Candle Co.', c.id, 'Small-batch candles. A little Scottish glow.', 'B04', 'vendor-candle.png', 'approved'
FROM categories c
WHERE c.name = 'Gifts & home' AND c.applies_to = 'vendor'
  AND NOT EXISTS (SELECT 1 FROM vendors WHERE business_name = 'The Wee Candle Co.');

INSERT INTO vendors (
  business_name, category_id, description, stall_number, image_url, application_status
)
SELECT 'Sugar & Spice', c.id, 'Fresh bakes and a very merry sweet tooth.', 'C08', 'vendor-bakery.png', 'approved'
FROM categories c
WHERE c.name = 'Food & drink' AND c.applies_to = 'vendor'
  AND NOT EXISTS (SELECT 1 FROM vendors WHERE business_name = 'Sugar & Spice');

INSERT INTO vendors (
  business_name, category_id, description, stall_number, image_url, application_status
)
SELECT 'Clay & Gather', c.id, 'Beautiful objects, thoughtfully made.', 'A16', 'clay-mugs.png', 'approved'
FROM categories c
WHERE c.name = 'Craft & design' AND c.applies_to = 'vendor'
  AND NOT EXISTS (SELECT 1 FROM vendors WHERE business_name = 'Clay & Gather');

INSERT INTO products (vendor_id, name, description, price, image_url)
SELECT v.id, 'Everyday mug', 'Hand-thrown stoneware mug.', 24.00, 'product-mug.png'
FROM vendors v
WHERE v.business_name = 'Kiln & Kind'
  AND NOT EXISTS (SELECT 1 FROM products WHERE vendor_id = v.id AND name = 'Everyday mug');

INSERT INTO products (vendor_id, name, description, price, image_url)
SELECT v.id, 'Winter breakfast bowl', 'A handmade bowl for slow winter mornings.', 28.00, 'product-bowl.png'
FROM vendors v
WHERE v.business_name = 'Kiln & Kind'
  AND NOT EXISTS (SELECT 1 FROM products WHERE vendor_id = v.id AND name = 'Winter breakfast bowl');

INSERT INTO products (vendor_id, name, description, price, image_url)
SELECT v.id, 'Keepsake ornament', 'A small seasonal decoration, made by hand.', 12.00, 'product-ornament.png'
FROM vendors v
WHERE v.business_name = 'The Wee Candle Co.'
  AND NOT EXISTS (SELECT 1 FROM products WHERE vendor_id = v.id AND name = 'Keepsake ornament');

INSERT INTO events (
  name, description, event_date, start_time, end_time, venue_name, category_id, image_url
)
SELECT 'Festive market opening', 'Meet our makers as the chalets open for the season.',
       '2026-11-20', '11:00:00', '12:30:00', 'Market-wide', c.id, 'hero-market.png'
FROM categories c
WHERE c.name = 'Family fun' AND c.applies_to = 'event'
  AND NOT EXISTS (
    SELECT 1 FROM events WHERE name = 'Festive market opening' AND event_date = '2026-11-20'
  );

INSERT INTO events (
  name, description, event_date, start_time, end_time, venue_name, category_id, image_url
)
SELECT 'Winter wreath workshop', 'Make something beautiful with local seasonal foliage.',
       '2026-11-20', '14:00:00', '15:30:00', 'Makers’ Lodge', c.id, 'clay-mugs.png'
FROM categories c
WHERE c.name = 'Workshops' AND c.applies_to = 'event'
  AND NOT EXISTS (
    SELECT 1 FROM events WHERE name = 'Winter wreath workshop' AND event_date = '2026-11-20'
  );

INSERT INTO events (
  name, description, event_date, start_time, end_time, venue_name, category_id, image_url
)
SELECT 'The big light switch-on', 'Join us for a sparkling opening night, music and a little magic.',
       '2026-11-20', '18:00:00', '19:00:00', 'Abbey Stage', c.id, 'hero-market.png'
FROM categories c
WHERE c.name = 'Family fun' AND c.applies_to = 'event'
  AND NOT EXISTS (
    SELECT 1 FROM events WHERE name = 'The big light switch-on' AND event_date = '2026-11-20'
  );

INSERT INTO events (
  name, description, event_date, start_time, end_time, venue_name, category_id, image_url
)
SELECT 'An acoustic Christmas', 'Your favourite festive songs, reimagined by local musicians.',
       '2026-11-20', '19:00:00', '20:00:00', 'Abbey Stage', c.id, 'hero-market.png'
FROM categories c
WHERE c.name = 'Live music' AND c.applies_to = 'event'
  AND NOT EXISTS (
    SELECT 1 FROM events WHERE name = 'An acoustic Christmas' AND event_date = '2026-11-20'
  );

