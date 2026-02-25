package com.bookmyshow.entity;

public enum DeliveryStatus {
    PENDING("Order placed, waiting for delivery personnel"),
    ASSIGNED("Delivery personnel assigned"),
    IN_TRANSIT("On the way to your seat"),
    DELIVERED("Delivered to your seat"),
    CANCELLED("Order cancelled"),
    FAILED("Delivery failed");

    private final String description;

    DeliveryStatus(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
