import { Component, ViewChild, ChangeDetectorRef, OnInit, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxChessBoardModule, NgxChessBoardView, MoveChange } from 'ngx-chess-board';
import { environment } from '../../../environments/environment';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-chess-board',
    standalone: true,
    imports: [CommonModule, NgxChessBoardModule],
    templateUrl: './chess-board.component.html'
})
export class ChessBoardComponent implements OnInit, AfterViewInit {
    @ViewChild('board') board!: NgxChessBoardView;
    boardSize: number = 400;
    playerColor: 'light' | 'dark' = 'light';

    constructor(
        private cdr: ChangeDetectorRef,
        private route: ActivatedRoute
    ) {}

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.playerColor = params['color'] || 'light';
        });
    }

    ngAfterViewInit() {
        this.updateBoardSize();
        if (this.playerColor === 'dark') {
            this.board.reverse();
        }
        this.cdr.detectChanges();
    }

    onMoveChange(move: MoveChange) {
        // Send move to parent window with specific origin
        window.parent.postMessage({
            type: 'chessMove',
            move: move
        }, environment.originUrl);
    }

    @HostListener('window:resize')
    private updateBoardSize() {
        const newSize = Math.min(window.innerWidth * 0.95, 600);
        if (this.boardSize !== newSize) {
            this.boardSize = newSize;
        }
    }

    @HostListener('window:message', ['$event'])
    private handleMessage(event: MessageEvent) {
        // Verify the message is from our parent window and has the correct origin
        if (event.origin === environment.originUrl && event.data) {
            if (event.data.type === 'chessMove') {
                // Apply the move to this board
                this.board.move(event.data.move.move);
            } else if (event.data.type === 'loadGame' && event.data.fen) {
                // Load the game state from FEN
                this.board.setFEN(event.data.fen);
                if (this.playerColor === 'dark') {
                    this.board.reverse();
                }
            } else if (event.data.type === 'reset') {
                // Reset the board
                this.board.reset();
                if (this.playerColor === 'dark') {
                    this.board.reverse();
                }
            }
        }
    }
} 