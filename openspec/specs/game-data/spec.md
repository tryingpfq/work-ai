## ADDED Requirements

### Requirement: Score Submission
The system SHALL record game scores after each game session.

#### Scenario: Submit score after game over
- **WHEN** an authenticated user's game ends
- **THEN** the system automatically submits the score to the server

#### Scenario: Score data structure
- **WHEN** a score is submitted
- **THEN** the system records user_id, score, duration (seconds), and timestamp

---

### Requirement: Game History
The system SHALL maintain a history of all games played by each user.

#### Scenario: View game history
- **WHEN** an authenticated user requests their game history
- **THEN** the system returns a list of their past games sorted by most recent

#### Scenario: History pagination
- **WHEN** a user has more than 20 game records
- **THEN** the system returns paginated results (20 per page)

---

### Requirement: Personal Statistics
The system SHALL calculate and provide personal game statistics.

#### Scenario: View personal stats
- **WHEN** an authenticated user requests their statistics
- **THEN** the system returns: total games played, highest score, average score, total play time

#### Scenario: Statistics calculation
- **WHEN** statistics are requested
- **THEN** the system calculates values based on all game records for that user

---

### Requirement: Login Time Tracking
The system SHALL record user login timestamps.

#### Scenario: Record login time
- **WHEN** a user successfully logs in
- **THEN** the system updates the last_login field with current timestamp

#### Scenario: Display last login
- **WHEN** a user views their profile
- **THEN** the system displays their last login time

---

### Requirement: High Score Tracking
The system SHALL track each user's personal best score.

#### Scenario: New high score
- **WHEN** a user achieves a score higher than their previous best
- **THEN** the system updates and highlights the new personal record

#### Scenario: Display personal best
- **WHEN** a user is on the game page
- **THEN** the system displays their current personal best score

---

### Requirement: Play Count Tracking
The system SHALL count the total number of games played by each user.

#### Scenario: Increment play count
- **WHEN** a game ends
- **THEN** the user's total games played count increases by one

#### Scenario: Display play count
- **WHEN** a user views their statistics
- **THEN** the system shows total games played
