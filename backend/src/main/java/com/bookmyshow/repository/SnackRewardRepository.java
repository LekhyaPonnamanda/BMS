package com.bookmyshow.repository;

import com.bookmyshow.entity.SnackReward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SnackRewardRepository extends JpaRepository<SnackReward, Long> {

    List<SnackReward> findByUserId(String userId);

    List<SnackReward> findByUserIdAndExpiresAtAfter(String userId, LocalDateTime now);

    // ⭐ NON-EXPIRED rewards ordered by earned date (FIFO for deduction)
    List<SnackReward> findByUserIdAndExpiresAtAfterOrderByEarnedAtAsc(
            String userId, LocalDateTime now);

    // ⭐ ordered by expiry (useful when spending oldest first, only non-expired)
    List<SnackReward> findByUserIdAndExpiresAtAfterOrderByExpiresAtAsc(
            String userId, LocalDateTime now);

    // ⭐ ALL rewards ordered by earned date (FIFO for deduction - regardless of expiry)
    List<SnackReward> findByUserIdOrderByEarnedAtAsc(String userId);

    // ⭐ total active points (only non-expired and ACTIVE status)
    @Query("SELECT COALESCE(SUM(s.points), 0) FROM SnackReward s WHERE s.userId = :userId AND s.expiresAt > :now AND s.status = com.bookmyshow.entity.RewardStatus.ACTIVE")
    int sumActivePointsByUserId(@Param("userId") String userId,
                                @Param("now") LocalDateTime now);

    // ✅ Find valid (non-expired, ACTIVE status) rewards with remaining points > 0, ordered by earned date (FIFO)
    @Query("SELECT r FROM SnackReward r " +
           "WHERE r.userId = :userId " +
           "AND r.expiresAt > CURRENT_TIMESTAMP " +
           "AND r.status = com.bookmyshow.entity.RewardStatus.ACTIVE " +
           "AND COALESCE(r.remainingPoints, r.points) > 0 " +
           "ORDER BY r.earnedAt ASC")
    List<SnackReward> findValidRewards(@Param("userId") String userId);

    // ✅ Get total available points (sum of remainingPoints for non-expired ACTIVE rewards, fallback to points if NULL)
    @Query("SELECT COALESCE(SUM(COALESCE(r.remainingPoints, r.points)), 0) FROM SnackReward r " +
           "WHERE r.userId = :userId " +
           "AND r.expiresAt > CURRENT_TIMESTAMP " +
           "AND r.status = com.bookmyshow.entity.RewardStatus.ACTIVE")
    Integer getAvailablePoints(@Param("userId") String userId);

    // ✅ Find ACTIVE and USED rewards (for rollback purposes)
    @Query("SELECT r FROM SnackReward r " +
           "WHERE r.userId = :userId " +
           "AND r.status IN (com.bookmyshow.entity.RewardStatus.ACTIVE, com.bookmyshow.entity.RewardStatus.USED) " +
           "AND r.expiresAt > CURRENT_TIMESTAMP " +
           "ORDER BY r.earnedAt ASC")
    List<SnackReward> findAllUsableRewards(@Param("userId") String userId);

    // ✅ Find EXPIRED rewards for cleanup
    @Query("SELECT r FROM SnackReward r " +
           "WHERE r.userId = :userId " +
           "AND r.expiresAt <= CURRENT_TIMESTAMP " +
           "AND r.status = com.bookmyshow.entity.RewardStatus.ACTIVE")
    List<SnackReward> findExpiredActiveRewards(@Param("userId") String userId);

    // ✅ Find all EXPIRED rewards across all users (for batch cleanup)
    @Query("SELECT r FROM SnackReward r " +
           "WHERE r.expiresAt <= CURRENT_TIMESTAMP " +
           "AND r.status = com.bookmyshow.entity.RewardStatus.ACTIVE")
    List<SnackReward> findAllExpiredActiveRewards();

    // ✅ Get total points in USED status (for rollback scenarios)
    @Query("SELECT COALESCE(SUM(COALESCE(r.remainingPoints, 0)), 0) FROM SnackReward r " +
           "WHERE r.userId = :userId " +
           "AND r.status = com.bookmyshow.entity.RewardStatus.USED " +
           "AND r.expiresAt > CURRENT_TIMESTAMP")
    Integer getUsedPointsBalance(@Param("userId") String userId);
}
