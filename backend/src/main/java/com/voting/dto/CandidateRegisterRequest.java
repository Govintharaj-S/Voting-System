package com.voting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandidateRegisterRequest {

    @NotBlank(message = "Party name is required")
    @Size(max = 100)
    private String partyName;

    @Size(max = 5000)
    private String manifesto;

    @Size(max = 500)
    private String photoUrl;
}
