package com.voting.service;

import com.voting.dto.CandidateResponse;
import com.voting.dto.CandidateVoteResult;
import com.voting.dto.ElectionResponse;
import com.voting.dto.UserProfileResponse;
import com.voting.dto.VoteRequest;
import com.voting.dto.ApiResponse;
import com.voting.entity.Candidate;
import com.voting.entity.Election;
import com.voting.entity.ElectionStatus;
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

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CandidateRepository candidateRepository;
    private final ElectionRepository electionRepository;
    private final VoteRepository voteRepository;
    private final AdminService adminService;

    public UserProfileResponse getProfile() {
        User user = getCurrentUser();
        return toProfileResponse(user);
    }

    public List<CandidateResponse> getApprovedCandidates(Long electionId) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election", electionId));
        if (election.getStatus() != ElectionStatus.ACTIVE && election.getStatus() != ElectionStatus.ENDED) {
            throw new BadRequestException("Election is not available for viewing candidates");
        }
        List<Candidate> candidates = candidateRepository.findAllApprovedWithUser();
        long totalVotes = voteRepository.countByElectionId(election.getId());
        boolean showCounts = election.getStatus() == ElectionStatus.ENDED;
        return candidates.stream()
                .map(c -> toCandidateResponse(c, election.getId(), totalVotes, showCounts))
                .toList();
    }

    public List<ElectionResponse> getActiveElections() {
        return electionRepository.findByStatusOrderByStartTimeDesc(ElectionStatus.ACTIVE).stream()
                .map(this::toElectionResponse)
                .collect(Collectors.toList());
    }

    public List<ElectionResponse> getEndedElections() {
        return electionRepository.findByStatusOrderByStartTimeDesc(ElectionStatus.ENDED).stream()
                .map(this::toElectionResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ApiResponse<Void> vote(VoteRequest request) {
        User user = getCurrentUser();
        if (user.getRole() == com.voting.entity.Role.CANDIDATE) {
            throw new BadRequestException("Candidates cannot vote");
        }
        Election election = electionRepository.findById(request.getElectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Election", request.getElectionId()));
        if (election.getStatus() != ElectionStatus.ACTIVE) {
            throw new BadRequestException("Election is not active for voting");
        }
        if (voteRepository.existsByUserIdAndElectionId(user.getId(), election.getId())) {
            throw new BadRequestException("You have already voted in this election");
        }
        Candidate candidate = candidateRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", request.getCandidateId()));
        if (!candidate.getApproved()) {
            throw new BadRequestException("Candidate is not approved");
        }
        com.voting.entity.Vote vote = com.voting.entity.Vote.builder()
                .user(user)
                .candidate(candidate)
                .election(election)
                .build();
        voteRepository.save(vote);
        return ApiResponse.success("Vote cast successfully", null);
    }

    public boolean hasVoted(Long electionId) {
        User user = getCurrentUser();
        return voteRepository.existsByUserIdAndElectionId(user.getId(), electionId);
    }

    public List<CandidateVoteResult> getElectionResults(Long electionId) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election", electionId));
        if (election.getStatus() != ElectionStatus.ENDED) {
            throw new BadRequestException("Results are only available after election ends");
        }
        return adminService.getResultsForElection(electionId);
    }

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
    }

    private UserProfileResponse toProfileResponse(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .mobile(user.getMobile())
                .role(user.getRole().name())
                .emailVerified(user.getEmailVerified())
                .mobileVerified(user.getMobileVerified())
                .approved(user.getApproved())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private CandidateResponse toCandidateResponse(Candidate c, Long electionId, long totalVotes, boolean showCounts) {
        Long voteCount = showCounts ? voteRepository.countByCandidateIdAndElectionId(c.getId(), electionId) : null;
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

    private ElectionResponse toElectionResponse(Election e) {
        return ElectionResponse.builder()
                .id(e.getId())
                .title(e.getTitle())
                .startTime(e.getStartTime())
                .endTime(e.getEndTime())
                .status(e.getStatus().name())
                .build();
    }
}
