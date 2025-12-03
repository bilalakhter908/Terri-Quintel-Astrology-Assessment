import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartService } from '../services/chart.service';
import { catchError, finalize } from 'rxjs/operators';
import { of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Chart, ApiResponse, ChartQueryParams, CalculateChartRequest, ChartFilters, ChartSorting, PaginationInfo } from '../shared/types/chart.types';
import { LoaderComponent } from '../shared/components/loader/loader.component';
import { ToastComponent } from '../shared/components/toast/toast.component';
import { ChartCardComponent } from './components/chart-card/chart-card.component';
import { ChartFiltersComponent } from './components/chart-filters/chart-filters.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { DeleteModalComponent } from './components/delete-modal/delete-modal.component';
import { UpdateModalComponent } from './components/update-modal/update-modal.component';

@Component({
  selector: 'app-task1',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LoaderComponent,
    ToastComponent,
    ChartCardComponent,
    ChartFiltersComponent,
    PaginationComponent,
    DeleteModalComponent,
    UpdateModalComponent
  ],
  template: `
    <div class="task1-container">
      <div class="header-section">
      <h2>Astrological Charts</h2>
      <p class="task-description">
          Browse through the collection of astrological birth charts from our database.
        </p>
      </div>
      
      <app-loader 
        *ngIf="loading && charts.length === 0"
        [title]="loaderTitle"
        [message]="loaderMessage">
      </app-loader>

      <!-- Error State -->
      <div *ngIf="error && !loading" class="error-container">
        <div class="error-content">
          <h3>Unable to Load Charts</h3>
          <p class="error-message">{{ error }}</p>
          <div class="error-actions">
            <button (click)="loadCharts()" class="retry-button" [disabled]="retrying">
              <span *ngIf="!retrying">Retry</span>
              <span *ngIf="retrying" class="button-spinner-small"></span>
            </button>
          </div>
        </div>
      </div>

      <app-chart-filters
        *ngIf="!loading && !error"
        [filters]="filters"
        [sorting]="sorting"
        [zodiacSigns]="zodiacSigns"
        (filterChange)="onFilterChange()"
        (sortChange)="onSortChange()"
        (reset)="resetFilters()">
      </app-chart-filters>

      <!-- Charts Display -->
      <div *ngIf="!loading && !error" class="charts-wrapper">
        <!-- Empty State -->
        <div *ngIf="charts.length === 0 && !loading" class="empty-state">
          <h3>No Charts Available</h3>
          <p>There are no astrological charts matching your filters.</p>
          <button (click)="resetFilters()" class="refresh-button">Reset Filters</button>
        </div>
        
        <!-- Charts Grid -->
        <div *ngIf="charts.length > 0" class="charts-section">
          <div class="charts-header">
            <span class="charts-count-badge">
              Showing {{ (currentPage - 1) * pageLimit + 1 }}-{{ getEndIndex() }} of {{ totalCount }} chart{{ totalCount !== 1 ? 's' : '' }}
            </span>
          </div>
          <div class="charts-grid">
            <app-chart-card
              *ngFor="let chart of charts; trackBy: trackByChartId"
              [chart]="chart"
              [isMenuOpen]="openMenuId === (chart._id || chart.id)"
              [formattedDate]="formatDate(chart.birthDate)"
              [planetsList]="getPlanetsList(chart.planets)"
              (menuToggle)="toggleMenu(chart._id || chart.id)"
              (update)="openUpdateModal(chart)"
              (delete)="openDeleteModal(chart)">
            </app-chart-card>
          </div>
          
          <app-pagination
            *ngIf="totalPages > 1"
            [pagination]="paginationInfo"
            [pageNumbers]="getPageNumbers()"
            (pageChange)="goToPage($event)">
          </app-pagination>
        </div>
      </div>
      
      <!-- Loading Overlay for Pagination/Filter Changes -->
      <div *ngIf="loading && charts.length > 0" class="loading-overlay">
        <div class="loading-spinner-small"></div>
      </div>

      <app-delete-modal
        [show]="showDeleteModal"
        [chart]="chartToDelete"
        [deleting]="deleting"
        (close)="closeDeleteModal()"
        (confirm)="confirmDelete()">
      </app-delete-modal>

      <app-update-modal
        [show]="showUpdateModal"
        [chart]="chartToUpdate"
        [updating]="updating"
        [maxDate]="maxDate"
        [minDate]="minDate"
        (close)="closeUpdateModal()"
        (submit)="onUpdateSubmit($event)">
      </app-update-modal>

      <app-toast
        [show]="!!toastMessage"
        [message]="toastMessage || ''"
        [type]="toastType"
        (close)="hideToast()">
      </app-toast>
    </div>
  `,
  styles: [`
    .task1-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem 1rem;
      min-height: calc(100vh - 200px);
      width: 100%;
      overflow-x: hidden;
      box-sizing: border-box;
    }

    .header-section {
      margin-bottom: 2.5rem;
      text-align: center;
    }

    h2 {
      color: #1a202c;
      margin-bottom: 0.75rem;
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .task-description {
      color: #64748b;
      margin: 0;
      font-size: 1.1rem;
      line-height: 1.6;
    }

    /* Full Screen Loader */
    .fullscreen-loader-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(8px);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .loader-container {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .loader-wrapper {
      text-align: center;
      color: white;
    }

    .spinner-ring {
      position: relative;
      width: 120px;
      height: 120px;
      margin: 0 auto 2rem;
    }

    .ring {
      position: absolute;
      width: 100%;
      height: 100%;
      border: 4px solid transparent;
      border-top-color: #8b5cf6;
      border-radius: 50%;
      animation: spinRing 1.5s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    }

    .ring:nth-child(1) {
      animation-delay: 0s;
      border-top-color: #8b5cf6;
    }

    .ring:nth-child(2) {
      width: 80%;
      height: 80%;
      top: 10%;
      left: 10%;
      animation-delay: -0.5s;
      border-top-color: #6366f1;
    }

    .ring:nth-child(3) {
      width: 60%;
      height: 60%;
      top: 20%;
      left: 20%;
      animation-delay: -1s;
      border-top-color: #3b82f6;
    }

    @keyframes spinRing {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }

    .loader-content {
      margin-top: 1.5rem;
    }

    .loader-title {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0 0 0.75rem 0;
      background: linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .loader-text {
      font-size: 1rem;
      color: #cbd5e1;
      margin: 0 0 1.5rem 0;
      font-weight: 400;
    }

    .loader-dots {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
    }

    .loader-dots span {
      width: 10px;
      height: 10px;
      background: #8b5cf6;
      border-radius: 50%;
      animation: dotPulse 1.4s ease-in-out infinite;
    }

    .loader-dots span:nth-child(1) {
      animation-delay: 0s;
    }

    .loader-dots span:nth-child(2) {
      animation-delay: 0.2s;
      background: #6366f1;
    }

    .loader-dots span:nth-child(3) {
      animation-delay: 0.4s;
      background: #3b82f6;
    }

    @keyframes dotPulse {
      0%, 80%, 100% {
        transform: scale(0.8);
        opacity: 0.5;
      }
      40% {
        transform: scale(1.2);
        opacity: 1;
      }
    }

    /* Error State */
    .error-container {
      background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
      border: 2px solid #f87171;
      border-radius: 16px;
      padding: 3rem 2rem;
      margin: 2rem 0;
      text-align: center;
    }

    .error-content {
      max-width: 500px;
      margin: 0 auto;
    }

    .error-content h3 {
      color: #dc2626;
      margin-bottom: 0.75rem;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .error-message {
      color: #7f1d1d;
      margin-bottom: 1.5rem;
      font-size: 1rem;
      line-height: 1.6;
    }

    .error-actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
    }

    .retry-button {
      background: #dc2626;
      color: white;
      border: none;
      padding: 0.875rem 2rem;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .retry-button:hover:not(:disabled) {
      background: #b91c1c;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
    }

    .retry-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .button-spinner-small {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top: 2px solid white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
      display: inline-block;
    }

    /* Filters Section */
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
      line-height: 1.5;
      background: white;
      color: #1e293b;
      cursor: pointer;
      transition: all 0.2s ease;
      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23475569' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.875rem center;
      background-size: 12px;
      min-height: 2.75rem;
      box-sizing: border-box;
      position: relative;
      display: block;
    }

    .filter-select:hover {
      border-color: #8b5cf6;
    }

    .filter-select:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    .reset-filters-btn {
      padding: 0.625rem 1.5rem;
      min-height: 2.75rem;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 0.9375rem;
      line-height: 1.5;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      align-self: end;
      display: flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
      box-shadow: 0 2px 4px rgba(139, 92, 246, 0.2);
      box-sizing: border-box;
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

    /* Loading Overlay for Pagination */
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(15, 23, 42, 0.5);
      backdrop-filter: blur(4px);
      z-index: 9998;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .loading-spinner-small {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(139, 92, 246, 0.2);
      border-top-color: #8b5cf6;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Pagination */
    .pagination-container {
      margin-top: 3rem;
      padding-top: 2rem;
      border-top: 2px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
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

    /* Charts Section */
    .charts-section {
      margin-top: 2rem;
    }

    .charts-header {
      margin-bottom: 1.5rem;
      padding-left: 1rem;
    }

    .charts-count-badge {
      display: inline-flex;
      align-items: center;
      background: linear-gradient(135deg, #e0f2fe 0%, #e0f7fa 50%, #f3e8ff 100%);
      color: #6d28d9;
      padding: 0.625rem 1.25rem;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
      letter-spacing: 0.025em;
      transition: all 0.3s ease;
      position: relative;
      border: 2px solid transparent;
      background-clip: padding-box;
    }

    .charts-count-badge::before {
      content: '';
      position: absolute;
      top: -2px;
      left: -2px;
      right: -2px;
      bottom: -2px;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      border-radius: 20px;
      z-index: -1;
      transition: all 0.3s ease;
    }

    .charts-count-badge:hover {
      transform: translateY(-2px);
      color: #5b21b6;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2),
                  0 2px 4px rgba(99, 102, 241, 0.15);
    }

    .charts-count-badge:hover::before {
      background: linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #2563eb 100%);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3),
                  0 2px 4px rgba(99, 102, 241, 0.2);
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 2rem;
    }

    @media (max-width: 768px) {
      .charts-grid {
        grid-template-columns: 1fr;
      }
    }

    /* Chart Card */
    .chart-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      overflow: hidden;
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
                  box-shadow 0.4s cubic-bezier(0.4, 0, 0.2, 1),
                  border-color 0.4s ease;
      border: 1px solid #e5e7eb;
      position: relative;
      cursor: pointer;
    }

    .chart-card:hover {
      transform: translateY(-8px) scale(1.01);
      box-shadow: 0 25px 50px -12px rgba(139, 92, 246, 0.25), 
                  0 10px 15px -3px rgba(99, 102, 241, 0.15),
                  0 0 0 1px rgba(139, 92, 246, 0.2);
      border-color: rgba(139, 92, 246, 0.4);
    }

    .chart-card:active {
      transform: translateY(-4px) scale(1.005);
      transition: transform 0.2s ease;
    }

    .chart-card:hover .card-header {
      animation-duration: 3s;
    }

    .card-header {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      background-size: 200% 200%;
      animation: gradientShift 6s ease infinite;
      color: white;
      padding: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .chart-name {
      margin: 0;
      font-size: 1.375rem;
      font-weight: 700;
      flex: 1;
    }

    .public-badge {
      background: rgba(255, 255, 255, 0.25);
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      backdrop-filter: blur(10px);
      margin-left: 1rem;
      white-space: nowrap;
    }

    .card-body {
      padding: 1.75rem;
    }

    .info-section {
      margin-bottom: 2rem;
    }

    .info-section:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: #8b5cf6;
      margin: 0 0 1rem 0;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: flex;
      align-items: center;
    }

    .info-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
      border-bottom: 1px solid #f1f5f9;
    }

    .info-item:last-child {
      border-bottom: none;
    }

    .info-label {
      font-weight: 600;
      color: #64748b;
      font-size: 0.875rem;
    }

    .info-value {
      color: #1e293b;
      font-weight: 500;
      text-align: right;
      max-width: 60%;
      word-break: break-word;
    }

    .signs-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.875rem;
    }

    .sign-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }

    .sign-item:nth-child(3) {
      grid-column: span 1;
    }

    .sign-label {
      font-size: 0.75rem;
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .sign-badge {
      padding: 0.625rem 1rem;
      border-radius: 12px;
      font-weight: 700;
      font-size: 0.875rem;
      text-align: center;
      min-width: 90px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .sign-badge.sun {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      color: #92400e;
      border: 1px solid #fbbf24;
    }

    .sign-badge.moon {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      color: #3730a3;
      border: 1px solid #6366f1;
    }

    .sign-badge.rising {
      background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
      color: #6b21a8;
      border: 1px solid #a855f7;
    }

    .planets-list {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .planet-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.875rem;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 10px;
      border: 1px solid #e2e8f0;
      transition: all 0.2s ease;
    }

    .planet-item:hover {
      background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
      transform: translateX(4px);
    }

    .planet-name {
      font-weight: 700;
      color: #1e293b;
      font-size: 0.9375rem;
      min-width: 100px;
    }

    .planet-details {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .planet-sign {
      color: #8b5cf6;
      font-weight: 600;
      font-size: 0.875rem;
    }

    .planet-degree {
      color: #64748b;
      font-size: 0.875rem;
      font-weight: 500;
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 5rem 2rem;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .empty-state h3 {
      color: #1e293b;
      margin-bottom: 0.5rem;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .empty-state p {
      color: #64748b;
      margin-bottom: 1.5rem;
      font-size: 1rem;
    }

    .refresh-button {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      color: white;
      border: none;
      padding: 0.875rem 2rem;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .refresh-button:hover {
      background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    }

    /* Responsive Design */
    @media (max-width: 1024px) {
      .charts-grid {
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1.5rem;
      }

      .filters-container {
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      }
    }

    @media (max-width: 768px) {
      .task1-container {
        padding: 1.5rem 1rem;
      }

      h2 {
        font-size: 2rem;
      }

      .filters-section {
        padding: 1.25rem;
      }

      .filters-container {
        grid-template-columns: 1fr;
        gap: 1.25rem;
      }

      .reset-filters-btn {
        width: 100%;
        align-self: stretch;
      }

      .charts-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .signs-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
      }

      .sign-item:nth-child(3) {
        grid-column: 1 / -1;
      }

      .pagination-container {
        margin-top: 2rem;
        padding-top: 1.5rem;
      }

      .pagination-controls {
        gap: 0.375rem;
      }

      .pagination-btn,
      .page-number-btn {
        padding: 0.5rem 0.75rem;
        min-width: 36px;
        font-size: 0.875rem;
      }

      .page-numbers {
        gap: 0.375rem;
      }
    }

    @media (max-width: 480px) {
      .task1-container {
        padding: 1rem 0.75rem;
        width: 100%;
        overflow-x: hidden;
      }

      h2 {
        font-size: 1.75rem;
      }

      .filters-section {
        padding: 1rem;
        width: 100%;
        box-sizing: border-box;
      }

      .card-body {
        padding: 1.25rem;
      }

      .info-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
      }

      .info-value {
        max-width: 100%;
        text-align: left;
      }

      .signs-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
      }

      .sign-item:nth-child(3) {
        grid-column: 1 / -1;
      }

      .sign-badge {
        min-width: auto;
        width: 100%;
      }

      .pagination-controls {
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .pagination-btn,
      .page-number-btn {
        padding: 0.5rem 0.625rem;
        min-width: 32px;
        font-size: 0.8125rem;
      }

      .page-number-btn.ellipsis {
        padding: 0.5rem 0.25rem;
      }

      .charts-count-badge {
        font-size: 0.8125rem;
        padding: 0.5rem 1rem;
      }

      .modal-container {
        max-width: 95%;
        margin: 1rem;
      }

      .delete-body,
      .modal-body {
        padding: 1.25rem 1rem;
      }

      .modal-header {
        padding: 1.25rem 1rem;
      }

      .trash-icon-wrapper,
      .update-icon-wrapper {
        width: 40px;
        height: 40px;
      }

      .modal-title {
        font-size: 1.25rem;
      }

      .chart-name-preview {
        padding: 0.625rem 0.875rem;
        font-size: 0.9375rem;
      }

      .modal-footer {
        padding: 1.25rem 1rem;
        flex-direction: column-reverse;
      }

      .modal-btn {
        width: 100%;
        justify-content: center;
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .menu-container {
      position: relative;
    }

    .menu-trigger {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      border-radius: 6px;
      padding: 0.5rem;
      cursor: pointer;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .menu-trigger:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(1.1);
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 0.5rem);
      right: 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      min-width: 150px;
      z-index: 1000;
      overflow: hidden;
      animation: fadeInDown 0.2s ease;
    }

    @keyframes fadeInDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .dropdown-item {
      width: 100%;
      padding: 0.75rem 1rem;
      border: none;
      background: white;
      color: #1e293b;
      font-size: 0.9375rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      transition: background 0.2s ease;
      text-align: left;
    }

    .dropdown-item:hover {
      background: #f1f5f9;
    }

    .dropdown-item.delete-item {
      color: #ef4444;
    }

    .dropdown-item.delete-item:hover {
      background: #fef2f2;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(4px);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      animation: fadeIn 0.2s ease;
    }

    .modal-container {
      background: white;
      border-radius: 16px;
      max-width: 500px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      animation: slideUp 0.3s ease;
    }

    .update-modal {
      max-width: 600px;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .modal-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e293b;
    }

    .modal-close {
      background: none;
      border: none;
      padding: 0.5rem;
      cursor: pointer;
      color: #64748b;
      border-radius: 6px;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-close:hover {
      background: #f1f5f9;
      color: #1e293b;
    }

    .modal-body {
      padding: 1.5rem;
    }

    .delete-header {
      background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
      border-bottom: 2px solid #f87171;
    }

    .update-header {
      background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%);
      border-bottom: 2px solid #8b5cf6;
    }

    .update-icon-wrapper {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .modal-title-wrapper {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .trash-icon-wrapper {
      width: 48px;
      height: 48px;
      background: #ef4444;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }

    .delete-body {
      padding: 2rem 1.5rem;
    }

    .delete-content {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      align-items: center;
      text-align: center;
    }

    .delete-message {
      font-size: 1rem;
      color: #475569;
      line-height: 1.6;
      margin: 0;
    }

    .chart-name-preview {
      font-weight: 600;
      color: #8b5cf6;
      font-size: 1rem;
      margin: 1rem 0 0 0;
      padding: 0.75rem 1rem;
      background: #f1f5f9;
      border-radius: 8px;
      border-left: 3px solid #8b5cf6;
    }

    .modal-footer {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
      padding: 1.5rem;
      border-top: 1px solid #e2e8f0;
    }

    .modal-btn {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .cancel-btn {
      background: #f1f5f9;
      color: #475569;
    }

    .cancel-btn:hover {
      background: #e2e8f0;
    }

    .delete-btn {
      background: #ef4444;
      color: white;
    }

    .delete-btn:hover:not(:disabled) {
      background: #dc2626;
    }

    .update-btn {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      color: white;
    }

    .update-btn:hover:not(:disabled) {
      background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
    }

    .modal-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .update-form .form-group {
      margin-bottom: 1.5rem;
    }

    .update-form .form-label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #475569;
      margin-bottom: 0.5rem;
    }

    .update-form .required {
      color: #ef4444;
    }

    .update-form .form-control {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.9375rem;
      transition: all 0.2s ease;
      box-sizing: border-box;
    }

    .update-form .form-control:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    .update-form .form-control.invalid {
      border-color: #ef4444;
      background: #fef2f2;
    }

    .update-form .error-message {
      color: #ef4444;
      font-size: 0.875rem;
      margin-top: 0.5rem;
      display: block;
    }

    .update-form .input-wrapper {
      position: relative;
      width: 100%;
    }

    .update-form .input-icon {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      pointer-events: none;
      z-index: 1;
    }

    .update-form .date-time-input {
      padding-right: 2.5rem;
      -webkit-appearance: none;
      appearance: none;
    }

    .update-form .date-time-input::-webkit-calendar-picker-indicator {
      display: none;
      opacity: 0;
      width: 0;
      height: 0;
    }

    .update-form .date-time-input::-moz-calendar-picker-indicator {
      display: none;
      opacity: 0;
      width: 0;
      height: 0;
    }

    .delete-modal {
      max-width: 480px;
    }

    .delete-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .delete-btn svg {
      flex-shrink: 0;
    }

    .toast-container {
      position: fixed;
      top: 114px;
      right: 1.5rem;
      z-index: 10001;
      animation: slideInRight 0.3s ease;
    }

    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(100%);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .toast {
      background: white;
      border-radius: 12px;
      padding: 1rem 1.25rem;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 300px;
      max-width: 400px;
      border-left: 4px solid #10b981;
    }

    .toast.success {
      border-left-color: #10b981;
    }

    .toast-icon {
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      color: #10b981;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .toast-message {
      flex: 1;
      font-size: 0.9375rem;
      font-weight: 500;
      color: #1e293b;
    }

    .toast-close {
      background: none;
      border: none;
      padding: 0.25rem;
      cursor: pointer;
      color: #64748b;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      flex-shrink: 0;
    }

    .toast-close:hover {
      background: #f1f5f9;
      color: #1e293b;
    }

    @media (max-width: 768px) and (min-width: 481px) {
      .toast-container {
        top: 180px;
      }
    }

    @media (max-width: 480px) {
      .toast-container {
        top: 150px;
        right: 1rem;
        left: 1rem;
      }

      .toast {
        min-width: auto;
        width: 100%;
      }
    }
  `]
})
export class Task1Component implements OnInit, OnDestroy {
  charts: Chart[] = [];
  loading = false;
  error: string | null = null;
  retrying = false;
  private destroy$ = new Subject<void>();

  currentPage = 1;
  pageLimit = 9;
  totalCount = 0;
  totalPages = 0;

  filters = {
    sunSign: '',
    isPublic: ''
  };

  sorting = {
    sortBy: 'createdAt',
    sortOrder: 'desc' as 'asc' | 'desc'
  };

  loaderTitle = 'Loading Charts';
  loaderMessage = 'Fetching astrological charts from database...';

  zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  openMenuId: string | number | null = null;
  showDeleteModal = false;
  showUpdateModal = false;
  chartToDelete: Chart | null = null;
  chartToUpdate: Chart | null = null;
  deleting = false;
  updating = false;
  maxDate: string;
  minDate = '1900-01-01';
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';
  private toastTimeout: any = null;

  constructor(
    private chartService: ChartService
  ) {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
  }

  get paginationInfo(): PaginationInfo {
    return {
      currentPage: this.currentPage,
      totalPages: this.totalPages,
      totalCount: this.totalCount,
      pageLimit: this.pageLimit
    };
  }

  ngOnInit(): void {
    this.loadCharts();
    document.addEventListener('click', this.handleDocumentClick.bind(this));
  }


  private handleDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.menu-container')) {
      this.openMenuId = null;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCharts(): void {
    this.loading = true;
    this.error = null;
    this.retrying = false;
    
    if (this.charts.length === 0) {
      this.loaderTitle = 'Loading Charts';
      this.loaderMessage = 'Fetching astrological charts from database...';
    } else {
      this.loaderTitle = 'Updating Charts';
      this.loaderMessage = 'Applying filters and sorting...';
    }

    const queryParams: ChartQueryParams = {
      page: this.currentPage,
      limit: this.pageLimit,
      sortBy: this.sorting.sortBy,
      sortOrder: this.sorting.sortOrder
    };

    if (this.filters.sunSign) {
      queryParams.sunSign = this.filters.sunSign;
    }

    if (this.filters.isPublic !== '') {
      queryParams.isPublic = this.filters.isPublic === 'true';
    }

    this.chartService.getAllCharts(queryParams)
      .pipe(
        catchError((error: any) => {
          this.error = this.extractErrorMessage(error);
          return of(null);
        }),
        finalize(() => {
          this.loading = false;
          this.retrying = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((res: ApiResponse<Chart[]> | null) => {
        if (res) {
          this.handleResponse(res);
        }
      });
  }

  private handleResponse(res: ApiResponse<Chart[]>): void {
    if (res.success && res.data) {
      this.charts = Array.isArray(res.data) ? res.data : [];
      this.totalCount = res.total || res.count || this.charts.length;
      this.totalPages = res.pages || Math.ceil(this.totalCount / this.pageLimit);
      if (res.page) {
        this.currentPage = res.page;
      }
    } else if (Array.isArray(res)) {
      this.charts = res;
      this.totalCount = this.charts.length;
      this.totalPages = Math.ceil(this.totalCount / this.pageLimit);
    } else {
      this.charts = [];
      this.totalCount = 0;
      this.totalPages = 0;
      if (!res.success) {
        this.error = res.error || res.message || 'Failed to load charts';
      }
    }
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadCharts();
  }

  onSortChange(): void {
    this.currentPage = 1;
    this.loadCharts();
  }

  resetFilters(): void {
    this.filters = {
      sunSign: '',
      isPublic: ''
    };
    this.sorting = {
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    this.currentPage = 1;
    this.loadCharts();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.loadCharts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  getPageNumbers(): (number | string)[] {
    const pages: (number | string)[] = [];
    const maxVisible = 5;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      let start = Math.max(2, this.currentPage - 1);
      let end = Math.min(this.totalPages - 1, this.currentPage + 1);
      
      if (this.currentPage <= 3) {
        end = Math.min(4, this.totalPages - 1);
      }
      
      if (this.currentPage >= this.totalPages - 2) {
        start = Math.max(2, this.totalPages - 3);
      }
      
      if (start > 2) {
        pages.push('...');
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (end < this.totalPages - 1) {
        pages.push('...');
      }
      
      pages.push(this.totalPages);
    }
    
    return pages;
  }

  getEndIndex(): number {
    const end = this.currentPage * this.pageLimit;
    return end > this.totalCount ? this.totalCount : end;
  }

  private extractErrorMessage(error: any): string {
    if (error?.error?.error) {
      return error.error.error;
    }
    if (error?.error?.message) {
      return error.error.message;
    }
    if (error?.message) {
      return error.message;
    }
    if (error?.status === 0) {
      return 'Unable to connect to server. Please check your internet connection.';
    }
    if (error?.status >= 500) {
      return 'Server error occurred. Please try again later.';
    }
    return 'Failed to load charts. Please try again.';
  }

  formatDate(dateString: string | Date): string {
    if (!dateString) return 'N/A';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch {
      return 'Invalid Date';
    }
  }

  getPlanetsList(planets: Chart['planets']): Array<{name: string, sign: string, degree: number}> {
    if (!planets) return [];
    
    const planetList: Array<{name: string, sign: string, degree: number}> = [];
    Object.keys(planets).forEach(key => {
      const planet = planets[key as keyof typeof planets];
      if (planet && planet.sign !== undefined && planet.degree !== undefined) {
        planetList.push({
          name: key,
          sign: planet.sign,
          degree: planet.degree
        });
      }
    });
    return planetList;
  }

  trackByChartId(index: number, chart: Chart): string | number {
    return chart._id || chart.id || index;
  }

  toggleMenu(chartId: string | number | undefined): void {
    if (!chartId) return;
    this.openMenuId = this.openMenuId === chartId ? null : chartId;
  }

  openDeleteModal(chart: Chart): void {
    this.openMenuId = null;
    this.chartToDelete = chart;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.chartToDelete = null;
  }

  confirmDelete(): void {
    if (!this.chartToDelete) return;
    
    const chartId = this.chartToDelete._id || this.chartToDelete.id;
    if (!chartId) return;

    this.deleting = true;
    this.chartService.deleteChart(String(chartId))
      .pipe(
        catchError((error: any) => {
          this.error = this.extractErrorMessage(error);
          return of(null);
        }),
        finalize(() => {
          this.deleting = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((res: ApiResponse<void> | null) => {
        if (res?.success) {
          this.closeDeleteModal();
          this.showToast('Chart deleted successfully', 'success');
          this.loadCharts();
        }
      });
  }

  openUpdateModal(chart: Chart): void {
    this.openMenuId = null;
    this.chartToUpdate = chart;
    this.showUpdateModal = true;
  }

  closeUpdateModal(): void {
    this.showUpdateModal = false;
    this.chartToUpdate = null;
  }

  onUpdateSubmit(request: CalculateChartRequest): void {
    if (!this.chartToUpdate || this.updating) {
      return;
    }

    const chartId = this.chartToUpdate._id || this.chartToUpdate.id;
    if (!chartId) return;

    this.updating = true;

    const updateRequest = {
      ...request,
      name: `Chart for ${request.birthLocation}`
    };

    this.chartService.updateChart(String(chartId), updateRequest)
      .pipe(
        catchError((error: any) => {
          this.error = this.extractErrorMessage(error);
          return of(null);
        }),
        finalize(() => {
          this.updating = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((res: ApiResponse<Chart> | null) => {
        if (res?.success && res.data) {
          this.closeUpdateModal();
          this.showToast('Chart updated successfully', 'success');
          this.loadCharts();
        }
      });
  }

  showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;
    
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
    
    this.toastTimeout = setTimeout(() => {
      this.hideToast();
    }, 3000);
  }

  hideToast(): void {
    this.toastMessage = null;
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
  }
}
