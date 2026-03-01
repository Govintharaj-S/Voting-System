# API Documentation

Base URL: `http://localhost:8080/api` (or `VITE_API_BASE_URL` in production).

All authenticated requests must include header: `Authorization: Bearer <JWT_TOKEN>`.

---

## Auth (Public)

### POST /auth/register

Register a new user (role USER).

**Request body:**
```json
{
  "name": "string",
  "email": "string",
  "mobile": "string (10-15 digits)",
  "password": "string (min 8, upper+lower+digit)"
}
```

**Response:** `AuthResponse` (token, id, email, name, role, emailVerified, mobileVerified, approved).

---

### POST /auth/login

**Request body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:** `AuthResponse`.

---

### POST /auth/verify-email

Verify email with token sent by email.

**Request body:**
```json
{
  "token": "string"
}
```

**Response:** `AuthResponse`.

---

### POST /auth/verify-otp

Verify mobile OTP (OTP sent to user's email for demo).

**Request body:**
```json
{
  "mobile": "string",
  "otp": "string (6 digits)"
}
```

**Response:** `AuthResponse`.

---

### POST /auth/request-otp

Send OTP to user's email for the given mobile.

**Request body:**
```json
{
  "mobile": "string"
}
```

**Response:** `{ "success": true, "message": "OTP sent to your email" }`.

---

## User (USER, ADMIN)

### GET /user/profile

**Response:** `UserProfileResponse` (id, name, email, mobile, role, emailVerified, mobileVerified, approved, createdAt).

---

### GET /user/candidates?electionId={id}

List approved candidates for an election.

**Response:** `CandidateResponse[]`.

---

### GET /user/elections/active

**Response:** `ElectionResponse[]` (status ACTIVE).

---

### GET /user/elections/ended

**Response:** `ElectionResponse[]` (status ENDED).

---

### POST /user/vote

Cast vote (one per user per election).

**Request body:**
```json
{
  "candidateId": 1,
  "electionId": 1
}
```

**Response:** `{ "success": true, "message": "Vote cast successfully" }`.

---

### GET /user/has-voted?electionId={id}

**Response:** `{ "voted": true|false }`.

---

### GET /user/results/{electionId}

Get results for an ended election.

**Response:** `CandidateVoteResult[]` (candidateId, candidateName, partyName, photoUrl, voteCount, percentage).

---

## Candidate (CANDIDATE, ADMIN)

### POST /candidate/register

Register as candidate (caller must be USER). Changes role to CANDIDATE.

**Request body:**
```json
{
  "partyName": "string",
  "manifesto": "string (optional)",
  "photoUrl": "string (optional)"
}
```

**Response:** `CandidateResponse`.

---

### GET /candidate/status

**Response:** `CandidateResponse` (includes voteCount after election ends).

---

## Admin (ADMIN only)

### GET /admin/dashboard

**Response:** `AdminDashboardResponse`: totalUsers, totalCandidates, totalVotes, electionStatus, activeElection, results (list of CandidateVoteResult), roleCounts.

---

### GET /admin/pending-users

**Response:** `UserProfileResponse[]`.

---

### GET /admin/pending-candidates

**Response:** `CandidateResponse[]`.

---

### GET /admin/elections

**Response:** `ElectionResponse[]`.

---

### GET /admin/results

**Response:** Same as dashboard; includes results for active or last ended election.

---

### PUT /admin/approve-user/{id}

**Response:** `{ "success": true, "message": "User approved" }`.

---

### PUT /admin/reject-user/{id}

**Response:** `{ "success": true, "message": "User rejected" }`.

---

### PUT /admin/approve-candidate/{id}

**Response:** `{ "success": true, "message": "Candidate approved" }`.

---

### PUT /admin/reject-candidate/{id}

**Response:** `{ "success": true, "message": "Candidate rejected" }`.

---

### POST /admin/start-election

**Request body:** `{ "electionId": 1 }`

**Response:** `{ "success": true, "data": ElectionResponse }`.

---

### POST /admin/stop-election

**Request body:** `{ "electionId": 1 }`

**Response:** `{ "success": true, "data": ElectionResponse }`.

---

### POST /admin/elections

**Request body:** `{ "title": "Election Title" }`

**Response:** `{ "success": true, "data": ElectionResponse }`.

---

### DELETE /admin/users/{id}

**Response:** `{ "success": true, "message": "User removed" }`.

---

### DELETE /admin/candidates/{id}

**Response:** `{ "success": true, "message": "Candidate removed" }`.

---

## DTOs

- **AuthResponse:** token, type, id, email, name, role, emailVerified, mobileVerified, approved.
- **UserProfileResponse:** id, name, email, mobile, role, emailVerified, mobileVerified, approved, createdAt.
- **CandidateResponse:** id, userId, name, partyName, manifesto, photoUrl, approved, voteCount (optional).
- **ElectionResponse:** id, title, startTime, endTime, status.
- **CandidateVoteResult:** candidateId, candidateName, partyName, photoUrl, voteCount, percentage.
- **ApiResponse&lt;T&gt;:** success, message?, data?.

Errors return body like: `{ "success": false, "message": "..." }` or validation errors in `data` (map of field → message).
