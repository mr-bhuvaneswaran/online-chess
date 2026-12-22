import { Component, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxChessBoardModule, NgxChessBoardView, MoveChange } from 'ngx-chess-board';
import { OnlineGameService } from '../../core/services/online-game.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-online-mode',
    standalone: true,
    imports: [CommonModule, NgxChessBoardModule],
    templateUrl: './online-mode.component.html'
})
export class OnlineModeComponent implements OnInit, OnDestroy {
    @ViewChild('board') board!: NgxChessBoardView;
    boardSize: number = 600;
    gameCode: string = '';
    isHost: boolean = false;
    showCopied: boolean = false;
    gameSubscription: any;
    
    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private onlineGameService: OnlineGameService,
    ) {}

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            const code = params['code'];
            if (code) {
                this.gameCode = code;
                this.joinGame(code);
            }
        });
    }

    setGameSubscription() {
        this.gameSubscription = this.onlineGameService.subscribeToGame(this.gameCode, (gameState) => {
            console.log(gameState, this.gameCode);
            if(gameState.isOver && this.gameCode) {
                console.log('checkmate');
                return this.handleCheckmate();
            }
            this.board.setFEN(gameState.fen);
            if(!this.isHost) {
                this.board.reverse();
            }
        });
    }

    createNewGame() {
        this.onlineGameService.createGame().then(gameCode => {
            this.gameCode = gameCode;
            this.isHost = true;
            this.updateUrlWithCode(gameCode);
            this.setGameSubscription();
        });
    }

    joinGame(code: string) {
        this.onlineGameService.joinGame(code).then(result => {
            if (result) {
                this.gameCode = code;
                this.isHost = result.isHost;
                this.setGameSubscription();
                setTimeout(() => {
                    this.board.setFEN(result.fen);
                });
                setTimeout(() => {
                    if(!this.isHost) {
                        this.board.reverse();
                    }
                });
                this.updateUrlWithCode(code);
            } else {
                console.log('joinGame', 'Invalid game code or game not found');
                alert('Invalid game code or game not found');
            }
        }).catch(error => {
            console.error('Error joining game:', error);
            alert('Error joining game');
        });
    }

    private updateUrlWithCode(code: string) {
        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: code ? { code } : {},
        });
    }

    private handleCheckmate() {
        const confirmNewGame = confirm('Checkmate! Game Over. Would you like to start a new game?');
        if (confirmNewGame) {
            this.gameCode = '';
            this.isHost = false;
            this.updateUrlWithCode('');
            this.board.reset();
        }
    }

    onMoveChange(move: MoveChange) {
        this.onlineGameService.makeMove(this.gameCode, move);
    }

    copyGameCode() {
        navigator.clipboard.writeText(this.gameCode);
        this.showCopied = true;
        setTimeout(() => {
            this.showCopied = false;
        }, 2000);
    }

    ngOnDestroy() {
        if (this.gameSubscription) {
            this.gameSubscription();
        }
    }
}