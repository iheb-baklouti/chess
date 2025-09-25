import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: '/lobby',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import('./components/auth/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'signup',
        loadComponent: () => import('./components/auth/signup.component').then(m => m.SignupComponent)
    },
    {
        path: 'lobby',
        loadComponent: () => import('./components/lobby/lobby.component').then(m => m.LobbyComponent),
        canActivate: [authGuard]
    },
    {
        path: 'game/:id',
        loadComponent: () => import('./components/game/game.component').then(m => m.GameComponent),
        canActivate: [authGuard]
    },
    {
        path: '**',
        redirectTo: '/lobby'
    }
];