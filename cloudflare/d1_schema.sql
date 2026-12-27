-- GiftGlow Cloudflare D1 (SQLite) Schema

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  tutorial_completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

CREATE TABLE IF NOT EXISTS qr_images (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mime_type TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS trees (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  greeting TEXT NOT NULL DEFAULT 'Merry Christmas! Click any glowing gift box below to unwrap a holiday surprise.',
  payment_platform TEXT NOT NULL DEFAULT 'gcash',
  qr_image_url TEXT NOT NULL,
  qr_border_style TEXT NOT NULL DEFAULT 'golden-wreath',
  invite_token TEXT NOT NULL UNIQUE,
  require_approval INTEGER NOT NULL DEFAULT 0,
  is_public INTEGER NOT NULL DEFAULT 1,
  tree_config TEXT NOT NULL DEFAULT '{}',
  owner_gift_style TEXT NOT NULL DEFAULT '{}',
  custom_messages TEXT NOT NULL DEFAULT '[]',
  view_count INTEGER NOT NULL DEFAULT 0,
  gift_open_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_trees_slug ON trees(slug);
CREATE INDEX IF NOT EXISTS idx_trees_invite_token ON trees(invite_token);

CREATE TABLE IF NOT EXISTS tree_contributors (
  id TEXT PRIMARY KEY,
  tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  payment_platform TEXT NOT NULL DEFAULT 'gcash',
  qr_image_url TEXT NOT NULL,
  qr_border_style TEXT NOT NULL DEFAULT 'golden-wreath',
  gift_style TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'approved',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(tree_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_tree_contributors_tree_status ON tree_contributors(tree_id, status);

CREATE TABLE IF NOT EXISTS tree_wishes (
  id TEXT PRIMARY KEY,
  tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  visitor_name TEXT NOT NULL,
  message TEXT NOT NULL,
  reaction TEXT NOT NULL DEFAULT 'merry-christmas',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_tree_wishes_tree_id ON tree_wishes(tree_id, created_at DESC);

CREATE TABLE IF NOT EXISTS christmas_messages (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'warm',
  is_active INTEGER NOT NULL DEFAULT 1
);

INSERT OR IGNORE INTO christmas_messages (id, content, category) VALUES
  ('msg-1', 'May your Christmas sparkle with moments of love, laughter, and goodwill. Thank you for being a gift in my life!', 'warm'),
  ('msg-2', 'Wishing you a season filled with warm lights, cozy nights, and endless blessings. Merry Christmas!', 'warm'),
  ('msg-3', 'No matter how big or small, every gift carries a piece of Christmas magic. Wishing you joy all year round!', 'magical'),
  ('msg-4', 'May the glow of this Christmas tree bring peace, warmth, and wonderful surprises to your home.', 'magical'),
  ('msg-5', 'Sending you golden wishes, heartfelt gratitude, and a whole lot of holiday cheer. Merry Christmas!', 'gratitude'),
  ('msg-6', 'Here''s to twinkling lights, joyful hearts, and cherished memories. May your holidays be truly magical!', 'joyful'),
  ('msg-7', 'May your days be merry, your heart be light, and your New Year shine bright!', 'classic'),
  ('msg-8', 'Thank you for sharing the spirit of giving this Christmas. Wishing you abundant blessings ahead!', 'gratitude'),
  ('msg-9', 'Underneath the Christmas lights, may you find peace, laughter, and everything that makes your heart smile.', 'warm'),
  ('msg-10', 'A little Christmas magic goes a long way—may your season overflow with warmth and happiness!', 'magical');
