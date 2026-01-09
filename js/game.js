// Congkak Game Logic

class CongkakGame {
    constructor() {
        // Game state
        this.board = new Array(14).fill(7); // Holes 0-13, each starts with 7 marbles
        this.homeP1 = 0; // Player 1's home (right)
        this.homeP2 = 0; // Player 2's home (left)
        this.currentPlayer = 1; // Player 1 starts
        this.isAnimating = false;
        this.gameOver = false;
        
        // Initialize UI
        this.initializeUI();
        this.updateDisplay();
    }
    
    initializeUI() {
        // Get all holes
        this.holes = document.querySelectorAll('.hole');
        this.homeP1Element = document.getElementById('home-p1');
        this.homeP2Element = document.getElementById('home-p2');
        this.currentPlayerDisplay = document.getElementById('current-player');
        this.gameStatusDisplay = document.getElementById('game-status');
        this.resetBtn = document.getElementById('reset-btn');
        this.marblesInHandElement = document.getElementById('marbles-in-hand');
        
        // Add click listeners to holes
        this.holes.forEach((hole, index) => {
            hole.addEventListener('click', () => this.handleHoleClick(index));
        });
        
        // Reset button
        this.resetBtn.addEventListener('click', () => this.resetGame());
    }
    
    handleHoleClick(index) {
        if (this.isAnimating || this.gameOver) return;
        
        // Check if it's a valid move
        if (!this.isValidMove(index)) {
            this.showMessage('Invalid move! Select a hole from your side with marbles.');
            return;
        }
        
        // Start distributing marbles
        this.distributeMarbles(index);
    }
    
    async distributeMarbles(startIndex) {
        this.isAnimating = true;
        
        // Pick up all marbles from selected hole
        let marblesInHand = this.board[startIndex];
        this.board[startIndex] = 0;
        this.updateDisplay();
        
        // Show marbles in hand
        this.showMarblesInHand(marblesInHand);
        
        await this.sleep(300);
        
        let currentIndex = startIndex;
        
        // Distribute marbles one by one
        while (marblesInHand > 0) {
            currentIndex = this.getNextHole(currentIndex);
            
            // Drop one marble
            if (currentIndex === 'homeP1') {
                this.homeP1++;
            } else if (currentIndex === 'homeP2') {
                this.homeP2++;
            } else {
                this.board[currentIndex]++;
            }
            
            marblesInHand--;
            this.updateMarblesInHand(marblesInHand);
            this.updateDisplay();
            await this.sleep(400);
        }
        
        // Hide marbles in hand
        this.hideMarblesInHand();
        
        // Check what happened with the last marble
        await this.handleLastMarble(currentIndex);
        
        this.isAnimating = false;
    }
    
    async handleLastMarble(lastIndex) {
        // If landed in home, player gets another turn
        if (lastIndex === 'homeP1' && this.currentPlayer === 1) {
            this.showMessage('Landed in home! Player 1 gets another turn!');
            await this.sleep(1500);
            this.checkWinCondition();
            return;
        }
        
        if (lastIndex === 'homeP2' && this.currentPlayer === 2) {
            this.showMessage('Landed in home! Player 2 gets another turn!');
            await this.sleep(1500);
            this.checkWinCondition();
            return;
        }
        
        // If landed in a regular hole
        if (typeof lastIndex === 'number') {
            const marblesInHole = this.board[lastIndex];
            
            // If hole now has more than 1 marble (was not empty), continue
            if (marblesInHole > 1) {
                await this.sleep(300);
                await this.distributeMarbles(lastIndex);
                return;
            }
            
            // If hole now has exactly 1 marble (was empty before drop)
            if (marblesInHole === 1) {
                // Check if it's on current player's side
                const isPlayerSide = (this.currentPlayer === 1 && lastIndex >= 7 && lastIndex <= 13) ||
                                    (this.currentPlayer === 2 && lastIndex >= 0 && lastIndex <= 6);
                
                if (isPlayerSide) {
                    // Capture!
                    await this.captureMarbles(lastIndex);
                    this.switchTurn();
                    return;
                } else {
                    // Landed in empty opponent hole - turn ends
                    this.showMessage('Landed in empty opponent hole. Turn over.');
                    await this.sleep(1500);
                    this.switchTurn();
                    return;
                }
            }
        }
    }
    
    async captureMarbles(holeIndex) {
        // Get opposite hole
        const oppositeIndex = this.getOppositeHole(holeIndex);
        const capturedFromOpposite = this.board[oppositeIndex];
        const capturedFromCurrent = this.board[holeIndex];
        
        if (capturedFromOpposite > 0 || capturedFromCurrent > 0) {
            this.showMessage(`Capture! Taking ${capturedFromCurrent + capturedFromOpposite} marbles!`);
            await this.sleep(800);
            
            // Take marbles from both holes
            this.board[holeIndex] = 0;
            this.board[oppositeIndex] = 0;
            
            // Add to current player's home
            if (this.currentPlayer === 1) {
                this.homeP1 += capturedFromCurrent + capturedFromOpposite;
            } else {
                this.homeP2 += capturedFromCurrent + capturedFromOpposite;
            }
            
            this.updateDisplay();
            await this.sleep(1000);
        }
        
        this.checkWinCondition();
    }
    
    getNextHole(currentIndex) {
        // Counter-clockwise movement
        if (this.currentPlayer === 1) {
            // Player 1 path: 7→8→9→10→11→12→13→[P1 HOME]→6→5→4→3→2→1→0→7
            if (typeof currentIndex === 'number') {
                if (currentIndex >= 7 && currentIndex < 13) {
                    return currentIndex + 1;
                } else if (currentIndex === 13) {
                    return 'homeP1';
                } else if (currentIndex === 6) {
                    return 5;
                } else if (currentIndex > 0 && currentIndex <= 5) {
                    return currentIndex - 1;
                } else if (currentIndex === 0) {
                    return 7;
                }
            } else if (currentIndex === 'homeP1') {
                return 6;
            }
        } else {
            // Player 2 path: 6→5→4→3→2→1→0→[P2 HOME]→7→8→9→10→11→12→13→6
            if (typeof currentIndex === 'number') {
                if (currentIndex >= 1 && currentIndex <= 6) {
                    return currentIndex - 1;
                } else if (currentIndex === 0) {
                    return 'homeP2';
                } else if (currentIndex >= 7 && currentIndex < 13) {
                    return currentIndex + 1;
                } else if (currentIndex === 13) {
                    return 6;
                }
            } else if (currentIndex === 'homeP2') {
                return 7;
            }
        }
        
        return currentIndex;
    }
    
    getOppositeHole(index) {
        // Opposite holes across the two rows
        // P2 row: 0  1  2  3  4  5  6
        // P1 row: 7  8  9  10 11 12 13
        // Opposites: 7↔0, 8↔1, 9↔2, 10↔3, 11↔4, 12↔5, 13↔6
        
        const oppositeMap = {
            0: 7, 1: 8, 2: 9, 3: 10, 4: 11, 5: 12, 6: 13,
            7: 0, 8: 1, 9: 2, 10: 3, 11: 4, 12: 5, 13: 6
        };
        
        return oppositeMap[index];
    }
    
    switchTurn() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.updateDisplay();
        this.checkWinCondition();
    }
    
    checkWinCondition() {
        // Game ends when all marbles are in homes
        const totalMarblesInHoles = this.board.reduce((sum, count) => sum + count, 0);
        
        if (totalMarblesInHoles === 0) {
            this.gameOver = true;
            const winner = this.homeP1 > this.homeP2 ? 1 : (this.homeP2 > this.homeP1 ? 2 : 0);
            
            if (winner === 0) {
                this.showMessage(`Game Over! It's a TIE! Both players: ${this.homeP1} marbles`);
            } else {
                this.showMessage(`🎉 Game Over! Player ${winner} WINS with ${winner === 1 ? this.homeP1 : this.homeP2} marbles! 🎉`);
            }
            
            this.gameStatusDisplay.classList.add('winner');
            return;
        }
        
        // Check if current player has no moves
        if (this.currentPlayer === 1) {
            const hasMovesP1 = this.board.slice(7, 14).some(count => count > 0);
            if (!hasMovesP1) {
                this.showMessage('Player 1 has no moves. Switching turn...');
                setTimeout(() => this.switchTurn(), 2000);
            }
        } else {
            const hasMovesP2 = this.board.slice(0, 7).some(count => count > 0);
            if (!hasMovesP2) {
                this.showMessage('Player 2 has no moves. Switching turn...');
                setTimeout(() => this.switchTurn(), 2000);
            }
        }
    }
    
    showMarblesInHand(count) {
        this.marblesInHandElement.classList.remove('hidden', 'player1', 'player2');
        this.marblesInHandElement.classList.add(`player${this.currentPlayer}`);
        this.marblesInHandElement.querySelector('.hand-count').textContent = count;
    }
    
    updateMarblesInHand(count) {
        if (count > 0) {
            this.marblesInHandElement.querySelector('.hand-count').textContent = count;
        }
    }
    
    hideMarblesInHand() {
        this.marblesInHandElement.classList.add('hidden');
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    isValidMove(index) {
        // Player 1 can only select holes 7-13
        // Player 2 can only select holes 0-6
        if (this.currentPlayer === 1) {
            return index >= 7 && index <= 13 && this.board[index] > 0;
        } else {
            return index >= 0 && index <= 6 && this.board[index] > 0;
        }
    }
    
    updateDisplay() {
        // Update marble counts in holes
        this.holes.forEach((hole, index) => {
            const countElement = hole.querySelector('.marble-count');
            countElement.textContent = this.board[index];
            
            // Visual feedback for valid moves
            if (this.isValidMove(index)) {
                hole.classList.remove('disabled');
            } else {
                hole.classList.add('disabled');
            }
        });
        
        // Update home counts
        this.homeP1Element.querySelector('.marble-count').textContent = this.homeP1;
        this.homeP2Element.querySelector('.marble-count').textContent = this.homeP2;
        
        // Update current player display
        this.currentPlayerDisplay.textContent = `Player ${this.currentPlayer}`;
        this.currentPlayerDisplay.style.color = this.currentPlayer === 1 ? '#ff6b6b' : '#4ecdc4';
    }
    
    showMessage(message) {
        this.gameStatusDisplay.textContent = message;
        setTimeout(() => {
            if (!this.gameOver) {
                this.gameStatusDisplay.textContent = '';
            }
        }, 3000);
    }
    
    resetGame() {
        this.board = new Array(14).fill(7);
        this.homeP1 = 0;
        this.homeP2 = 0;
        this.currentPlayer = 1;
        this.isAnimating = false;
        this.gameOver = false;
        this.gameStatusDisplay.textContent = '';
        this.gameStatusDisplay.classList.remove('winner');
        this.updateDisplay();
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new CongkakGame();
    console.log('Congkak game initialized!');
});
