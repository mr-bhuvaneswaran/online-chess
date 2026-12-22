import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class HelperService {
    /**
     * Executes a callback function with a delay in development environment
     * and immediately in production environment
     * @param callback The function to execute
     */
    hmrReady(callback: () => void): void {
        if (environment.production) {
            callback();
        } else {
            // Add delay in development environment for HMR
            setTimeout(() => {
                callback();
            }, 1000);
        }
    }
} 