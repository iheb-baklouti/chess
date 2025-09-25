import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { GameService, GameSnapshot } from '../../services/game.service';
import { WebSocketService, GameEvent } from '../../services/websocket.service';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="game-container" *ngIf="gameSnapshot">
      <header class="game-header">
        <div class="header-content">
          <h1>Partie d'échecs</h1>
          <div class="game-info">
            <span class="game-id">ID: {{ gameSnapshot.gameId }}</span>
            <button class="btn btn-secondary btn-sm" (click)="goToLobby()">
              Retour au lobby
            </button>
          </div>
        </div>
      </header>

      <main class="game-main">
        <div class="game-layout">
          <!-- Chess Board -->
          <div class="board-container">
            <div class="players-info">
              <div class="player" [class.active]="gameSnapshot.turn === 'BLACK'">
                <span class="player-name">{{ gameSnapshot.black.username }}</span>
                <span class="player-color">Noirs</span>
              </div>
            </div>
            
            <div class="chess-board">
              <div class="board-grid">
                <div 
                  class="square" 
                  *ngFor="let square of squares; let i = index"
                  [class.light]="isLightSquare(i)"
                  [class.dark]="!isLightSquare(i)"
                  [class.selected]="selectedSquare === square"
                  [class.possible-move]="possibleMoves.includes(square)"
                  (click)="onSquareClick(square)">
                  <div class="piece" *ngIf="getPiece(square) as piece">
                    {{ getPieceSymbol(piece) }}
                  </div>
                  <span class="square-label">{{ square }}</span>
                </div>
              </div>
            </div>
            
            <div class="players-info">
              <div class="player" [class.active]="gameSnapshot.turn === 'WHITE'">
                <span class="player-name">{{ gameSnapshot.white.username }}</span>
                <span class="player-color">Blancs</span>
              </div>
            </div>
          </div>

          <!-- Game Info Panel -->
          <div class="info-panel">
            <div class="panel">
              <h3>Informations</h3>
              <div class="game-status">
                <p><strong>Tour:</strong> {{ gameSnapshot.turn === 'WHITE' ? 'Blancs' : 'Noirs' }}</p>
                <p><strong>Statut:</strong> {{ getStatusText(gameSnapshot.status) }}</p>
              </div>
            </div>

            <div class="panel">
              <h3>Historique des coups</h3>
              <div class="moves-list">
                <div 
                  class="move-item" 
                  *ngFor="let move of gameSnapshot.moves; let i = index">
                  <span class="move-number">{{ move.moveNo }}.</span>
                  <span class="move-notation">{{ move.from }}-{{ move.to }}</span>
                  <span class="move-time">{{ formatTime(move.playedAt) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <div class="loading-container" *ngIf="!gameSnapshot && !error">
      <div class="spinner"></div>
      <p>Chargement de la partie...</p>
    </div>

    <div class="error-container" *ngIf="error">
      <h2>Erreur</h2>
      <p>{{ error }}</p>
      <button class="btn btn-primary" (click)="goToLobby()">
        Retour au lobby
      </button>
    </div>
  `,
  styles: [`
    .game-container {
      min-height: 100vh;
      background: var(--background);
    }

    .game-header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: var(--space-4) 0;
    }

    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 var(--space-6);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-content h1 {
      color: var(--primary-green);
      margin: 0;
    }

    .game-info {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .game-id {
      color: var(--text-secondary);
      font-family: monospace;
    }

    .game-main {
      max-width: 1400px;
      margin: 0 auto;
      padding: var(--space-8) var(--space-6);
    }

    .game-layout {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: var(--space-8);
    }

    .board-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-4);
    }

    .players-info {
      width: 100%;
      max-width: 480px;
    }

    .player {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-3) var(--space-4);
      background: var(--surface);
      border-radius: 0.5rem;
      border: 2px solid transparent;
      transition: all 0.2s ease;
    }

    .player.active {
      border-color: var(--primary-green);
      background: rgb(118 150 86 / 0.1);
    }

    .player-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .player-color {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .chess-board {
      background: var(--surface);
      padding: var(--space-4);
      border-radius: 0.75rem;
      box-shadow: var(--shadow-lg);
    }

    .board-grid {
      display: grid;
      grid-template-columns: repeat(8, 60px);
      grid-template-rows: repeat(8, 60px);
      gap: 0;
      border: 2px solid var(--dark-square);
    }

    .square {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .square.light {
      background: var(--light-square);
    }

    .square.dark {
      background: var(--dark-square);
    }

    .square:hover {
      opacity: 0.8;
    }

    .square.selected {
      box-shadow: inset 0 0 0 3px var(--primary-green);
    }

    .square.possible-move {
      box-shadow: inset 0 0 0 2px var(--info);
    }

    .piece {
      font-size: 2rem;
      user-select: none;
    }

    .square-label {
      position: absolute;
      bottom: 2px;
      right: 2px;
      font-size: 0.6rem;
      color: var(--text-light);
      font-weight: 500;
    }

    .info-panel {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .panel {
      background: var(--surface);
      border-radius: 0.75rem;
      padding: var(--space-6);
      box-shadow: var(--shadow);
    }

    .panel h3 {
      margin-bottom: var(--space-4);
      color: var(--text-primary);
    }

    .game-status p {
      margin-bottom: var(--space-2);
      color: var(--text-secondary);
    }

    .moves-list {
      max-height: 300px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .move-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-2);
      border-radius: 0.375rem;
      background: var(--surface-secondary);
      font-size: 0.875rem;
    }

    .move-number {
      font-weight: 600;
      color: var(--text-primary);
      min-width: 24px;
    }

    .move-notation {
      font-family: monospace;
      color: var(--text-primary);
      flex: 1;
    }

    .move-time {
      color: var(--text-light);
      font-size: 0.75rem;
    }

    .loading-container, .error-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--space-8);
    }

    .error-container h2 {
      color: var(--error);
      margin-bottom: var(--space-4);
    }

    @media (max-width: 1024px) {
      .game-layout {
        grid-template-columns: 1fr;
      }
      
      .board-grid {
        grid-template-columns: repeat(8, 50px);
        grid-template-rows: repeat(8, 50px);
      }
      
      .piece {
        font-size: 1.5rem;
      }
    }
  `]
})
export class GameComponent implements OnInit, OnDestroy {
  gameSnapshot: GameSnapshot | null = null;
  currentUser: User | null = null;
  selectedSquare: string | null = null;
  possibleMoves: string[] = [];
  error = '';
  squares: string[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameService: GameService,
    private wsService: WebSocketService,
    private authService: AuthService
  ) {
    // Generate chess squares (a1-h8)
    for (let rank = 8; rank >= 1; rank--) {
      for (let file = 0; file < 8; file++) {
        const square = String.fromCharCode(97 + file) + rank;
        this.squares.push(square);
      }
    }
  }

  ngOnInit(): void {
    const gameId = this.route.snapshot.paramMap.get('id');
    if (!gameId) {
      this.error = 'ID de partie invalide';
      return;
    }

    // Get current user
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: User | null) => {
        this.currentUser = user;
      });

    // Load game data
    this.loadGame(gameId);

    // Connect to WebSocket and join game
    this.wsService.connect();
    this.wsService.joinGame(gameId);

    // Subscribe to game events
    this.wsService.gameEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (event && event.gameId === gameId) {
          this.handleGameEvent(event);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadGame(gameId: string): void {
    this.gameService.getGame(gameId).subscribe({
      next: (snapshot) => {
        this.gameSnapshot = snapshot;
      },
      error: (error) => {
        console.error('Error loading game:', error);
        this.error = 'Erreur lors du chargement de la partie';
      }
    });
  }

  private handleGameEvent(event: GameEvent): void {
    if (event.type === 'MOVE' && this.gameSnapshot) {
      // Update game state with new move
      this.gameSnapshot.fen = event.fen || this.gameSnapshot.fen;
      this.gameSnapshot.turn = event.turn || this.gameSnapshot.turn;
      
      // Add move to history if provided
      if (event.move && event.moveNo) {
        console.log('New move:', event.move);
      }
    }
  }

  onSquareClick(square: string): void {
    if (!this.gameSnapshot || !this.currentUser) return;


    const isPlayerTurn = this.isPlayerTurn();
    if (!isPlayerTurn) return;

    if (this.selectedSquare === square) {
      // Deselect
      this.selectedSquare = null;
      this.possibleMoves = [];
    } else if (this.selectedSquare && this.possibleMoves.includes(square)) {
      // Make move
      this.makeMove(this.selectedSquare, square);
      this.selectedSquare = null;
      this.possibleMoves = [];
    } else {
      // Select square
      this.selectedSquare = square;
      this.possibleMoves = this.getPossibleMoves(square);
    }
  }

  private isPlayerTurn(): boolean {
    if (!this.gameSnapshot || !this.currentUser) return false;
    
    const isWhite = this.gameSnapshot.white.id === this.currentUser.id;
    const isBlack = this.gameSnapshot.black.id === this.currentUser.id;
    
    return (this.gameSnapshot.turn === 'WHITE' && isWhite) || 
           (this.gameSnapshot.turn === 'BLACK' && isBlack);
  }

  private makeMove(from: string, to: string): void {
    if (!this.gameSnapshot) return;
    
    this.wsService.makeMove(this.gameSnapshot.gameId, from, to);
  }

  private getPossibleMoves(square: string): string[] {

    const file = square.charCodeAt(0) - 97;
    const rank = parseInt(square[1]);
    const moves: string[] = [];
    

    for (let f = Math.max(0, file - 1); f <= Math.min(7, file + 1); f++) {
      for (let r = Math.max(1, rank - 1); r <= Math.min(8, rank + 1); r++) {
        const move = String.fromCharCode(97 + f) + r;
        if (move !== square) {
          moves.push(move);
        }
      }
    }
    
    return moves;
  }

  getPiece(square: string): string | null {

    if (!this.gameSnapshot) return null;
    
    // For demo, show initial position pieces
    const initialPieces: { [key: string]: string } = {
      'a1': 'R', 'b1': 'N', 'c1': 'B', 'd1': 'Q', 'e1': 'K', 'f1': 'B', 'g1': 'N', 'h1': 'R',
      'a2': 'P', 'b2': 'P', 'c2': 'P', 'd2': 'P', 'e2': 'P', 'f2': 'P', 'g2': 'P', 'h2': 'P',
      'a7': 'p', 'b7': 'p', 'c7': 'p', 'd7': 'p', 'e7': 'p', 'f7': 'p', 'g7': 'p', 'h7': 'p',
      'a8': 'r', 'b8': 'n', 'c8': 'b', 'd8': 'q', 'e8': 'k', 'f8': 'b', 'g8': 'n', 'h8': 'r'
    };
    
    return initialPieces[square] || null;
  }

  getPieceSymbol(piece: string): string {
    const symbols: { [key: string]: string } = {
      'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
      'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'
    };
    return symbols[piece] || piece;
  }

  isLightSquare(index: number): boolean {
    const row = Math.floor(index / 8);
    const col = index % 8;
    return (row + col) % 2 === 0;
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'CREATED': 'Créée',
      'ONGOING': 'En cours',
      'FINISHED': 'Terminée',
      'ABORTED': 'Abandonnée'
    };
    return statusMap[status] || status;
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  }

  goToLobby(): void {
    this.router.navigate(['/lobby']);
  }
}