package com.bookmyshow.repository;

import com.bookmyshow.entity.DeliveryPersonnel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DeliveryPersonnelRepository extends JpaRepository<DeliveryPersonnel, Long> {
    List<DeliveryPersonnel> findByTheatreIdAndIsActiveTrue(Long theatreId);
    List<DeliveryPersonnel> findByIsActiveTrue();
}
