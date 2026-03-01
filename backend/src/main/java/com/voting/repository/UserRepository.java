package com.voting.repository;

import com.voting.entity.Role;
import com.voting.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByMobile(String mobile);

    boolean existsByEmail(String email);

    boolean existsByMobile(String mobile);

    List<User> findByRoleAndApproved(Role role, Boolean approved);

    List<User> findByRole(Role role);

    Optional<User> findByEmailVerificationToken(String token);
}
