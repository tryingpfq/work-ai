## ADDED Requirements

### Requirement: Global Leaderboard
The system SHALL display a leaderboard showing top players by highest score.

#### Scenario: View top players
- **WHEN** any user accesses the leaderboard page
- **THEN** the system displays the top 10 players ranked by highest score

#### Scenario: Leaderboard data
- **WHEN** the leaderboard is displayed
- **THEN** each entry shows: rank, username, highest score, date achieved

---

### Requirement: Leaderboard Updates
The system SHALL update the leaderboard in real-time as new high scores are achieved.

#### Scenario: New top score
- **WHEN** a player achieves a score that qualifies for the top 10
- **THEN** the leaderboard updates to include the new entry

#### Scenario: Score replacement
- **WHEN** a player already on the leaderboard beats their own score
- **THEN** their entry updates to show the new higher score

---

### Requirement: Personal Ranking
The system SHALL show each user their position in the global ranking.

#### Scenario: Display user rank
- **WHEN** an authenticated user views the leaderboard
- **THEN** the system highlights their position (if in top 100) or shows "Rank: #N"

#### Scenario: Unranked user
- **WHEN** a user has not played any games
- **THEN** the system displays "Play a game to get ranked!"

---

### Requirement: Time-based Leaderboards
The system SHALL provide filtered leaderboards by time period.

#### Scenario: Daily leaderboard
- **WHEN** a user selects "Today" filter
- **THEN** the system shows top 10 scores from the current day

#### Scenario: Weekly leaderboard
- **WHEN** a user selects "This Week" filter
- **THEN** the system shows top 10 scores from the current week

#### Scenario: All-time leaderboard
- **WHEN** a user selects "All Time" filter
- **THEN** the system shows top 10 scores from all records

---

### Requirement: Leaderboard Accessibility
The system SHALL make the leaderboard accessible without authentication.

#### Scenario: Public access
- **WHEN** an unauthenticated user visits the leaderboard page
- **THEN** the system displays the leaderboard without requiring login

#### Scenario: Enhanced view for logged-in users
- **WHEN** an authenticated user views the leaderboard
- **THEN** the system additionally shows their personal rank and comparison to top players
