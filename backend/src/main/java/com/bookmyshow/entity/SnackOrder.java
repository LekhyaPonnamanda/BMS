package com.bookmyshow.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "snack_orders")
public class SnackOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private Long bookingId;

    @ManyToOne
    @JoinColumn(name = "show_id")
    private Show show;

    @Column(nullable = false)
    private int totalAmount;

    @Column(nullable = false)
    private int pointsUsed;

    @Column(nullable = false)
    private int moneyPaid;

    @Column(nullable = false)
    private LocalDateTime orderTime;

    // 🎫 Delivery Tracking Fields
    @Column(length = 500)
    private String seatNumbers; // e.g., "A1, A2, B5" - formatted seat numbers

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeliveryStatus deliveryStatus = DeliveryStatus.PENDING;

    @ManyToOne
    @JoinColumn(name = "delivery_personnel_id")
    private DeliveryPersonnel deliveryPersonnel;

    @Column(name = "estimated_delivery_time")
    private LocalDateTime estimatedDeliveryTime;

    @Column(name = "actual_delivery_time")
    private LocalDateTime actualDeliveryTime;

    @Column(length = 500)
    private String deliveryNotes;

    // 📽️ Delivery Timing Preferences
    @Column(length = 50)
    private String deliveryTimingPreference; // before-movie, during-movie, after-movie

    @Column(length = 100)
    private String deliveryWindow; // e.g., "7:30 PM - 7:45 PM"

    @OneToMany(mappedBy = "snackOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<SnackOrderItem> items;


    public SnackOrder() {}

    // ✅ GETTERS & SETTERS

    public Long getId() {
        return id;
    }

    public String getUserId() {
        return userId;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public Show getShow() {
        return show;
    }

    public void setShow(Show show) {
        this.show = show;
    }

    public int getTotalAmount() {
        return totalAmount;
    }

    public int getPointsUsed() {
        return pointsUsed;
    }

    public int getMoneyPaid() {
        return moneyPaid;
    }

    public LocalDateTime getOrderTime() {
        return orderTime;
    }

    public List<SnackOrderItem> getItems() {
        return items;
    }

    public String getSeatNumbers() {
        return seatNumbers;
    }

    public void setSeatNumbers(String seatNumbers) {
        this.seatNumbers = seatNumbers;
    }

    public DeliveryStatus getDeliveryStatus() {
        return deliveryStatus;
    }

    public void setDeliveryStatus(DeliveryStatus deliveryStatus) {
        this.deliveryStatus = deliveryStatus;
    }

    public DeliveryPersonnel getDeliveryPersonnel() {
        return deliveryPersonnel;
    }

    public void setDeliveryPersonnel(DeliveryPersonnel deliveryPersonnel) {
        this.deliveryPersonnel = deliveryPersonnel;
    }

    public LocalDateTime getEstimatedDeliveryTime() {
        return estimatedDeliveryTime;
    }

    public void setEstimatedDeliveryTime(LocalDateTime estimatedDeliveryTime) {
        this.estimatedDeliveryTime = estimatedDeliveryTime;
    }

    public LocalDateTime getActualDeliveryTime() {
        return actualDeliveryTime;
    }

    public void setActualDeliveryTime(LocalDateTime actualDeliveryTime) {
        this.actualDeliveryTime = actualDeliveryTime;
    }

    public String getDeliveryNotes() {
        return deliveryNotes;
    }

    public void setDeliveryNotes(String deliveryNotes) {
        this.deliveryNotes = deliveryNotes;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public void setTotalAmount(int totalAmount) {
        this.totalAmount = totalAmount;
    }

    public void setPointsUsed(int pointsUsed) {
        this.pointsUsed = pointsUsed;
    }

    public void setMoneyPaid(int moneyPaid) {
        this.moneyPaid = moneyPaid;
    }

    public void setOrderTime(LocalDateTime orderTime) {
        this.orderTime = orderTime;
    }

    public void setItems(List<SnackOrderItem> items) {
        this.items = items;
    }

    // 📽️ Delivery Timing Preference Getters & Setters
    public String getDeliveryTimingPreference() {
        return deliveryTimingPreference;
    }

    public void setDeliveryTimingPreference(String deliveryTimingPreference) {
        this.deliveryTimingPreference = deliveryTimingPreference;
    }

    public String getDeliveryWindow() {
        return deliveryWindow;
    }

    public void setDeliveryWindow(String deliveryWindow) {
        this.deliveryWindow = deliveryWindow;
    }
}
