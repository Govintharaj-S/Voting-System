package com.voting.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ElectionResponse {

    private Long id;
    private String title;
    private Instant startTime;
    private Instant endTime;
    private String status;
}
