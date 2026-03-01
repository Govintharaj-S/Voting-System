package com.voting.controller;

import com.voting.dto.CandidateRegisterRequest;
import com.voting.dto.CandidateResponse;
import com.voting.service.CandidateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidate")
@RequiredArgsConstructor
public class CandidateController {

    private final CandidateService candidateService;

    @PostMapping("/register")
    public ResponseEntity<CandidateResponse> register(@Valid @RequestBody CandidateRegisterRequest request) {
        return ResponseEntity.ok(candidateService.register(request));
    }

    @GetMapping("/status")
    public ResponseEntity<CandidateResponse> getStatus() {
        return ResponseEntity.ok(candidateService.getStatus());
    }
}
