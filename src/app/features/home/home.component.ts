import { Component, OnInit, ViewChildren, QueryList, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';
import { GameStateService, GameState } from '../../core/services/game-state.service';
import { RouterModule } from '@angular/router';
import { NgxChessBoardModule, NgxChessBoardView, MoveChange } from 'ngx-chess-board';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, NgxChessBoardModule, RouterModule],
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
    lightIframeUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl('');
    darkIframeUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl('');
    @ViewChildren('chessIframe') iframes!: QueryList<ElementRef<HTMLIFrameElement>>;

    constructor(
        private sanitizer: DomSanitizer,
        private gameStateService: GameStateService
    ) {}

    ngOnInit() {
        // Create URLs with color parameters
        this.lightIframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `${environment.originUrl}/iframepage?color=light`
        );
        this.darkIframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `${environment.originUrl}/iframepage?color=dark`
        );

    }

    onIframeLoad(event: Event) {
        const savedState = this.gameStateService.getGameState();
        const iframeWindow = (event.target as HTMLIFrameElement).contentWindow;
        if (iframeWindow && savedState) {
            iframeWindow.postMessage({
                type: 'loadGame',
                fen: savedState.fen
            }, environment.originUrl);
        }
    }

    @HostListener('window:message', ['$event'])
    private handleMessage(event: MessageEvent) {
        // Verify the message is from one of our iframes
        const sourceIframe = this.iframes.find(iframe =>
            iframe.nativeElement.contentWindow === event.source
        );

        if (sourceIframe) {
            if (event.data && event.data.type === 'chessMove') {
                // Forward the move to the other iframe
                const targetIframe = this.iframes.find(iframe =>
                    iframe !== sourceIframe
                );

                if (targetIframe && targetIframe.nativeElement.contentWindow) {
                    if (event.data.move.checkmate) {
                        this.handleCheckmate();
                        return;
                    }

                    targetIframe.nativeElement.contentWindow.postMessage({
                        type: 'chessMove',
                        move: event.data.move
                    }, environment.originUrl);

                    // Save game state
                    this.saveGameState(event.data.move.fen);
                }
            }
        }
    }

    private handleCheckmate() {
        this.iframes.forEach(iframe => {
            iframe.nativeElement.contentWindow?.postMessage({
                type: 'reset'
            }, environment.originUrl);
        });
        const confirmNewGame = confirm('Checkmate! Game Over. Would you like to start a new game?');
        if (confirmNewGame) {
            this.gameStateService.clearGameState();
        }
    }

    private saveGameState(fen: string): void {
        const gameState: GameState = {
            fen: fen
        };

        this.gameStateService.saveGameState(gameState);
    }
} 