import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get, onValue, off } from 'firebase/database';
import { environment } from '../../../environments/environment';
import { v4 as uuidv4 } from 'uuid';

interface GameState {
    fen: string;
    host: string;
    guest: string;
    isOver: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class OnlineGameService {
    private db: any;
    private gameRef: any;

    constructor() {
        const app = initializeApp(environment.firebaseConfig);
        this.db = getDatabase(app);
    }

    getUserId(): string {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            return storedUserId;
        }
        const newUserId = uuidv4();
        localStorage.setItem('userId', newUserId);
        return newUserId;
    }

    generateGameCode(): string {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    async createGame(): Promise<string> {
        const gameCode = this.generateGameCode();
        const userId = this.getUserId();
        const gameState: GameState = {
            fen: '',
            host: userId,
            guest: '',
            isOver: false
        };

        await set(ref(this.db, `games/${gameCode}`), gameState);
        return gameCode;
    }

    async joinGame(gameCode: string): Promise<{isHost: boolean, fen: string} | null> {
        const gameRef = ref(this.db, `games/${gameCode}`);
        const snapshot = await get(gameRef);
        
        if (snapshot.exists()) {
            const gameState = snapshot.val();
            const currentUserId = this.getUserId();

            // If guest property is empty
            if (currentUserId !== gameState.host && !gameState.guest) {
                await set(ref(this.db, `games/${gameCode}/guest`), currentUserId);
                return {
                    isHost: false,
                    fen: gameState.fen
                };
            }

            // If guest property is not empty
            if (currentUserId === gameState.guest || currentUserId === gameState.host) {
                return {
                    isHost: gameState.host === currentUserId,
                    fen: gameState.fen
                };
            }

            return null;
        }
        return null;
    }

    async makeMove(gameCode: string, move: any): Promise<void> {
        const gameRef = ref(this.db, `games/${gameCode}`);
        const snapshot = await get(gameRef);
        
        if (snapshot.exists()) {
            const gameState = snapshot.val();
            
            await set(ref(this.db, `games/${gameCode}`), {
                ...gameState,
                fen: move.fen,
                isOver: move.checkmate
            });
        }
    }

    subscribeToGame(gameCode: string, callback: (gameState: GameState) => void): () => void {
        const gameRef = ref(this.db, `games/${gameCode}`);
        
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                callback(snapshot.val());
            }
        });

        return () => {
            off(gameRef);
            unsubscribe();
        };
    }
} 