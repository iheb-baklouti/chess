import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, AuthResponse } from '../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    template: `
        <div class="auth-container">
            <div class="auth-card">
                <h2>Chess Multiplayer</h2>
                <p class="auth-subtitle">Créez votre compte</p>

                <form [formGroup]="signupForm" (ngSubmit)="onSubmit()">
                    <div class="form-group">
                        <label class="form-label">Nom d'utilisateur</label>
                        <input
                                type="text"
                                class="input"
                                formControlName="username"
                                placeholder="Choisissez un nom d'utilisateur"
                                [class.error]="signupForm.get('username')?.invalid && signupForm.get('username')?.touched">
                        <div class="field-error" *ngIf="signupForm.get('username')?.invalid && signupForm.get('username')?.touched">
                            <small *ngIf="signupForm.get('username')?.errors?.['required']">Le nom d'utilisateur est requis</small>
                            <small *ngIf="signupForm.get('username')?.errors?.['minlength']">Minimum 3 caractères</small>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Mot de passe</label>
                        <input
                                type="password"
                                class="input"
                                formControlName="password"
                                placeholder="Choisissez un mot de passe"
                                [class.error]="signupForm.get('password')?.invalid && signupForm.get('password')?.touched">
                        <div class="field-error" *ngIf="signupForm.get('password')?.invalid && signupForm.get('password')?.touched">
                            <small *ngIf="signupForm.get('password')?.errors?.['required']">Le mot de passe est requis</small>
                            <small *ngIf="signupForm.get('password')?.errors?.['minlength']">Minimum 3 caractères</small>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Confirmer le mot de passe</label>
                        <input
                                type="password"
                                class="input"
                                formControlName="confirmPassword"
                                placeholder="Confirmez votre mot de passe"
                                [class.error]="signupForm.get('confirmPassword')?.invalid && signupForm.get('confirmPassword')?.touched">
                        <div class="field-error" *ngIf="signupForm.get('confirmPassword')?.invalid && signupForm.get('confirmPassword')?.touched">
                            <small *ngIf="signupForm.get('confirmPassword')?.errors?.['required']">La confirmation est requise</small>
                            <small *ngIf="signupForm.errors?.['passwordMismatch']">Les mots de passe ne correspondent pas</small>
                        </div>
                    </div>

                    <button
                            type="submit"
                            class="btn btn-primary btn-full"
                            [disabled]="signupForm.invalid || loading">
                        <span class="spinner" *ngIf="loading"></span>
                        {{ loading ? 'Création...' : 'Créer le compte' }}
                    </button>

                    <div class="error-message" *ngIf="error">
                        {{ error }}
                    </div>
                </form>

                <div class="auth-footer">
                    <p>Déjà un compte ?
                        <a routerLink="/login" class="auth-link">Se connecter</a>
                    </p>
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

        .field-error {
            margin-top: var(--space-1);
        }

        .field-error small {
            color: var(--error);
            font-size: 0.75rem;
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
    `]
})
export class SignupComponent {
    signupForm: FormGroup;
    loading = false;
    error = '';

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router
    ) {
        this.signupForm = this.fb.group({
            username: ['', [Validators.required, Validators.minLength(3)]],
            password: ['', [Validators.required, Validators.minLength(3)]],
            confirmPassword: ['', [Validators.required]]
        }, { validators: this.passwordMatchValidator });
    }

    passwordMatchValidator(form: FormGroup) {
        const password = form.get('password');
        const confirmPassword = form.get('confirmPassword');

        if (password && confirmPassword && password.value !== confirmPassword.value) {
            return { passwordMismatch: true };
        }
        return null;
    }

    onSubmit(): void {
        if (this.signupForm.valid) {
            this.loading = true;
            this.error = '';

            const { username, password } = this.signupForm.value;

            this.authService.signup({ username, password }).subscribe({
                next: (response: AuthResponse) => {
                    console.log('Signup successful:', response);
                    this.loading = false;
                    // Navigate immediately after successful signup
                    this.router.navigate(['/lobby']).then(success => {
                        if (success) {
                            console.log('Navigation to lobby successful');
                        } else {
                            console.error('Navigation to lobby failed');
                        }
                    });
                },
                error: (error: HttpErrorResponse) => {
                    console.error('Signup error:', error);
                    this.error = error.error?.message || error.error || 'Erreur lors de la création du compte';
                    this.loading = false;
                }
            });
        }
    }
}