package com.bookmyshow.service;

import com.bookmyshow.entity.SnackReward;
import com.bookmyshow.entity.RewardStatus;
import com.bookmyshow.repository.SnackRewardRepository;
import com.bookmyshow.repository.BookingRepository;
import com.bookmyshow.entity.Booking;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class SnackRewardService {

    @Autowired
    private SnackRewardRepository snackRewardRepository;

    @Autowired
    private BookingRepository bookingRepository;

    private static final int REWARD_POINTS_IMMEDIATE = 100;  // Points awarded immediately after successful booking
    
    // 15-minute expiry: points expire exactly 15 minutes after creation
    private static final int REWARD_VALIDITY_MINUTES = 15;

    /**
     * ✅ Get total ACTIVE (non-expired) points available for a user
     * Only counts ACTIVE status points that haven't expired
     */
    public int getActivePoints(String userId) {
        Integer points = snackRewardRepository
                .sumActivePointsByUserId(userId, LocalDateTime.now());
        int activePoints = points != null ? points : 0;
        System.out.println("🪙 getActivePoints for userId: " + userId + " = " + activePoints);
        return activePoints;
    }

    /**
     * ✅ Award points IMMEDIATELY after successful booking
     * No minimum booking requirement - every successful booking gets points
     * Points expire exactly 15 minutes after creation
     * @param userId The user ID
     * @param bookingId The booking ID
     */
    @Transactional
    public SnackReward awardPointsForSuccessfulBooking(String userId, Long bookingId) {
        if (userId == null || userId.isBlank()) {
            throw new IllegalArgumentException("User ID cannot be null or empty");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(REWARD_VALIDITY_MINUTES);

        System.out.println("🎉 Awarding " + REWARD_POINTS_IMMEDIATE + " points to userId: " + userId + " for booking: " + bookingId);
        System.out.println("   Created at: " + now + " | Expires at: " + expiresAt);

        SnackReward reward = new SnackReward(
                userId,
                REWARD_POINTS_IMMEDIATE,
                now,
                expiresAt
        );
        reward.setStatus(RewardStatus.ACTIVE);
        reward.setRemainingPoints(REWARD_POINTS_IMMEDIATE);

        SnackReward savedReward = snackRewardRepository.save(reward);
        System.out.println("✅ Reward saved successfully. Reward ID: " + savedReward.getId());

        return savedReward;
    }

    /**
     * ✅ List all ACTIVE rewards (not expired)
     */
    public List<SnackReward> getActiveRewards(String userId) {
        return snackRewardRepository
                .findByUserIdAndExpiresAtAfter(userId, LocalDateTime.now());
    }

    /**
     * ✅ DEDUCT POINTS using FIFO logic (oldest points first)
     * Marks points as USED when deducted
     * Throws exception if insufficient points (transaction will rollback)
     * 
     * @param userId The user ID
     * @param pointsToUse Number of points to deduct
     * @return A map containing deduction details including reward IDs affected
     */
    @Transactional
    public Map<String, Object> deductPointsWithTracking(String userId, int pointsToUse) {
        System.out.println("💳 Starting points deduction for userId: " + userId + ", PointsToUse: " + pointsToUse);

        // Validate available points first
        Integer availablePoints = snackRewardRepository.getAvailablePoints(userId);
        if (availablePoints == null || availablePoints < pointsToUse) {
            String errorMsg = "❌ Insufficient reward points. Available: " + availablePoints + ", Requested: " + pointsToUse;
            System.out.println(errorMsg);
            throw new RuntimeException(errorMsg);
        }

        System.out.println("✅ Available points: " + availablePoints + " (sufficient for deduction)");

        // Get valid rewards ordered by earned date (FIFO - oldest first)
        List<SnackReward> rewards = snackRewardRepository.findValidRewards(userId);
        System.out.println("📊 Found " + rewards.size() + " valid rewards for FIFO deduction");

        Map<String, Object> deductionDetails = new HashMap<>();
        deductionDetails.put("userId", userId);
        deductionDetails.put("totalPointsRequested", pointsToUse);
        deductionDetails.put("rewardsAffected", new HashMap<>());

        int remainingToDeduct = pointsToUse;

        for (SnackReward reward : rewards) {
            if (remainingToDeduct <= 0) break;

            int rewardBalance = reward.getRemainingPoints() != null ? reward.getRemainingPoints() : reward.getPoints();

            // Initialize remainingPoints if NULL (for backward compatibility)
            if (reward.getRemainingPoints() == null) {
                reward.setRemainingPoints(reward.getPoints());
                System.out.println("   Initializing Reward ID: " + reward.getId() + " | remainingPoints = points (" + reward.getPoints() + ")");
            }

            System.out.println("   Processing Reward ID: " + reward.getId() +
                    " | Original: " + reward.getPoints() +
                    " | Remaining: " + rewardBalance +
                    " | Status: " + reward.getStatus() +
                    " | EarnedAt: " + reward.getEarnedAt());

            int pointsDeductedFromThisReward;

            if (rewardBalance >= remainingToDeduct) {
                // This reward has enough points
                pointsDeductedFromThisReward = remainingToDeduct;
                reward.setRemainingPoints(rewardBalance - remainingToDeduct);
                reward.setStatus(RewardStatus.USED);
                System.out.println("     ✓ Deducted " + remainingToDeduct + " points. New remaining: " + reward.getRemainingPoints());
                remainingToDeduct = 0;
            } else {
                // Use all remaining points from this reward and move to next
                pointsDeductedFromThisReward = rewardBalance;
                remainingToDeduct -= rewardBalance;
                reward.setRemainingPoints(0);
                reward.setStatus(RewardStatus.USED);
                System.out.println("     ✓ Depleted reward. Deducted " + rewardBalance + " points. Remaining to deduct: " + remainingToDeduct);
            }

            // Save the updated reward
            snackRewardRepository.save(reward);
            System.out.println("     💾 Saved Reward ID: " + reward.getId() + " with status: " + reward.getStatus() + ", remainingPoints: " + reward.getRemainingPoints());

            // Track this reward in deduction details
            Map<String, Object> rewardDetails = new HashMap<>();
            rewardDetails.put("pointsDeducted", pointsDeductedFromThisReward);
            rewardDetails.put("remainingAfterDeduction", reward.getRemainingPoints());
            rewardDetails.put("status", reward.getStatus());
            ((Map<String, Object>) deductionDetails.get("rewardsAffected")).put(reward.getId().toString(), rewardDetails);
        }

        deductionDetails.put("totalPointsDeducted", pointsToUse);
        System.out.println("✅ Points deduction completed successfully!");
        System.out.println("   Total deducted: " + pointsToUse + " points");

        return deductionDetails;
    }

    /**
     * ✅ LEGACY deduction method (without tracking) for backward compatibility
     * Marks points as USED when deducted
     */
    @Transactional
    public void deductPoints(String userId, int pointsToUse) {
        deductPointsWithTracking(userId, pointsToUse);
    }

    /**
     * ✅ ROLLBACK deducted points in case of order failure
     * Changes status from USED back to ACTIVE for the affected rewards
     * This should be called if order placement fails after point deduction
     * 
     * @param userId The user ID
     * @param deductionDetails The map returned by deductPointsWithTracking
     */
    @Transactional
    public void rollbackPointDeduction(String userId, Map<String, Object> deductionDetails) {
        System.out.println("🔄 Rolling back point deduction for userId: " + userId);

        if (deductionDetails == null || deductionDetails.isEmpty()) {
            System.out.println("⚠️ No deduction details provided for rollback");
            return;
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> rewardsAffected = (Map<String, Object>) deductionDetails.get("rewardsAffected");

        for (String rewardIdStr : rewardsAffected.keySet()) {
            Long rewardId = Long.parseLong(rewardIdStr);
            SnackReward reward = snackRewardRepository.findById(rewardId).orElse(null);

            if (reward == null) {
                System.out.println("⚠️ Reward with ID: " + rewardId + " not found during rollback");
                continue;
            }

            if (reward.getStatus() == RewardStatus.USED) {
                @SuppressWarnings("unchecked")
                Map<String, Object> rewardDetails = (Map<String, Object>) rewardsAffected.get(rewardIdStr);
                Integer pointsDeducted = (Integer) rewardDetails.get("pointsDeducted");

                // Restore points
                reward.setRemainingPoints((reward.getRemainingPoints() != null ? reward.getRemainingPoints() : 0) + pointsDeducted);
                reward.setStatus(RewardStatus.ACTIVE);

                snackRewardRepository.save(reward);
                System.out.println("     ✓ Rolled back Reward ID: " + rewardId + " | Restored " + pointsDeducted + " points | Status set to ACTIVE");
            }
        }

        System.out.println("✅ Rollback completed successfully!");
    }

    /**
     * ✅ Mark points as EXPIRED and update status
     * Called by scheduled task or manually when expiry time is reached
     */
    @Transactional
    public void markExpiredPoints() {
        System.out.println("🗑️ Marking expired points...");

        List<SnackReward> expiredRewards = snackRewardRepository.findAllExpiredActiveRewards();
        System.out.println("   Found " + expiredRewards.size() + " expired rewards to mark");

        for (SnackReward reward : expiredRewards) {
            if (reward.getStatus() == RewardStatus.ACTIVE && LocalDateTime.now().isAfter(reward.getExpiresAt())) {
                reward.setStatus(RewardStatus.EXPIRED);
                snackRewardRepository.save(reward);
                System.out.println("     ✓ Marked Reward ID: " + reward.getId() + " as EXPIRED");
            }
        }

        System.out.println("✅ Expiry marking completed!");
    }

    /**
     * ✅ Get detailed point balance information
     */
    public Map<String, Object> getPointsInfo(String userId) {
        Map<String, Object> info = new HashMap<>();

        int activePoints = getActivePoints(userId);
        List<SnackReward> activeRewards = snackRewardRepository.findValidRewards(userId);

        info.put("totalActivePoints", activePoints);
        info.put("activeRewardsCount", activeRewards.size());
        info.put("rewards", activeRewards);

        System.out.println("📊 Points info for userId: " + userId + " | Active: " + activePoints + " | Rewards: " + activeRewards.size());

        return info;
    }
}
