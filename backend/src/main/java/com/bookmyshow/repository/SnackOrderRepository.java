package com.bookmyshow.repository;

import com.bookmyshow.entity.SnackOrder;
import com.bookmyshow.entity.DeliveryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SnackOrderRepository extends JpaRepository<SnackOrder, Long> {
    List<SnackOrder> findByUserId(String userId);
    List<SnackOrder> findByDeliveryStatus(DeliveryStatus status);
    List<SnackOrder> findByUserIdAndDeliveryStatus(String userId, DeliveryStatus status);
    List<SnackOrder> findByDeliveryPersonnelId(Long deliveryPersonnelId);
}
