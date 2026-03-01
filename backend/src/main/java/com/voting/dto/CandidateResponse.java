package com.voting.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandidateResponse {

    private Long id;
    private Long userId;
    private String name;
    private String partyName;
    private String manifesto;
    private String photoUrl;
    private boolean approved;
    private Long voteCount; // Only populated after election ends
}
