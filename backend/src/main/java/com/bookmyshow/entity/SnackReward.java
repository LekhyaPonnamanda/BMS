package com.bookmyshow.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
public class SnackReward {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private int points;

    @Column(nullable = true)
    private Integer remainingPoints;

    @Column(nullable = false)
    private LocalDateTime earnedAt;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardStatus status = RewardStatus.ACTIVE;

    public SnackReward() {}

    public SnackReward(String userId, int points, LocalDateTime earnedAt, LocalDateTime expiresAt) {
        this.userId = userId;
        this.points = points;
        this.remainingPoints = points;
        this.earnedAt = earnedAt;
        this.expiresAt = expiresAt;
        this.status = RewardStatus.ACTIVE;
    }

    public Long getId() { return id; }
    public String getUserId() { return userId; }
    public int getPoints() { return points; }
    public Integer getRemainingPoints() { return remainingPoints; }
    public LocalDateTime getEarnedAt() { return earnedAt; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public RewardStatus getStatus() { return status; }

    public void setId(Long id) { this.id = id; }
    public void setUserId(String userId) { this.userId = userId; }
    public void setPoints(int points) { this.points = points; }
    public void setRemainingPoints(Integer remainingPoints) { this.remainingPoints = remainingPoints; }
    public void setEarnedAt(LocalDateTime earnedAt) { this.earnedAt = earnedAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    public void setStatus(RewardStatus status) { this.status = status; }
}
