package com.f1afapp.backend.repository;

import com.f1afapp.backend.model.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByFullName(String fullName);

    // Find drivers by partial name (case insensitive)
    @Query("SELECT d FROM Driver d WHERE LOWER(d.fullName) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Driver> findByFullNameContainingIgnoreCase(@Param("name") String name);

    // Find drivers by initials (e.g., 'LH' for Lewis Hamilton)
    @Query("SELECT d FROM Driver d WHERE REPLACE(UPPER(SUBSTRING(d.fullName, 1, 1) || SUBSTRING(d.fullName, LOCATE(' ', d.fullName) + 1, 1)), ' ', '') = :initials")
    List<Driver> findByInitials(@Param("initials") String initials);
}
