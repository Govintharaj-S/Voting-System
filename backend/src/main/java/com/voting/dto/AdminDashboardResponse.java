package com.voting.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {

    private long totalUsers;
    private long totalCandidates;
    private long totalVotes;
    private String electionStatus;
    private ElectionResponse activeElection;
    private List<CandidateVoteResult> results;
    private Map<String, Long> roleCounts;
}
