## ADDED Requirements

### Requirement: Game Canvas Rendering
The system SHALL render the game on an HTML5 Canvas element with a grid-based layout.

#### Scenario: Canvas initialization
- **WHEN** the game page loads
- **THEN** the system displays a canvas with a visible grid background

#### Scenario: Responsive canvas sizing
- **WHEN** the browser window is resized
- **THEN** the canvas adjusts to fit the available space while maintaining aspect ratio

---

### Requirement: Snake Movement
The system SHALL allow the snake to move continuously in one of four directions (up, down, left, right).

#### Scenario: Initial movement
- **WHEN** the game starts
- **THEN** the snake begins moving to the right automatically

#### Scenario: Direction change
- **WHEN** the player presses an arrow key
- **THEN** the snake changes direction to match the pressed key

#### Scenario: Prevent reverse movement
- **WHEN** the snake is moving in one direction
- **AND** the player presses the opposite direction key
- **THEN** the snake continues in its current direction (ignores invalid input)

---

### Requirement: Food Generation
The system SHALL generate food items at random positions on the game grid.

#### Scenario: Food appears on game start
- **WHEN** the game starts
- **THEN** one food item appears at a random position not occupied by the snake

#### Scenario: Food regeneration after eating
- **WHEN** the snake head reaches the food position
- **THEN** a new food item appears at a different random position

---

### Requirement: Snake Growth
The system SHALL increase the snake length when it consumes food.

#### Scenario: Snake grows after eating
- **WHEN** the snake head reaches the food position
- **THEN** the snake body grows by one segment

---

### Requirement: Collision Detection
The system SHALL detect collisions with walls and the snake's own body.

#### Scenario: Wall collision
- **WHEN** the snake head moves beyond the canvas boundary
- **THEN** the game ends

#### Scenario: Self collision
- **WHEN** the snake head position matches any body segment position
- **THEN** the game ends

---

### Requirement: Score Calculation
The system SHALL track and display the player's score based on food consumed.

#### Scenario: Score increment
- **WHEN** the snake consumes food
- **THEN** the score increases by 10 points

#### Scenario: Score display
- **WHEN** the game is running
- **THEN** the current score is visible on the screen

---

### Requirement: Game Speed Progression
The system SHALL increase game speed as the score increases.

#### Scenario: Speed increase
- **WHEN** the score reaches every 50 points threshold
- **THEN** the snake movement speed increases by 10%

#### Scenario: Maximum speed cap
- **WHEN** the speed has been increased 5 times
- **THEN** the speed remains at the maximum level

---

### Requirement: Game Controls
The system SHALL support keyboard controls for game interaction.

#### Scenario: Start game
- **WHEN** the player presses the Space key on the start screen
- **THEN** the game begins

#### Scenario: Pause game
- **WHEN** the player presses the Escape key during gameplay
- **THEN** the game pauses and shows a pause menu

#### Scenario: Resume game
- **WHEN** the game is paused and the player presses Space
- **THEN** the game resumes from the paused state

---

### Requirement: Game Over State
The system SHALL display a game over screen with final score when the game ends.

#### Scenario: Game over display
- **WHEN** a collision is detected
- **THEN** the game stops and displays "Game Over" with the final score

#### Scenario: Restart option
- **WHEN** the game over screen is displayed
- **THEN** the player can press Space to start a new game
