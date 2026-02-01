## ADDED Requirements

### Requirement: User Registration
The system SHALL allow new users to create an account with username and password.

#### Scenario: Successful registration
- **WHEN** a user submits a valid username (3-20 characters, alphanumeric) and password (minimum 6 characters)
- **THEN** the system creates the account and returns a success message

#### Scenario: Duplicate username
- **WHEN** a user attempts to register with an existing username
- **THEN** the system rejects the registration and displays "Username already exists"

#### Scenario: Invalid username format
- **WHEN** a user submits a username less than 3 characters or more than 20 characters
- **THEN** the system rejects the registration with a validation error

#### Scenario: Weak password
- **WHEN** a user submits a password less than 6 characters
- **THEN** the system rejects the registration with "Password must be at least 6 characters"

---

### Requirement: User Login
The system SHALL authenticate users with their username and password.

#### Scenario: Successful login
- **WHEN** a user submits correct username and password
- **THEN** the system returns a JWT token and redirects to the game page

#### Scenario: Invalid credentials
- **WHEN** a user submits incorrect username or password
- **THEN** the system displays "Invalid username or password"

#### Scenario: Login timestamp update
- **WHEN** a user successfully logs in
- **THEN** the system updates the user's last_login timestamp

---

### Requirement: User Logout
The system SHALL allow authenticated users to log out.

#### Scenario: Successful logout
- **WHEN** an authenticated user clicks the logout button
- **THEN** the system clears the JWT token from client storage and redirects to login page

---

### Requirement: Session Management
The system SHALL maintain user sessions using JWT tokens.

#### Scenario: Token validation
- **WHEN** a request includes a valid JWT token
- **THEN** the system allows access to protected resources

#### Scenario: Expired token
- **WHEN** a request includes an expired JWT token
- **THEN** the system returns a 401 Unauthorized response

#### Scenario: Missing token
- **WHEN** a request to a protected endpoint lacks a JWT token
- **THEN** the system returns a 401 Unauthorized response

---

### Requirement: Password Security
The system SHALL store passwords securely using bcrypt hashing.

#### Scenario: Password hashing on registration
- **WHEN** a user registers with a password
- **THEN** the system stores only the bcrypt hash, never the plain text password

#### Scenario: Password verification on login
- **WHEN** a user attempts to login
- **THEN** the system compares the submitted password against the stored hash

---

### Requirement: Protected Routes
The system SHALL protect game and user data endpoints from unauthorized access.

#### Scenario: Authorized access
- **WHEN** a user with valid token accesses /api/game/submit
- **THEN** the system processes the request normally

#### Scenario: Unauthorized access
- **WHEN** an unauthenticated user accesses /api/game/submit
- **THEN** the system returns 401 Unauthorized
