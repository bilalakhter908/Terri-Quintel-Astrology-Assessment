import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginationInfo } from '../../../shared/types/chart.types';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="pagination.totalPages > 1" class="pagination-container">
      <div class="pagination-info">
        <span>Page {{ pagination.currentPage }} of {{ pagination.totalPages }}</span>
      </div>
      <div class="pagination-controls">
        <button 
          (click)="goToPage(1)" 
          [disabled]="pagination.currentPage === 1" 
          class="pagination-btn"
          title="First Page">
          ««
        </button>
        <button 
          (click)="goToPage(pagination.currentPage - 1)" 
          [disabled]="pagination.currentPage === 1" 
          class="pagination-btn"
          title="Previous Page">
          ‹
        </button>
        
        <div class="page-numbers">
          <button 
            *ngFor="let page of pageNumbers" 
            (click)="goToPage(page)"
            [class.active]="page === pagination.currentPage"
            [class.ellipsis]="page === '...'"
            [disabled]="page === '...'"
            class="page-number-btn">
            {{ page }}
          </button>
        </div>
        
        <button 
          (click)="goToPage(pagination.currentPage + 1)" 
          [disabled]="pagination.currentPage === pagination.totalPages" 
          class="pagination-btn"
          title="Next Page">
          ›
        </button>
        <button 
          (click)="goToPage(pagination.totalPages)" 
          [disabled]="pagination.currentPage === pagination.totalPages" 
          class="pagination-btn"
          title="Last Page">
          »»
        </button>
      </div>
    </div>
  `,
  styles: [`
    .pagination-container {
      margin-top: 2rem;
      padding: 1.5rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      display: flex;
      flex-direction: column;
      gap: 1rem;
      align-items: center;
    }

    .pagination-info {
      font-size: 0.9375rem;
      color: #64748b;
      font-weight: 500;
    }

    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      justify-content: center;
    }

    .pagination-btn,
    .page-number-btn {
      padding: 0.625rem 1rem;
      min-width: 40px;
      background: white;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: #475569;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .pagination-btn:hover:not(:disabled),
    .page-number-btn:hover:not(:disabled) {
      border-color: #8b5cf6;
      color: #8b5cf6;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(139, 92, 246, 0.2);
    }

    .pagination-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .page-number-btn.active {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      color: white;
      border-color: transparent;
    }

    .page-number-btn.ellipsis {
      border: none;
      background: transparent;
      cursor: default;
      min-width: auto;
      padding: 0.625rem 0.5rem;
    }

    .page-number-btn.ellipsis:hover {
      transform: none;
      box-shadow: none;
    }

    .page-numbers {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
  `]
})
export class PaginationComponent {
  @Input() pagination!: PaginationInfo;
  @Input() pageNumbers: (number | string)[] = [];
  @Output() pageChange = new EventEmitter<number>();

  goToPage(page: number | string) {
    if (typeof page === 'number') {
      this.pageChange.emit(page);
    }
  }
}

