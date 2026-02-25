package com.bookmyshow.service;

import com.bookmyshow.entity.SnackReward;
import com.bookmyshow.entity.RewardStatus;
import com.bookmyshow.repository.SnackRewardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RewardExpiryScheduler {

    @Autowired
    private SnackRewardRepository snackRewardRepository;

    /**
     * ✅ Scheduled task to mark expired points as EXPIRED status
     * Runs every minute to ensure timely expiry marking
     * This prevents expired points from being used in order placements
     */
    @Scheduled(fixedDelay = 60000)  // Run every 60 seconds (60,000 milliseconds)
    @Transactional
    public void markExpiredPointsTask() {
        try {
            System.out.println("🗑️ [" + LocalDateTime.now() + "] Starting scheduled expiry marking task...");

            // Find all ACTIVE rewards that have expired
            List<SnackReward> expiredRewards = snackRewardRepository.findAllExpiredActiveRewards();

            if (expiredRewards.isEmpty()) {
                System.out.println("✅ No expired rewards to mark");
                return;
            }

            System.out.println("   Found " + expiredRewards.size() + " expired rewards to mark as EXPIRED");

            int markedCount = 0;
            for (SnackReward reward : expiredRewards) {
                if (reward.getStatus() == RewardStatus.ACTIVE && LocalDateTime.now().isAfter(reward.getExpiresAt())) {
                    reward.setStatus(RewardStatus.EXPIRED);
                    snackRewardRepository.save(reward);
                    markedCount++;
                    System.out.println("     ✓ Marked Reward ID: " + reward.getId() + " (User: " + reward.getUserId() + ") as EXPIRED");
                }
            }

            System.out.println("✅ Expiry marking task completed! Marked " + markedCount + " rewards as EXPIRED");

        } catch (Exception e) {
            System.out.println("❌ Error during expiry marking task: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * ✅ Optional: Cleanup method that can be called manually or via a separate API endpoint
     * Marks ALL expired active rewards as EXPIRED
     */
    @Transactional
    public int markAllExpiredRewards() {
        System.out.println("🗑️ Manual expiry marking started...");

        List<SnackReward> expiredRewards = snackRewardRepository.findAllExpiredActiveRewards();
        System.out.println("   Found " + expiredRewards.size() + " expired rewards");

        int count = 0;
        for (SnackReward reward : expiredRewards) {
            if (reward.getStatus() == RewardStatus.ACTIVE) {
                reward.setStatus(RewardStatus.EXPIRED);
                snackRewardRepository.save(reward);
                count++;
            }
        }

        System.out.println("✅ Manual expiry marking completed! Marked " + count + " rewards");
        return count;
    }

    /**
     * ✅ Optional: Get expiry statistics across all users
     */
    public void logExpiryStatistics() {
        System.out.println("\n📊 === REWARD EXPIRY STATISTICS ===");

        List<SnackReward> expiredRewards = snackRewardRepository.findAllExpiredActiveRewards();
        System.out.println("   Expired ACTIVE rewards: " + expiredRewards.size());

        for (SnackReward reward : expiredRewards.stream().limit(5).toList()) {
            System.out.println("     - Reward ID: " + reward.getId() +
                    " | User: " + reward.getUserId() +
                    " | Points: " + reward.getPoints() +
                    " | Expired at: " + reward.getExpiresAt());
        }

        if (expiredRewards.size() > 5) {
            System.out.println("     ... and " + (expiredRewards.size() - 5) + " more");
        }

        System.out.println("👉 Tip: Run markAllExpiredRewards() to mark all expired rewards as EXPIRED");
    }
}
