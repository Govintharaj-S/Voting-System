package com.voting.service;

import com.voting.dto.*;
import com.voting.entity.*;
import com.voting.exception.BadRequestException;
import com.voting.exception.ResourceNotFoundException;
import com.voting.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final CandidateRepository candidateRepository;
    private final ElectionRepository electionRepository;
    private final VoteRepository voteRepository;

    public AdminDashboardResponse getDashboard() {
        long totalUsers = userRepository.count();
        long totalCandidates = candidateRepository.count();
        long totalVotes = voteRepository.count();
        Election activeElection = electionRepository.findByStatus(ElectionStatus.ACTIVE).orElse(null);
        String electionStatus = activeElection != null ? "ACTIVE" : electionRepository.findByStatus(ElectionStatus.ENDED).isPresent() ? "ENDED" : "DRAFT";
        ElectionResponse activeElectionResponse = activeElection != null ? toElectionResponse(activeElection) : null;
        List<CandidateVoteResult> results = Collections.emptyList();
        if (activeElection != null) {
            results = getResultsForElection(activeElection.getId());
        } else {
            var ended = electionRepository.findByStatus(ElectionStatus.ENDED);
            if (ended.isPresent()) {
                results = getResultsForElection(ended.get().getId());
            }
        }
        Map<String, Long> roleCounts = new HashMap<>();
        for (Role r : Role.values()) {
            roleCounts.put(r.name(), (long)userRepository.findByRole(r).size());
        }
        return AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .totalCandidates(totalCandidates)
                .totalVotes(totalVotes)
                .electionStatus(electionStatus)
                .activeElection(activeElectionResponse)
                .results(results)
                .roleCounts(roleCounts)
                .build();
    }

    @Transactional
    public ApiResponse<Void> approveUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setApproved(true);
        userRepository.save(user);
        return ApiResponse.success("User approved", null);
    }

    @Transactional
    public ApiResponse<Void> rejectUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setApproved(false);
        userRepository.save(user);
        return ApiResponse.success("User rejected", null);
    }

    @Transactional
    public ApiResponse<Void> approveCandidate(Long id) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", id));
        candidate.setApproved(true);
        candidateRepository.save(candidate);
        return ApiResponse.success("Candidate approved", null);
    }

    @Transactional
    public ApiResponse<Void> rejectCandidate(Long id) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", id));
        candidate.setApproved(false);
        candidateRepository.save(candidate);
        return ApiResponse.success("Candidate rejected", null);
    }

    @Transactional
    public ApiResponse<ElectionResponse> startElection(Long electionId) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election", electionId));
        if (election.getStatus() != ElectionStatus.DRAFT) {
            throw new BadRequestException("Election is not in DRAFT status");
        }
        electionRepository.findByStatus(ElectionStatus.ACTIVE).ifPresent(e -> {
            throw new BadRequestException("An election is already active");
        });
        election.setStatus(ElectionStatus.ACTIVE);
        election.setStartTime(Instant.now());
        election = electionRepository.save(election);
        return ApiResponse.success("Election started", toElectionResponse(election));
    }

    @Transactional
    public ApiResponse<ElectionResponse> stopElection(Long electionId) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election", electionId));
        if (election.getStatus() != ElectionStatus.ACTIVE) {
            throw new BadRequestException("Election is not active");
        }
        election.setStatus(ElectionStatus.ENDED);
        election.setEndTime(Instant.now());
        election = electionRepository.save(election);
        return ApiResponse.success("Election ended", toElectionResponse(election));
    }

    public ApiResponse<ElectionResponse> createElection(String title) {
        Election election = Election.builder()
                .title(title)
                .status(ElectionStatus.DRAFT)
                .build();
        election = electionRepository.save(election);
        return ApiResponse.success("Election created", toElectionResponse(election));
    }

    public List<UserProfileResponse> getPendingUsers() {
        return userRepository.findByRoleAndApproved(Role.USER, false).stream()
                .map(this::toUserProfileResponse)
                .collect(Collectors.toList());
    }

    public List<CandidateResponse> getPendingCandidates() {
        return candidateRepository.findByApproved(false).stream()
                .map(c -> CandidateResponse.builder()
                        .id(c.getId())
                        .userId(c.getUser().getId())
                        .name(c.getUser().getName())
                        .partyName(c.getPartyName())
                        .manifesto(c.getManifesto())
                        .photoUrl(c.getPhotoUrl())
                        .approved(false)
                        .build())
                .collect(Collectors.toList());
    }

    public List<ElectionResponse> getElections() {
        return electionRepository.findAllByOrderByStartTimeDesc().stream()
                .map(this::toElectionResponse)
                .collect(Collectors.toList());
    }

    public AdminDashboardResponse getResults() {
        AdminDashboardResponse dashboard = getDashboard();
        if (dashboard.getResults() == null || dashboard.getResults().isEmpty()) {
            var ended = electionRepository.findByStatus(ElectionStatus.ENDED);
            if (ended.isPresent()) {
                dashboard.setResults(getResultsForElection(ended.get().getId()));
            }
        }
        return dashboard;
    }

    @Transactional
    public ApiResponse<Void> removeUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Cannot remove admin user");
        }
        userRepository.delete(user);
        return ApiResponse.success("User removed", null);
    }

    @Transactional
    public ApiResponse<Void> removeCandidate(Long id) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", id));
        candidateRepository.delete(candidate);
        return ApiResponse.success("Candidate removed", null);
    }

    public List<CandidateVoteResult> getResultsForElection(Long electionId) {
        long total = voteRepository.countByElectionId(electionId);
        List<Object[]> counts = voteRepository.countVotesByCandidateForElection(electionId);
        List<CandidateVoteResult> results = new ArrayList<>();
        for (Object[] row : counts) {
            Long candidateId = (Long) row[0];
            Long count = (Long) row[1];
            Candidate c = candidateRepository.findById(candidateId).orElse(null);
            if (c != null) {
                double pct = total > 0 ? (count * 100.0 / total) : 0;
                results.add(CandidateVoteResult.builder()
                        .candidateId(c.getId())
                        .candidateName(c.getUser().getName())
                        .partyName(c.getPartyName())
                        .photoUrl(c.getPhotoUrl())
                        .voteCount(count)
                        .percentage(Math.round(pct * 100.0) / 100.0)
                        .build());
            }
        }
        results.sort((a, b) -> Long.compare(b.getVoteCount(), a.getVoteCount()));
        return results;
    }

    private UserProfileResponse toUserProfileResponse(User user) {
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
