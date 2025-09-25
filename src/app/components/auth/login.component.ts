import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, AuthResponse } from '../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    template: `
        <div class="auth-container">
            <div class="auth-card">
                <h2>Chess Multiplayer</h2>
                <p class="auth-subtitle">Connectez-vous pour jouer</p>

                <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
                    <div class="form-group">
                        <label class="form-label">Nom d'utilisateur</label>
                        <input
                                type="text"
                                class="input"
                                formControlName="username"
                                placeholder="Entrez votre nom d'utilisateur"
                                [class.error]="loginForm.get('username')?.invalid && loginForm.get('username')?.touched">
                    </div>

                    <div class="form-group">
                        <label class="form-label">Mot de passe</label>
                        <input
                                type="password"
                                class="input"
                                formControlName="password"
                                placeholder="Entrez votre mot de passe"
                                [class.error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                    </div>

                    <button
                            type="submit"
                            class="btn btn-primary btn-full"
                            [disabled]="loginForm.invalid || loading">
                        <span class="spinner" *ngIf="loading"></span>
                        {{ loading ? 'Connexion...' : 'Se connecter' }}
                    </button>

                    <div class="error-message" *ngIf="error">
                        {{ error }}
                    </div>
                </form>

                <div class="auth-footer">
                    <p>Pas de compte ?
                        <a routerLink="/signup" class="auth-link">Créer un compte</a>
                    </p>

                    <div class="demo-accounts">
                        <p class="demo-title">Comptes de démonstration :</p>
                        <div class="demo-buttons">
                            <button class="btn btn-secondary btn-sm" (click)="loginAsDemo('alice')">
                                Alice
                            </button>
                            <button class="btn btn-secondary btn-sm" (click)="loginAsDemo('bob')">
                                Bob
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [`
        .auth-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, var(--primary-green) 0%, var(--primary-green-dark) 100%);
            padding: var(--space-4);
        }

        .auth-card {
            background: var(--surface);
            border-radius: 1rem;
            padding: var(--space-8);
            box-shadow: var(--shadow-lg);
            width: 100%;
            max-width: 400px;
        }

        .auth-card h2 {
            text-align: center;
            color: var(--text-primary);
            margin-bottom: var(--space-2);
        }

        .auth-subtitle {
            text-align: center;
            color: var(--text-secondary);
            margin-bottom: var(--space-8);
        }

        .btn-full {
            width: 100%;
            margin-bottom: var(--space-4);
        }

        .error-message {
            color: var(--error);
            text-align: center;
            font-size: 0.875rem;
            margin-top: var(--space-2);
        }

        .input.error {
            border-color: var(--error);
        }

        .auth-footer {
            text-align: center;
            margin-top: var(--space-6);
        }

        .auth-link {
            color: var(--primary-green);
            text-decoration: none;
            font-weight: 500;
        }

        .auth-link:hover {
            text-decoration: underline;
        }

        .demo-accounts {
            margin-top: var(--space-6);
            padding-top: var(--space-4);
            border-top: 1px solid var(--border);
        }

        .demo-title {
            font-size: 0.875rem;
            color: var(--text-secondary);
            margin-bottom: var(--space-3);
        }

        .demo-buttons {
            display: flex;
            gap: var(--space-3);
            justify-content: center;
        }
    `]
})
export class LoginComponent {
    loginForm: FormGroup;
    loading = false;
    error = '';

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router
    ) {
        this.loginForm = this.fb.group({
            username: ['', [Validators.required, Validators.minLength(3)]],
            password: ['', [Validators.required, Validators.minLength(3)]]
        });
    }

    onSubmit(): void {
        if (this.loginForm.valid) {
            this.loading = true;
            this.error = '';

            console.log('Attempting login with:', this.loginForm.value.username);

            this.authService.login(this.loginForm.value).subscribe({
                next: (response: AuthResponse) => {
                    console.log('Login successful:', response);
                    this.loading = false;
                    this.router.navigate(['/lobby']).then(success => {
                        if (success) {
                            console.log('Navigation to lobby successful');
                        } else {
                            console.error('Navigation to lobby failed');
                        }
                    });
                },
                error: (error: HttpErrorResponse) => {
                    console.error('Login error:', error);
                    this.error = this.getErrorMessage(error);
                    this.loading = false;
                }
            });
        }
    }

    loginAsDemo(username: 'alice' | 'bob'): void {
        this.loginForm.patchValue({
            username: username,
            password: username
        });
        this.onSubmit();
    }

    private getErrorMessage(error: HttpErrorResponse): string {
        console.log('Full error object:', error);
        if (error.error && typeof error.error === 'string') {
            return error.error;
        }
        if (error.error && error.error.message) {
            return error.error.message;
        }
        if (error.message) {
            return error.message;
        }
        if (error.status === 0) {
            return 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
        }
        if (error.status === 401) {
            return 'Nom d\'utilisateur ou mot de passe incorrect.';
        }
        if (error.status === 500) {
            return 'Erreur serveur. Veuillez réessayer plus tard.';
        }
        return 'Erreur de connexion';
    }
}