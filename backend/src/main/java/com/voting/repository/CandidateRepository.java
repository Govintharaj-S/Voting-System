package com.voting.repository;

import com.voting.entity.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, Long> {

    Optional<Candidate> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    List<Candidate> findByApproved(Boolean approved);

    @Query("SELECT c FROM Candidate c JOIN FETCH c.user WHERE c.approved = true")
    List<Candidate> findAllApprovedWithUser();
}
