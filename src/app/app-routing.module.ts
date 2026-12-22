import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { ChessBoardComponent } from './features/chess-board/chess-board.component';
import { OnlineModeComponent } from './features/online-mode/online-mode.component';

const routes: Routes = [
  { path: 'mainpage', component: HomeComponent },
  { path: 'iframepage', component: ChessBoardComponent },
  { path: 'online-mode', component: OnlineModeComponent },
  { path: '', redirectTo: '/mainpage', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { } 