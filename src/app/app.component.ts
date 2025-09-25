import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { OnInit, AfterViewInit } from '@angular/core';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet],
    template: `
        <router-outlet></router-outlet>
    `
})
export class AppComponent implements OnInit, AfterViewInit {
    title = 'chess-multiplayer';

    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.authService.currentUser$.subscribe(user => {
            console.log('AppComponent: User state changed:', user);
        });
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.initializeAuth();
        }, 0);
    }

    private initializeAuth(): void {
        if (this.authService.isAuthenticated()) {

            this.authService.loadCurrentUser().subscribe({
                next: (user) => {
                    if (user) {
                        if (this.router.url === '/login' || this.router.url === '/signup') {
                            this.router.navigate(['/lobby']);
                        }
                    } else {
                        this.router.navigate(['/login']);
                    }
                },
                error: (error) => {
                    this.router.navigate(['/login']);
                }
            });
        } else {
            console.log('AppComponent: No token found');
            if (this.router.url !== '/login' && this.router.url !== '/signup') {
                console.log('AppComponent: Redirecting to login');
                this.router.navigate(['/login']);
            }
        }
    }
}