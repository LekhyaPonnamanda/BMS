package com.bookmyshow.entity;

/**
 * Enum representing the status of a reward point entry.
 * 
 * ACTIVE - Points are available for use and have not expired
 * USED - Points have been deducted and used for an order
 * EXPIRED - Points have exceeded their expiry time (15 minutes after creation)
 */
public enum RewardStatus {
    ACTIVE,    // Points available for use
    USED,      // Points have been deducted for an order
    EXPIRED    // Points have expired (older than 15 minutes)
}
