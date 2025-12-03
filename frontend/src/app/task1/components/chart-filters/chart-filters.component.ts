import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartFilters, ChartSorting } from '../../../shared/types/chart.types';

@Component({
  selector: 'app-chart-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filters-section">
      <div class="filters-container">
        <div class="filter-group">
          <label for="sunSignFilter" class="filter-label">Sun Sign</label>
          <select id="sunSignFilter" [(ngModel)]="filters.sunSign" (change)="onFilterChange()" class="filter-select">
            <option value="">All Signs</option>
            <option *ngFor="let sign of zodiacSigns" [value]="sign">{{ sign }}</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label for="isPublicFilter" class="filter-label">Visibility</label>
          <select id="isPublicFilter" [(ngModel)]="filters.isPublic" (change)="onFilterChange()" class="filter-select">
            <option value="">All Charts</option>
            <option value="true">Public Only</option>
            <option value="false">Private Only</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label for="sortBy" class="filter-label">Sort By</label>
          <select id="sortBy" [(ngModel)]="sorting.sortBy" (change)="onSortChange()" class="filter-select">
            <option value="createdAt">Date Created</option>
            <option value="name">Name</option>
            <option value="sunSign">Sun Sign</option>
            <option value="birthDate">Birth Date</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label for="sortOrder" class="filter-label">Order</label>
          <select id="sortOrder" [(ngModel)]="sorting.sortOrder" (change)="onSortChange()" class="filter-select">
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
        
        <button (click)="onReset()" class="reset-filters-btn">Reset Filters</button>
      </div>
    </div>
  `,
  styles: [`
    .filters-section {
      margin-bottom: 2rem;
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .filters-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
      align-items: end;
      width: 100%;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;
    }

    .filter-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .filter-select {
      width: 100%;
      padding: 0.625rem 2.5rem 0.625rem 1rem;
      margin: 0;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.9375rem;
      font-weight: 500;
      color: #1e293b;
      background: white;
      cursor: pointer;
      transition: all 0.2s ease;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 1rem center;
      background-size: 12px;
    }

    .filter-select:hover {
      border-color: #cbd5e1;
    }

    .filter-select:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    .reset-filters-btn {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      border: 2px solid transparent;
      color: white;
      padding: 0.625rem 1.5rem;
      border-radius: 8px;
      font-size: 0.9375rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      height: 42px;
      align-self: end;
      box-shadow: 0 2px 4px rgba(139, 92, 246, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
    }

    .reset-filters-btn:hover {
      background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    }

    .reset-filters-btn:active {
      transform: translateY(0);
      box-shadow: 0 2px 4px rgba(139, 92, 246, 0.3);
    }

    @media (max-width: 1024px) {
      .filters-container {
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      }
    }

    @media (max-width: 768px) {
      .filters-container {
        grid-template-columns: 1fr;
      }

      .filters-section {
        padding: 1.25rem;
      }

      .reset-filters-btn {
        width: 100%;
      }
    }

    @media (max-width: 480px) {
      .filters-section {
        padding: 1rem;
        margin-bottom: 1.5rem;
      }

      .filters-container {
        gap: 0.875rem;
      }

      .filter-select {
        font-size: 0.875rem;
        padding: 0.5rem 2rem 0.5rem 0.875rem;
      }

      .reset-filters-btn {
        padding: 0.5rem 1.25rem;
        font-size: 0.875rem;
        height: auto;
        min-height: 40px;
      }
    }
  `]
})
export class ChartFiltersComponent {
  @Input() filters!: ChartFilters;
  @Input() sorting!: ChartSorting;
  @Input() zodiacSigns: string[] = [];
  @Output() filterChange = new EventEmitter<void>();
  @Output() sortChange = new EventEmitter<void>();
  @Output() reset = new EventEmitter<void>();

  onFilterChange() {
    this.filterChange.emit();
  }

  onSortChange() {
    this.sortChange.emit();
  }

  onReset() {
    this.reset.emit();
  }
}

