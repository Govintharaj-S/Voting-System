package com.voting.service;

import com.voting.dto.CandidateRegisterRequest;
import com.voting.dto.CandidateResponse;
import com.voting.entity.Candidate;
import com.voting.entity.ElectionStatus;
import com.voting.entity.Role;
import com.voting.entity.User;
import com.voting.exception.BadRequestException;
import com.voting.exception.ResourceNotFoundException;
import com.voting.repository.CandidateRepository;
import com.voting.repository.ElectionRepository;
import com.voting.repository.UserRepository;
import com.voting.repository.VoteRepository;
import com.voting.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private final CandidateRepository candidateRepository;
    private final UserRepository userRepository;
    private final ElectionRepository electionRepository;
    private final VoteRepository voteRepository;

    @Transactional
    public CandidateResponse register(CandidateRegisterRequest request) {
        User user = getCurrentUser();
        if (user.getRole() != Role.USER) {
            throw new BadRequestException("Only users can register as candidates");
        }
        if (candidateRepository.existsByUserId(user.getId())) {
            throw new BadRequestException("Already registered as candidate");
        }
        user.setRole(Role.CANDIDATE);
        userRepository.save(user);
        Candidate candidate = Candidate.builder()
                .user(user)
                .partyName(request.getPartyName())
                .manifesto(request.getManifesto())
                .photoUrl(request.getPhotoUrl())
                .approved(false)
                .build();
        candidate = candidateRepository.save(candidate);
        return toResponse(candidate, null);
    }

    public CandidateResponse getStatus() {
        User user = getCurrentUser();
        Candidate candidate = candidateRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate registration not found"));
        Long voteCount = null;
        var endedElections = electionRepository.findByStatusOrderByStartTimeDesc(ElectionStatus.ENDED);
        if (!endedElections.isEmpty()) {
            Long electionId = endedElections.get(0).getId();
            voteCount = voteRepository.countByCandidateIdAndElectionId(candidate.getId(), electionId);
        }
        return toResponse(candidate, voteCount);
    }

    public CandidateResponse getMyProfile() {
        User user = getCurrentUser();
        Candidate candidate = candidateRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate registration not found"));
        return toResponse(candidate, null);
    }

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
    }

    private CandidateResponse toResponse(Candidate c, Long voteCount) {
        return CandidateResponse.builder()
                .id(c.getId())
                .userId(c.getUser().getId())
                .name(c.getUser().getName())
                .partyName(c.getPartyName())
                .manifesto(c.getManifesto())
                .photoUrl(c.getPhotoUrl())
                .approved(c.getApproved())
                .voteCount(voteCount)
                .build();
    }
}
