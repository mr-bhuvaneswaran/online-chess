import { Injectable } from '@angular/core';

export interface GameState {
    fen: string;
}

@Injectable({
    providedIn: 'root'
})
export class GameStateService {
    private readonly STORAGE_KEY = 'chess-game-state';

    saveGameState(state: GameState): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    }

    getGameState(): GameState | null {
        const savedState = localStorage.getItem(this.STORAGE_KEY);
        return savedState ? JSON.parse(savedState) : null;
    }

    clearGameState(): void {
        localStorage.removeItem(this.STORAGE_KEY);
    }
} 