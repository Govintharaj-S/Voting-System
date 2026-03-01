package com.voting.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandidateVoteResult {

    private Long candidateId;
    private String candidateName;
    private String partyName;
    private String photoUrl;
    private long voteCount;
    private double percentage;
}
