DELETE FROM snack;

INSERT INTO snack (name, price, image_url) VALUES
('Popcorn Salted', 150, 'https://cdn.create.vista.com/api/media/small/633960860/stock-vector-striped-paper-box-popcorn-isolated-white-background-realistic-mock-white'),
('Popcorn Butter', 170, 'https://images.unsplash.com/photo-1578849278619-e73505e9610f'),
('Chips', 190, 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087'),
('Coke', 120, 'images/coke.jpg'),
('Pepsi', 120, 'images/pepsi.jpg'),
('Sprite', 120, 'https://c8.alamy.com/comp/2RYH2N0/carbonated-sprite-soft-drink-logo-sprite-drinks-icon-top-drink-company-brand-logo-on-transparent-background-2RYH2N0.jpg'),
('Water Bottle', 60, 'images/water_bottle.jpg'),
('Cold Coffee', 150, 'images/cold_coffee.jpg'),
('Nachos', 200, 'images/nachos.jpg'),
('French Fries', 160, 'images/french_fries.jpg'),
('Burger', 220, 'images/burger.jpg'),
('Veg Sandwich', 140, 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcSQT8jlwwZWJExEX4WubyVGMXjZF1S55DmqdTuqeGPYKNZGHQgn0PN1hMAo9Ee7poxpHyamyRL1cN5wxcnLgrs7FGD6BT66'),
('Hot Dog', 180, 'images/hot_dog.jpg'),
('Popcorn + Coke Combo', 250, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSN0aTiqN_R5PQNiwIjSJUDErLNwiw_Nu03qQ&s'),
('Nachos + Pepsi Combo', 260, 'https://images.deliveryhero.io/image/menu-import-gateway-prd/regions/ME/chains/HS-MUV/e8313e1d2e971bdba948ded4fc28c4be.png?width=1440&quality=75&webp=true'),
('Ice Cream', 130, 'images/ice_cream.png'),
('Strawberry Shake', 140, 'images/strawberry_shake.png'),
('Veggie Wrap', 180, 'images/veggie_wrap.png');




-- Insert Movies
INSERT IGNORE INTO movies (name, language, genre, duration, poster_url) VALUES

-- TELUGU
('RRR', 'TELUGU', 'Action', 182, 'images/RRR_Poster.jpg'),
('Pushpa 2', 'TELUGU', 'Action', 170, 'images/pushpa2_poster.jpg'),
('Guntur Kaaram', 'TELUGU', 'Action', 158, 'images/guntur_kaaram_poster.jpg'),
('Hi Nanna', 'TELUGU', 'Drama', 155, 'images/hi_nanna_poster.jpg'),

-- HINDI
('Jawan', 'HINDI', 'Action', 169, 'images/jawan_poster.jpg'),
('Animal', 'HINDI', 'Action', 201, 'images/animal_poster.jpg'),
('Dunki', 'HINDI', 'Comedy', 161, 'images/dunki_poster.jpg'),
('Stree 2', 'HINDI', 'Comedy', 140, 'images/stree2_poster.jpg'),

-- KANNADA
('KGF Chapter 2', 'KANNADA', 'Action', 168, 'images/kgf2_poster.webp'),
('Kantara', 'KANNADA', 'Drama', 148, 'images/kantara_poster.jpg'),
('Sapta Sagaradaache Ello', 'KANNADA', 'Drama', 150, 'images/sapta_poster.jpg'),
('Ghost', 'KANNADA', 'Action', 160, 'images/ghost_poster.jpg'),
('Kabzaa', 'KANNADA', 'Action', 134, 'images/kabzaa_poster.jpg'),

-- TAMIL
('Leo', 'TAMIL', 'Action', 164, 'images/leo_poster.jpg'),
('Jailer', 'TAMIL', 'Action', 168, 'images/jailer_poster.jpg'),
('Vikram', 'TAMIL', 'Action', 174, 'images/vikram_poster.jpg'),
('Indian 2', 'TAMIL', 'Action', 180, 'images/indian_poster.jpg'),
('Thunivu', 'TAMIL', 'Action', 145, 'images/thunivu_poster.jpg'),

-- ENGLISH
('Oppenheimer', 'ENGLISH', 'Drama', 180, 'images/oppen_poster.jpg'),
('Barbie', 'ENGLISH', 'Comedy', 114, 'images/Barbie_poster.webp'),
('Dune Part Two', 'ENGLISH', 'Sci-Fi', 166, 'images/dune_poster.jpg'),
('Deadpool 3', 'ENGLISH', 'Action', 130, 'images/dead_poster.jpg'),
('Inside Out 2', 'ENGLISH', 'Animation', 100, 'images/inside_poster.jpg');

-- Insert Theatres
INSERT INTO theatres (name, city) VALUES
('PVR Cinemas', 'Hyderabad'),
('INOX', 'Hyderabad'),
('Cinepolis', 'Hyderabad'),
('PVR Cinemas', 'Bangalore'),
('INOX', 'Bangalore'),
('Cinepolis', 'Bangalore'),
('PVR Cinemas', 'Chennai'),
('INOX', 'Chennai'),
('Cinepolis', 'Chennai');

-- Insert Shows (using movie and theatre IDs)
-- Note: These IDs will be auto-generated, so adjust based on actual IDs
-- For Hyderabad



INSERT INTO shows (movie_id, theatre_id, show_time, available_seats)
SELECT 
    m.id,
    t.id,
    DATE_ADD(DATE_ADD('2026-02-23 09:30:00', INTERVAL d.day DAY), INTERVAL s.slot HOUR),
    FLOOR(80 + RAND()*50)
FROM movies m
JOIN theatres t
JOIN (
    SELECT 0 AS day
    UNION ALL SELECT 1
    UNION ALL SELECT 2
    UNION ALL SELECT 3
    UNION ALL SELECT 4
) d
JOIN (
    SELECT 0 AS slot
    UNION ALL SELECT 3
    UNION ALL SELECT 7
    UNION ALL SELECT 11
    UNION ALL SELECT 14
) s;



-- Insert 50 seats per theatre: 5 rows (A-E) x 10 seats each
INSERT IGNORE INTO seats (theatre_id, row_label, seat_number, seat_type, is_active)
SELECT
    t.id AS theatre_id,
    r.row_label,
    n.seat_number,
    CASE
        WHEN r.row_label IN ('A', 'B') THEN 'VIP'
        WHEN r.row_label IN ('C', 'D') THEN 'PREMIUM'
        ELSE 'REGULAR'
    END AS seat_type,
    TRUE AS is_active
FROM theatres t
CROSS JOIN (
    SELECT 'A' AS row_label
    UNION ALL SELECT 'B'
    UNION ALL SELECT 'C'
    UNION ALL SELECT 'D'
    UNION ALL SELECT 'E'
) r
CROSS JOIN (
    SELECT 1 AS seat_number
    UNION ALL SELECT 2
    UNION ALL SELECT 3
    UNION ALL SELECT 4
    UNION ALL SELECT 5
    UNION ALL SELECT 6
    UNION ALL SELECT 7
    UNION ALL SELECT 8
    UNION ALL SELECT 9
    UNION ALL SELECT 10
) n;
