-- Snacks Ordering & Delivery System Migration
-- This file contains the SQL schema for the complete snacks ordering system with real-time delivery tracking

-- ============================================
-- 0. SNACK_REWARD TABLE (Rewards System)
-- ============================================
CREATE TABLE IF NOT EXISTS snack_reward (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    points INT NOT NULL,
    remaining_points INT NOT NULL,
    earned_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_earned_at (earned_at),
    INDEX idx_expires_at (expires_at),
    INDEX idx_user_expires (user_id, expires_at)
);

-- ============================================
-- 1. DELIVERY_PERSONNEL TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS delivery_personnel (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(10) NOT NULL UNIQUE,
    theatre_id BIGINT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (theatre_id) REFERENCES theatres(id) ON DELETE CASCADE,
    INDEX idx_theatre_active (theatre_id, is_active)
);

-- ============================================
-- 2. SNACK_ORDERS TABLE (Enhanced)
-- ============================================
-- Add new columns to existing snack_orders table if upgrading
ALTER TABLE snack_orders 
ADD COLUMN IF NOT EXISTS show_id BIGINT,
ADD COLUMN IF NOT EXISTS seat_numbers VARCHAR(500),
ADD COLUMN IF NOT EXISTS delivery_status VARCHAR(20) DEFAULT 'PENDING',
ADD COLUMN IF NOT EXISTS delivery_personnel_id BIGINT,
ADD COLUMN IF NOT EXISTS estimated_delivery_time DATETIME,
ADD COLUMN IF NOT EXISTS actual_delivery_time DATETIME,
ADD COLUMN IF NOT EXISTS delivery_notes VARCHAR(500),
ADD COLUMN IF NOT EXISTS delivery_timing_preference VARCHAR(50),
ADD COLUMN IF NOT EXISTS delivery_window VARCHAR(100),
ADD FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE SET NULL,
ADD FOREIGN KEY (delivery_personnel_id) REFERENCES delivery_personnel(id) ON DELETE SET NULL,
ADD INDEX idx_delivery_status (delivery_status),
ADD INDEX idx_user_id (user_id),
ADD INDEX idx_delivery_personnel (delivery_personnel_id),
ADD INDEX idx_delivery_timing (delivery_timing_preference);

-- ============================================
-- 3. SAMPLE DATA - Delivery Personnel Setup
-- ============================================
-- Insert sample delivery personnel for each theatre
INSERT IGNORE INTO delivery_personnel (name, phone_number, theatre_id, is_active)
SELECT 
    CONCAT('Delivery Agent ', FLOOR(RAND() * 1000)),
    CONCAT('98', LPAD(FLOOR(RAND() * 10000000), 8, '0')),
    id,
    TRUE
FROM theatres
LIMIT 3;

-- If you need more personnel, insert additional ones:
-- INSERT INTO delivery_personnel (name, phone_number, theatre_id, is_active) 
-- VALUES ('Agent Name', '9876543210', 1, TRUE);

-- ============================================
-- 4. INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_snack_orders_user_status ON snack_orders(user_id, delivery_status);
CREATE INDEX idx_snack_orders_booking ON snack_orders(booking_id);
CREATE INDEX idx_delivery_personnel_theatre ON delivery_personnel(theatre_id);

-- ============================================
-- 5. VIEW FOR ACTIVE DELIVERY ORDERS
-- ============================================
CREATE OR REPLACE VIEW active_delivery_orders AS
SELECT 
    so.id,
    so.user_id,
    so.booking_id,
    so.seat_numbers,
    so.total_amount,
    so.points_used,
    so.money_paid,
    so.delivery_status,
    dp.name as delivery_person_name,
    dp.phone_number as delivery_person_phone,
    s.show_time,
    m.name as movie_name,
    t.name as theatre_name,
    so.estimated_delivery_time,
    so.order_time
FROM snack_orders so
LEFT JOIN delivery_personnel dp ON so.delivery_personnel_id = dp.id
LEFT JOIN shows s ON so.show_id = s.id
LEFT JOIN movies m ON s.movie_id = m.id
LEFT JOIN theatres t ON s.theatre_id = t.id
WHERE so.delivery_status IN ('PENDING', 'ASSIGNED', 'IN_TRANSIT');

-- ============================================
-- 6. DELIVERY STATUS ENUM VALUES
-- ============================================
-- PENDING: Order placed, waiting for assignment
-- ASSIGNED: Delivery personnel assigned
-- IN_TRANSIT: On the way to customer's seat
-- DELIVERED: Successfully delivered
-- CANCELLED: Order cancelled by customer
-- FAILED: Delivery failed

-- ============================================
-- 7. QUERIES FOR COMMON OPERATIONS
-- ============================================

-- Get all active orders for a specific theatre
SELECT 
    so.id,
    so.user_id,
    so.seat_numbers,
    so.delivery_status,
    dp.name,
    dp.phone_number,
    m.name as movie,
    so.order_time
FROM snack_orders so
LEFT JOIN delivery_personnel dp ON so.delivery_personnel_id = dp.id
LEFT JOIN shows s ON so.show_id = s.id
LEFT JOIN movies m ON s.movie_id = m.id
WHERE s.theatre_id = ? AND so.delivery_status != 'DELIVERED'
ORDER BY so.order_time ASC;

-- Get delivery personnel workload
SELECT 
    dp.id,
    dp.name,
    dp.phone_number,
    COUNT(so.id) as pending_deliveries
FROM delivery_personnel dp
LEFT JOIN snack_orders so ON dp.id = so.delivery_personnel_id 
    AND so.delivery_status IN ('ASSIGNED', 'IN_TRANSIT')
WHERE dp.theatre_id = ? AND dp.is_active = TRUE
GROUP BY dp.id
ORDER BY pending_deliveries ASC;

-- Get order history for a user
SELECT 
    so.id,
    m.name as movie,
    so.seat_numbers,
    so.total_amount,
    so.delivery_status,
    so.order_time,
    so.actual_delivery_time
FROM snack_orders so
LEFT JOIN shows s ON so.show_id = s.id
LEFT JOIN movies m ON s.movie_id = m.id
WHERE so.user_id = ?
ORDER BY so.order_time DESC;

-- ============================================
-- 8. MAINTENANCE QUERIES
-- ============================================

-- Update stale pending orders to failed (after 1 hour)
UPDATE snack_orders 
SET delivery_status = 'FAILED'
WHERE delivery_status = 'PENDING' 
AND order_time < DATE_SUB(NOW(), INTERVAL 1 HOUR);

-- Get summary statistics
SELECT 
    DATE(order_time) as date,
    COUNT(*) as total_orders,
    SUM(total_amount) as total_revenue,
    SUM(points_used) as total_points_used,
    SUM(money_paid) as total_cash,
    SUM(CASE WHEN delivery_status = 'DELIVERED' THEN 1 ELSE 0 END) as delivered_orders
FROM snack_orders
GROUP BY DATE(order_time)
ORDER BY date DESC;
