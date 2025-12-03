import { Routes } from '@angular/router';
import { Task1Component } from './task1/task1.component';
import { Task2Component } from './task2/task2.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'task1',
    pathMatch: 'full'
  },
  {
    path: 'task1',
    component: Task1Component
  },
  {
    path: 'task2',
    component: Task2Component
  },
  {
    path: '**',
    redirectTo: 'task1'
  }
];

