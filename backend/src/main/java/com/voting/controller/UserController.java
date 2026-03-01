package com.voting.controller;

import com.voting.dto.ApiResponse;
import com.voting.dto.CandidateResponse;
import com.voting.dto.CandidateVoteResult;
import com.voting.dto.ElectionResponse;
import com.voting.dto.UserProfileResponse;
import com.voting.dto.VoteRequest;
import com.voting.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile() {
        return ResponseEntity.ok(userService.getProfile());
    }

    @GetMapping("/candidates")
    public ResponseEntity<List<CandidateResponse>> getCandidates(@RequestParam Long electionId) {
        return ResponseEntity.ok(userService.getApprovedCandidates(electionId));
    }

    @GetMapping("/elections/active")
    public ResponseEntity<List<ElectionResponse>> getActiveElections() {
        return ResponseEntity.ok(userService.getActiveElections());
    }

    @GetMapping("/elections/ended")
    public ResponseEntity<List<ElectionResponse>> getEndedElections() {
        return ResponseEntity.ok(userService.getEndedElections());
    }

    @PostMapping("/vote")
    public ResponseEntity<ApiResponse<Void>> vote(@Valid @RequestBody VoteRequest request) {
        return ResponseEntity.ok(userService.vote(request));
    }

    @GetMapping("/has-voted")
    public ResponseEntity<Map<String, Boolean>> hasVoted(@RequestParam Long electionId) {
        return ResponseEntity.ok(Map.of("voted", userService.hasVoted(electionId)));
    }

    @GetMapping("/results/{electionId}")
    public ResponseEntity<List<CandidateVoteResult>> getElectionResults(@PathVariable Long electionId) {
        return ResponseEntity.ok(userService.getElectionResults(electionId));
    }
}
