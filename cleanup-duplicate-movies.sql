-- ============================================================================
-- SCRIPT: Cleanup Duplicate Movies in BookMyShow Database
-- ============================================================================
-- PURPOSE: Remove duplicate movie records while keeping one record per 
--          (name, language) combination. This script must be run BEFORE
--          the application restart to ensure the unique constraint applies.
--
-- SAFETY: This script is designed to be idempotent and safe to run multiple times.
-- ============================================================================

USE bookmyshow;

-- Disable foreign key checks to safely delete dependent records
SET FOREIGN_KEY_CHECKS=0;

-- Step 1: Identify duplicates and keep the one with lowest ID
-- This query shows which records will be deleted
SELECT 
    m1.id,
    m1.name,
    m1.language,
    m1.genre,
    m1.duration,
    GROUP_CONCAT(m2.id) as duplicate_ids
FROM movies m1
INNER JOIN movies m2 
    ON m1.name = m2.name 
    AND m1.language = m2.language 
    AND m1.id < m2.id
GROUP BY m1.name, m1.language
ORDER BY m1.name, m1.language;

-- Step 2: Find duplicate IDs to delete (keep the lowest ID for each name+language combo)
CREATE TEMPORARY TABLE TMP_DUPLICATE_IDS AS
SELECT m2.id as id_to_delete
FROM movies m1
INNER JOIN movies m2 
    ON m1.name = m2.name 
    AND m1.language = m2.language 
    AND m1.id < m2.id;

-- Step 3: Delete show_seats records that reference shows from duplicate movies
DELETE FROM show_seats 
WHERE show_id IN (
    SELECT s.id FROM shows s 
    WHERE s.movie_id IN (SELECT id_to_delete FROM TMP_DUPLICATE_IDS)
);

-- Step 4: Delete shows that reference duplicate movies
DELETE FROM shows
WHERE movie_id IN (SELECT id_to_delete FROM TMP_DUPLICATE_IDS);

-- Step 5: Delete duplicate movie records (keeping the first one by ID)
DELETE FROM movies
WHERE id IN (SELECT id_to_delete FROM TMP_DUPLICATE_IDS);

-- Step 6: Drop the temporary table
DROP TEMPORARY TABLE TMP_DUPLICATE_IDS;

-- Step 7: Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS=1;

-- Step 8: Verify the cleanup by checking for remaining duplicates
-- This should return 0 rows if cleanup was successful
SELECT 
    name,
    language,
    COUNT(*) as count
FROM movies
GROUP BY name, language
HAVING COUNT(*) > 1;

-- SUCCESS MESSAGE
SELECT 'Duplicate movies cleanup completed successfully!' as status;
