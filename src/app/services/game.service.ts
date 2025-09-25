import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface GameSnapshot {
  gameId: string;
  white: {
    id: string;
    username: string;
    status?: string;
  };
  black: {
    id: string;
    username: string;
    status?: string;
  };
  turn: string;
  fen: string;
  moves: GameMove[];
  status: string;
}

export interface GameMove {
  id: number;
  gameId: string;
  moveNo: number;
  from: string;
  to: string;
  piece?: string;
  promotion?: string;
  san?: string;
  fenAfter: string;
  playedBy: string;
  playedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class GameService {

  constructor(private http: HttpClient) {}

  getGame(gameId: string): Observable<GameSnapshot> {
    return this.http.get<GameSnapshot>(`${environment.apiUrl}/games/${gameId}`)
      .pipe(
        tap(game => console.log('Game data received:', game)),
        catchError(error => {
          console.error('Get game error:', error);
          throw error;
        })
      );
  }
}