-- GiftGlow D1 Migration 003: Multi-Occasion Celebration Support
-- Backward-compatible: all existing Christmas trees default to 'christmas'

ALTER TABLE trees ADD COLUMN occasion TEXT NOT NULL DEFAULT 'christmas';
ALTER TABLE trees ADD COLUMN occasion_label TEXT;
