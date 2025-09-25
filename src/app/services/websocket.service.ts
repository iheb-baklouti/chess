import { Injectable } from '@angular/core';
import { Client, StompConfig } from '@stomp/stompjs';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';
import * as SockJS from 'sockjs-client';

export interface OnlineUser {
    id: string;
    username: string;
    status: string;
}

export interface OnlineUsersMessage {
    users: OnlineUser[];
    timestamp: string;
}

export interface InvitationMessage {
    id: string;
    fromUser: {
        id: string;
        username: string;
    };
    createdAt: string;
}

export interface InvitationResult {
    invitationId: string;
    status: string;
    gameId?: string;
    message: string;
}

export interface GameEvent {
    type: string;
    gameId: string;
    byUserId: string;
    move?: {
        from: string;
        to: string;
        promotion?: string;
    };
    moveNo?: number;
    fen?: string;
    turn?: string;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class WebSocketService {
    private client: Client | null = null;
    private connected = new BehaviorSubject<boolean>(false);
    private onlineUsers = new BehaviorSubject<OnlineUser[]>([]);
    private invitations = new BehaviorSubject<InvitationMessage[]>([]);
    private gameEvents = new BehaviorSubject<GameEvent | null>(null);

    public connected$ = this.connected.asObservable();
    public onlineUsers$ = this.onlineUsers.asObservable();
    public invitations$ = this.invitations.asObservable();
    public gameEvents$ = this.gameEvents.asObservable();

    constructor(private authService: AuthService) {}

    connect(): void {
        const token = this.authService.getToken();
        if (!token || this.connected.value) {
            console.log('WebSocket connection skipped:', { hasToken: !!token, isConnected: this.connected.value });
            return;
        }

        // Check if backend is running first
        this.checkBackendHealth().then(isHealthy => {
            if (!isHealthy) {
                console.error('Backend is not running! Please start the Spring Boot backend first.');
                return;
            }
            this.connectWebSocket(token);
        });
    }

    private async checkBackendHealth(): Promise<boolean> {
        try {
            const response = await fetch(`http://localhost:8080/actuator/health`, {
                method: 'GET',
                signal: AbortSignal.timeout(5000)
            });
            console.log('Backend health check response:', response.status);
            return response.ok;
        } catch (error) {
            console.error('Backend health check failed:', error);
            return false;
        }
    }

    private connectWebSocket(token: string): void {
        console.log('Attempting WebSocket connection to:', environment.wsUrl);

        const stompConfig: StompConfig = {
            webSocketFactory: () => new SockJS(environment.wsUrl),
            connectHeaders: {
                Authorization: `Bearer ${token}`
            },
            debug: (str) => console.log('STOMP: ' + str),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            onConnect: () => {
                console.log('WebSocket connected');
                this.connected.next(true);
                this.subscribeToTopics();
                // Request current online users after connection
                setTimeout(() => {
                    this.requestOnlineUsers();
                }, 1000);
            },
            onDisconnect: () => {
                console.log('WebSocket disconnected');
                this.connected.next(false);
                this.onlineUsers.next([]);
            },
            onStompError: (frame) => {
                console.error('STOMP error details:', frame);
                console.error('STOMP error frame headers:', frame.headers);
                console.error('STOMP error frame body:', frame.body);
                this.connected.next(false);
            }
        };

        this.client = new Client(stompConfig);
        this.client.activate();
    }

    private subscribeToTopics(): void {
        if (!this.client) return;

        console.log('Subscribing to WebSocket topics...');

        // Subscribe to online users updates
        this.client.subscribe('/topic/online', (message) => {
            try {
                console.log('Online users message received:', message.body);
                const data: OnlineUsersMessage = JSON.parse(message.body);
                console.log('Parsed online users:', data.users);
                this.onlineUsers.next(data.users);
            } catch (error) {
                console.error('Error parsing online users message:', error);
            }
        });

        // Subscribe to personal invitations
        this.client.subscribe('/user/queue/invitations', (message) => {
            try {
                console.log('Invitation message received:', message.body);
                const data = JSON.parse(message.body);

                if (data.fromUser) {
                    // It's an invitation message
                    const invitation: InvitationMessage = data;
                    const currentInvitations = this.invitations.value;
                    this.invitations.next([...currentInvitations, invitation]);
                } else if (data.status) {
                    // It's an invitation result
                    const result: InvitationResult = data;
                    console.log('Invitation result:', result);

                    if (result.status === 'ACCEPTED' && result.gameId) {
                        // Navigate to game
                        window.location.href = `/game/${result.gameId}`;
                    }
                }
            } catch (error) {
                console.error('Error parsing invitation message:', error);
            }
        });
    }

    private requestOnlineUsers(): void {
        if (this.client && this.connected.value) {
            console.log('Requesting current online users...');
            this.client.publish({
                destination: '/app/users/online',
                body: JSON.stringify({})
            });
        }
    }

    sendInvitation(toUserId: string): void {
        if (this.client && this.connected.value) {
            console.log('Sending invitation to user:', toUserId);
            this.client.publish({
                destination: '/app/invitations/send',
                body: JSON.stringify({ toUserId })
            });
        } else {
            console.error('Cannot send invitation: WebSocket not connected');
        }
    }

    respondToInvitation(invitationId: string, accept: boolean): void {
        if (this.client && this.connected.value) {
            console.log('Responding to invitation:', { invitationId, accept });
            this.client.publish({
                destination: `/app/invitations/${invitationId}/respond`,
                body: JSON.stringify({ accept })
            });

            // Remove invitation from list
            const currentInvitations = this.invitations.value;
            this.invitations.next(currentInvitations.filter(inv => inv.id !== invitationId));
        } else {
            console.error('Cannot respond to invitation: WebSocket not connected');
        }
    }

    joinGame(gameId: string): void {
        if (this.client && this.connected.value) {
            console.log('Joining game:', gameId);
            this.client.publish({
                destination: `/app/games/${gameId}/join`,
                body: JSON.stringify({})
            });

            // Subscribe to game events
            this.client.subscribe(`/topic/games/${gameId}`, (message) => {
                try {
                    console.log('Game event received:', message.body);
                    const event: GameEvent = JSON.parse(message.body);
                    this.gameEvents.next(event);
                } catch (error) {
                    console.error('Error parsing game event:', error);
                }
            });
        }
    }

    makeMove(gameId: string, from: string, to: string, promotion?: string): void {
        if (this.client && this.connected.value) {
            console.log('Making move:', { gameId, from, to, promotion });
            this.client.publish({
                destination: `/app/games/${gameId}/move`,
                body: JSON.stringify({ from, to, promotion })
            });
        } else {
            console.error('Cannot make move: WebSocket not connected');
        }
    }

    disconnect(): void {
        if (this.client) {
            this.client.deactivate();
            this.connected.next(false);
            this.client = null;
        }
    }
}