-- Paisley Christmas Market database (MySQL 8.0.16+ for CHECK constraints)

CREATE DATABASE IF NOT EXISTS internet_technologies
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE internet_technologies;

-- Main tables

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  auth_provider ENUM('password', 'apple') NOT NULL,
  password_hash VARCHAR(255) NULL,  -- NULL for social sign-in accounts
  role ENUM('visitor', 'stallholder', 'organiser') NOT NULL DEFAULT 'visitor',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notification_preferences JSON NULL,
  marketing_consent TINYINT(1) NOT NULL DEFAULT 0,
  analytics_consent TINYINT(1) NOT NULL DEFAULT 0,
  consent_updated_at DATETIME NULL
);

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  applies_to ENUM('vendor', 'event') NOT NULL
);

CREATE TABLE vendors (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id INT UNSIGNED NOT NULL,
  business_name VARCHAR(150) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  description TEXT NOT NULL,
  stall_number VARCHAR(10) NULL UNIQUE,  -- assigned on approval
  contact_email VARCHAR(255) NOT NULL,
  website VARCHAR(255) NULL,
  social_media JSON NULL,
  application_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  payment_status ENUM('not_required', 'pending', 'paid') NOT NULL DEFAULT 'not_required',
  profile_views INT UNSIGNED NOT NULL DEFAULT 0,
  direction_requests INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories (id)
);

CREATE TABLE events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NULL,
  venue_name VARCHAR(150) NOT NULL,
  latitude DECIMAL(9, 6) NULL,
  longitude DECIMAL(9, 6) NULL,
  category_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NULL,
  INDEX (event_date),
  CHECK (end_time IS NULL OR end_time > start_time),
  FOREIGN KEY (category_id) REFERENCES categories (id)
);

CREATE TABLE feedback (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,    -- kept as NULL if the account is deleted
  vendor_id INT UNSIGNED NULL,
  rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
  FOREIGN KEY (vendor_id) REFERENCES vendors (id) ON DELETE SET NULL
);

CREATE TABLE notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  target_audience ENUM('all', 'visitors', 'stallholders', 'organisers') NOT NULL,
  created_by INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NULL,
  INDEX (target_audience, created_at),
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sender_id INT UNSIGNED NOT NULL,
  recipient_id INT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at DATETIME NULL,
  INDEX (sender_id, sent_at),
  INDEX (recipient_id, sent_at),
  FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Supporting tables

CREATE TABLE vendor_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendor_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  INDEX (vendor_id, sort_order),
  FOREIGN KEY (vendor_id) REFERENCES vendors (id) ON DELETE CASCADE
);

CREATE TABLE event_vendors (
  event_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (event_id, vendor_id),
  FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors (id) ON DELETE CASCADE
);

CREATE TABLE favourite_vendors (
  user_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  saved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, vendor_id),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors (id) ON DELETE CASCADE
);

CREATE TABLE saved_events (
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  saved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, event_id),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
);

-- Sample data (run once on a fresh database)

INSERT INTO categories (name, applies_to) VALUES
  ('Craft & design', 'vendor'),
  ('Gifts & home',   'vendor'),
  ('Food & drink',   'vendor'),
  ('Fashion',        'vendor'),
  ('Family',         'vendor'),
  ('Workshops',      'event'),
  ('Family fun',     'event'),
  ('Live music',     'event');

-- The hash is a placeholder, so this account cannot log in
INSERT INTO users (first_name, last_name, email, auth_provider, password_hash, role)
VALUES ('Demo', 'Stallholder', 'stallholder@example.com', 'password', 'no-login-placeholder', 'stallholder');

INSERT INTO vendors
  (owner_id, business_name, category_id, description, stall_number, contact_email, application_status)
VALUES
  ((SELECT id FROM users WHERE email = 'stallholder@example.com'),
   'Kiln & Kind',
   (SELECT id FROM categories WHERE name = 'Craft & design'),
   'Hand-thrown ceramics for everyday rituals.', 'A12', 'kiln@example.com', 'approved'),
  ((SELECT id FROM users WHERE email = 'stallholder@example.com'),
   'The Wee Candle Co.',
   (SELECT id FROM categories WHERE name = 'Gifts & home'),
   'Small-batch candles. A little Scottish glow.', 'B04', 'candles@example.com', 'approved'),
  ((SELECT id FROM users WHERE email = 'stallholder@example.com'),
   'Sugar & Spice',
   (SELECT id FROM categories WHERE name = 'Food & drink'),
   'Fresh bakes and a very merry sweet tooth.', 'C08', 'bakes@example.com', 'approved'),
  ((SELECT id FROM users WHERE email = 'stallholder@example.com'),
   'Clay & Gather',
   (SELECT id FROM categories WHERE name = 'Craft & design'),
   'Beautiful objects, thoughtfully made.', 'A16', 'clay@example.com', 'approved');

INSERT INTO vendor_images (vendor_id, image_url) VALUES
  ((SELECT id FROM vendors WHERE stall_number = 'A12'), 'vendor-kiln.png'),
  ((SELECT id FROM vendors WHERE stall_number = 'B04'), 'vendor-candle.png'),
  ((SELECT id FROM vendors WHERE stall_number = 'C08'), 'vendor-bakery.png'),
  ((SELECT id FROM vendors WHERE stall_number = 'A16'), 'clay-mugs.png');

INSERT INTO events
  (name, description, event_date, start_time, end_time, venue_name, category_id, image_url)
VALUES
  ('Festive market opening', 'Meet our makers as the chalets open for the season.',
   '2026-11-20', '11:00:00', '12:30:00', 'Market-wide',
   (SELECT id FROM categories WHERE name = 'Family fun'), 'hero-market.png'),
  ('Winter wreath workshop', 'Make something beautiful with local seasonal foliage.',
   '2026-11-20', '14:00:00', '15:30:00', 'Makers’ Lodge',
   (SELECT id FROM categories WHERE name = 'Workshops'), 'clay-mugs.png'),
  ('The big light switch-on', 'Join us for a sparkling opening night, music and a little magic.',
   '2026-11-20', '18:00:00', '19:00:00', 'Abbey Stage',
   (SELECT id FROM categories WHERE name = 'Family fun'), 'hero-market.png'),
  ('An acoustic Christmas', 'Your favourite festive songs, reimagined by local musicians.',
   '2026-11-20', '19:00:00', '20:00:00', 'Abbey Stage',
   (SELECT id FROM categories WHERE name = 'Live music'), 'hero-market.png');