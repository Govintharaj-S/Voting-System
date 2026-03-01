package com.voting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RequestOtpRequest {

    @NotBlank
    @Pattern(regexp = "^[0-9]{10,15}$")
    private String mobile;
}
