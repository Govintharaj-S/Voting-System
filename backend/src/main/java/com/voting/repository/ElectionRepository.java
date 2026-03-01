package com.voting.repository;

import com.voting.entity.Election;
import com.voting.entity.ElectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ElectionRepository extends JpaRepository<Election, Long> {

    Optional<Election> findByStatus(ElectionStatus status);

    List<Election> findByStatusOrderByStartTimeDesc(ElectionStatus status);

    List<Election> findAllByOrderByStartTimeDesc();
}
