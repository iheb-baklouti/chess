import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '@environments/environment';

export interface User {
    id: string;
    username: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface SignupRequest {
    username: string;
    password: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) {
    }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        console.log('AuthService: Attempting login for user:', credentials.username);

        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
            .pipe(
                tap((response: AuthResponse) => {
                    console.log('AuthService: Login successful:', response);
                    this.setToken(response.token);
                    this.currentUserSubject.next(response.user);
                    console.log('AuthService: User state updated:', response.user);
                }),
                catchError((error: HttpErrorResponse) => {
                    console.error('AuthService: Login error:', error);
                    return throwError(() => error);
                })
            );
    }

    signup(credentials: SignupRequest): Observable<AuthResponse> {
        console.log('AuthService: Attempting signup for user:', credentials.username);

        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/signup`, credentials)
            .pipe(
                tap((response: AuthResponse) => {
                    console.log('AuthService: Signup successful:', response);
                    this.setToken(response.token);
                    this.currentUserSubject.next(response.user);
                    console.log('AuthService: User state updated:', response.user);
                }),
                catchError((error: HttpErrorResponse) => {
                    console.error('AuthService: Signup error:', error);
                    return throwError(() => error);
                })
            );
    }

    logout(): void {
        console.log('AuthService: Logging out user');
        localStorage.removeItem('token');
        this.currentUserSubject.next(null);
    }

    loadCurrentUser(): Observable<User> {
        const token = this.getToken();
        if (!token) {
            console.log('AuthService: No token found, user not authenticated');
            this.currentUserSubject.next(null);
            return of(null as any);
        }

        console.log('AuthService: Loading current user with token');

        return this.http.get<User>(`${environment.apiUrl}/me`)
            .pipe(
                tap((user: User) => {
                    console.log('AuthService: Current user loaded:', user);
                    this.currentUserSubject.next(user);
                }),
                catchError((error: HttpErrorResponse) => {
                    console.error('AuthService: Error loading current user:', error);
                    if (error.status === 401) {
                        this.logout();
                    }
                    return throwError(() => error);
                })
            );
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    setToken(token: string): void {
        localStorage.setItem('token', token);
    }

    isAuthenticated(): boolean {
        const token = this.getToken();
        return !!token;
    }

    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }
}