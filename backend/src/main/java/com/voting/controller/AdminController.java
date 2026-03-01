package com.voting.controller;

import com.voting.dto.*;
import com.voting.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    @PutMapping("/approve-user/{id}")
    public ResponseEntity<ApiResponse<Void>> approveUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approveUser(id));
    }

    @PutMapping("/reject-user/{id}")
    public ResponseEntity<ApiResponse<Void>> rejectUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.rejectUser(id));
    }

    @PutMapping("/approve-candidate/{id}")
    public ResponseEntity<ApiResponse<Void>> approveCandidate(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.approveCandidate(id));
    }

    @PutMapping("/reject-candidate/{id}")
    public ResponseEntity<ApiResponse<Void>> rejectCandidate(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.rejectCandidate(id));
    }

    @PostMapping("/start-election")
    public ResponseEntity<ApiResponse<ElectionResponse>> startElection(@RequestBody Map<String, Long> body) {
        Long electionId = body.get("electionId");
        if (electionId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("electionId required"));
        }
        return ResponseEntity.ok(adminService.startElection(electionId));
    }

    @PostMapping("/stop-election")
    public ResponseEntity<ApiResponse<ElectionResponse>> stopElection(@RequestBody Map<String, Long> body) {
        Long electionId = body.get("electionId");
        if (electionId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("electionId required"));
        }
        return ResponseEntity.ok(adminService.stopElection(electionId));
    }

    @GetMapping("/results")
    public ResponseEntity<AdminDashboardResponse> getResults() {
        return ResponseEntity.ok(adminService.getResults());
    }

    @PostMapping("/elections")
    public ResponseEntity<ApiResponse<ElectionResponse>> createElection(@RequestBody Map<String, String> body) {
        String title = body.get("title");
        if (title == null || title.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("title required"));
        }
        return ResponseEntity.ok(adminService.createElection(title));
    }

    @GetMapping("/pending-users")
    public ResponseEntity<List<UserProfileResponse>> getPendingUsers() {
        return ResponseEntity.ok(adminService.getPendingUsers());
    }

    @GetMapping("/pending-candidates")
    public ResponseEntity<List<CandidateResponse>> getPendingCandidates() {
        return ResponseEntity.ok(adminService.getPendingCandidates());
    }

    @GetMapping("/elections")
    public ResponseEntity<List<ElectionResponse>> getElections() {
        return ResponseEntity.ok(adminService.getElections());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> removeUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.removeUser(id));
    }

    @DeleteMapping("/candidates/{id}")
    public ResponseEntity<ApiResponse<Void>> removeCandidate(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.removeCandidate(id));
    }
}
