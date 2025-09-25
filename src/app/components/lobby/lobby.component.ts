import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService, User } from '../../services/auth.service';
import { WebSocketService, OnlineUser, InvitationMessage } from '../../services/websocket.service';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="lobby-container">
      <header class="lobby-header">
        <div class="header-content">
          <h1>Chess Multiplayer</h1>
          <div class="user-info" *ngIf="currentUser">
            <span class="welcome">Bienvenue, {{ currentUser.username }}!</span>
            <button class="btn btn-secondary btn-sm" (click)="logout()">
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main class="lobby-main">
        <div class="lobby-grid">
          <!-- Online Users Panel -->
          <div class="panel">
            <h3>Joueurs en ligne</h3>
            <div class="connection-status">
              <span class="status-indicator" [class.connected]="isConnected" [class.disconnected]="!isConnected"></span>
              {{ isConnected ? 'Connecté' : 'Déconnecté' }}
            </div>
            
            <div class="users-list" *ngIf="onlineUsers.length > 0; else noUsers">
              <div 
                class="user-item" 
                *ngFor="let user of onlineUsers"
                [class.current-user]="user.id === currentUser?.id">
                <div class="user-info">
                  <span class="username">{{ user.username }}</span>
                  <span class="badge badge-online">En ligne</span>
                </div>
                <button 
                  class="btn btn-primary btn-sm"
                  *ngIf="user.id !== currentUser?.id"
                  (click)="inviteUser(user.id)"
                  [disabled]="!isConnected">
                  Inviter
                </button>
              </div>
            </div>
            
            <ng-template #noUsers>
              <div class="empty-state">
                <p>Aucun autre joueur en ligne</p>
              </div>
            </ng-template>
          </div>

          <!-- Invitations Panel -->
          <div class="panel">
            <h3>Invitations</h3>
            
            <div class="invitations-list" *ngIf="invitations.length > 0; else noInvitations">
              <div class="invitation-item" *ngFor="let invitation of invitations">
                <div class="invitation-info">
                  <strong>{{ invitation.fromUser.username }}</strong>
                  <span>vous invite à jouer</span>
                  <small class="invitation-time">{{ formatTime(invitation.createdAt) }}</small>
                </div>
                <div class="invitation-actions">
                  <button 
                    class="btn btn-success btn-sm"
                    (click)="respondToInvitation(invitation.id, true)">
                    Accepter
                  </button>
                  <button 
                    class="btn btn-error btn-sm"
                    (click)="respondToInvitation(invitation.id, false)">
                    Refuser
                  </button>
                </div>
              </div>
            </div>
            
            <ng-template #noInvitations>
              <div class="empty-state">
                <p>Aucune invitation en attente</p>
              </div>
            </ng-template>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .lobby-container {
      min-height: 100vh;
      background: var(--background);
    }

    .lobby-header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: var(--space-4) 0;
    }

    .header-content {
      max-width: 1200px;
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

    .user-info {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .welcome {
      color: var(--text-secondary);
      font-weight: 500;
    }

    .lobby-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: var(--space-8) var(--space-6);
    }

    .lobby-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-8);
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

    .connection-status {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-4);
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .status-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .status-indicator.connected {
      background: var(--success);
    }

    .status-indicator.disconnected {
      background: var(--error);
    }

    .users-list, .invitations-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .user-item, .invitation-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-3);
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      transition: all 0.2s ease;
    }

    .user-item:hover, .invitation-item:hover {
      border-color: var(--primary-green);
      background: rgb(118 150 86 / 0.05);
    }

    .user-item.current-user {
      background: var(--surface-secondary);
      border-color: var(--primary-green);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .username {
      font-weight: 500;
      color: var(--text-primary);
    }

    .invitation-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .invitation-time {
      color: var(--text-light);
      font-size: 0.75rem;
    }

    .invitation-actions {
      display: flex;
      gap: var(--space-2);
    }

    .empty-state {
      text-align: center;
      padding: var(--space-8);
      color: var(--text-secondary);
    }

    @media (max-width: 768px) {
      .lobby-grid {
        grid-template-columns: 1fr;
      }
      
      .header-content {
        flex-direction: column;
        gap: var(--space-4);
        text-align: center;
      }
    }
  `]
})
export class LobbyComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  onlineUsers: OnlineUser[] = [];
  invitations: InvitationMessage[] = [];
  isConnected = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private wsService: WebSocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('Lobby component initialized');

    // Get current user
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: User | null) => {
        console.log('Current user in lobby:', user);
        this.currentUser = user;
        if (user) {
          console.log('Connecting to WebSocket...');
          this.wsService.connect();
        }
      });

    // Subscribe to WebSocket connection status
    this.wsService.connected$
      .pipe(takeUntil(this.destroy$))
      .subscribe(connected => {
        console.log('WebSocket connection status:', connected);
        this.isConnected = connected;
      });

    // Subscribe to online users
    this.wsService.onlineUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        console.log('Online users updated:', users);
        this.onlineUsers = users;
      });

    // Subscribe to invitations
    this.wsService.invitations$
      .pipe(takeUntil(this.destroy$))
      .subscribe(invitations => {
        console.log('Invitations updated:', invitations);
        this.invitations = invitations;
      });

    // Load current user if not already loaded
    if (!this.currentUser) {
      console.log('Loading current user...');
      this.authService.loadCurrentUser().subscribe();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.wsService.disconnect();
  }

  inviteUser(userId: string): void {
    console.log('Inviting user:', userId);
    this.wsService.sendInvitation(userId);
  }

  respondToInvitation(invitationId: string, accept: boolean): void {
    console.log('Responding to invitation:', { invitationId, accept });
    this.wsService.respondToInvitation(invitationId, accept);
  }

  logout(): void {
    this.wsService.disconnect();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}