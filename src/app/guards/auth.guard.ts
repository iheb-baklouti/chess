import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take, tap } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    console.log('AuthGuard: Checking authentication for route:', state.url);

    return authService.currentUser$.pipe(
        take(1),
        tap(user => console.log('AuthGuard: Current user:', user)),
        map(user => {
            const isAuthenticated = user !== null || authService.isAuthenticated();
            console.log('AuthGuard: Is authenticated:', isAuthenticated);

            if (isAuthenticated) {
                return true;
            } else {
                console.log('AuthGuard: Not authenticated, redirecting to login');
                router.navigate(['/login']);
                return false;
            }
        })
    );
};