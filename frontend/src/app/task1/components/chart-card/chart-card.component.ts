import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from '../../../shared/types/chart.types';

@Component({
  selector: 'app-chart-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-card">
      <div class="card-header">
        <h3 class="chart-name">{{ chart.name || 'Unnamed Chart' }}</h3>
        <div class="header-actions">
          <span *ngIf="chart.isPublic" class="public-badge">Public</span>
          <div class="menu-container" (click)="$event.stopPropagation()">
            <button 
              class="menu-trigger"
              (click)="onToggleMenu()"
              [attr.aria-label]="'Actions for ' + (chart.name || 'chart')"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="10" cy="5" r="1.5" fill="currentColor"/>
                <circle cx="10" cy="10" r="1.5" fill="currentColor"/>
                <circle cx="10" cy="15" r="1.5" fill="currentColor"/>
              </svg>
            </button>
            <div *ngIf="isMenuOpen" class="dropdown-menu">
              <button class="dropdown-item" (click)="onUpdate()">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.333 2.00001C11.5084 1.82445 11.7163 1.68507 11.9447 1.58927C12.1731 1.49347 12.4178 1.44318 12.6663 1.44318C12.9149 1.44318 13.1596 1.49347 13.388 1.58927C13.6164 1.68507 13.8243 1.82445 13.9997 2.00001C14.1752 2.17557 14.3146 2.38345 14.4104 2.61187C14.5062 2.84029 14.5565 3.08501 14.5565 3.33356C14.5565 3.58211 14.5062 3.82683 14.4104 4.05525C14.3146 4.28367 14.1752 4.49155 13.9997 4.66712L5.99967 12.6671L1.33301 14.0005L2.66634 9.33378L11.333 2.00001Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Update
              </button>
              <button class="dropdown-item delete-item" (click)="onDelete()">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 4H14M6 4V2C6 1.73478 6.10536 1.48043 6.29289 1.29289C6.48043 1.10536 6.73478 1 7 1H9C9.26522 1 9.51957 1.10536 9.70711 1.29289C9.89464 1.48043 10 1.73478 10 2V4M12.6667 4V13.3333C12.6667 13.687 12.5262 14.0261 12.2761 14.2761C12.0261 14.5262 11.687 14.6667 11.3333 14.6667H4.66667C4.31305 14.6667 3.97391 14.5262 3.72386 14.2761C3.47381 14.0261 3.33333 13.687 3.33333 13.3333V4H12.6667Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="card-body">
        <div class="info-section">
          <h4 class="section-title">Birth Information</h4>
          <div class="info-list">
            <div class="info-item">
              <span class="info-label">Date</span>
              <span class="info-value">{{ formattedDate }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Time</span>
              <span class="info-value">{{ chart.birthTime }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Location</span>
              <span class="info-value">{{ chart.birthLocation }}</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h4 class="section-title">Zodiac Signs</h4>
          <div class="signs-grid">
            <div class="sign-item">
              <span class="sign-label">Sun</span>
              <span class="sign-badge sun">{{ chart.sunSign }}</span>
            </div>
            <div class="sign-item">
              <span class="sign-label">Moon</span>
              <span class="sign-badge moon">{{ chart.moonSign }}</span>
            </div>
            <div class="sign-item">
              <span class="sign-label">Rising</span>
              <span class="sign-badge rising">{{ chart.risingSign }}</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h4 class="section-title">Planetary Positions</h4>
          <div class="planets-list">
            <div *ngFor="let planet of planetsList" class="planet-item">
              <span class="planet-name">{{ planet.name | titlecase }}</span>
              <span class="planet-details">
                <span class="planet-sign">{{ planet.sign }}</span>
                <span class="planet-degree">{{ planet.degree }}°</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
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

    .card-header {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      background-size: 200% 200%;
      animation: gradientShift 6s ease infinite;
      color: white;
      padding: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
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
      min-width: 0;
      word-break: break-word;
      overflow-wrap: break-word;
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

    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-shrink: 0;
    }

    .menu-container {
      position: relative;
    }

    .menu-trigger {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      border-radius: 8px;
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
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 0.5rem);
      right: 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
      min-width: 150px;
      z-index: 100;
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }

    .dropdown-item {
      width: 100%;
      padding: 0.75rem 1rem;
      background: transparent;
      border: none;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: #475569;
      transition: background 0.2s ease;
    }

    .dropdown-item:hover {
      background: #f1f5f9;
    }

    .dropdown-item.delete-item {
      color: #dc2626;
    }

    .dropdown-item.delete-item:hover {
      background: #fee2e2;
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

    @media (max-width: 768px) {
      .card-header {
        padding: 1.25rem;
      }

      .chart-name {
        font-size: 1.125rem;
      }

      .signs-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .sign-item:nth-child(3) {
        grid-column: span 2;
      }
    }

    @media (max-width: 480px) {
      .card-header {
        padding: 1rem;
      }

      .chart-name {
        font-size: 1rem;
        flex-basis: 100%;
      }

      .header-actions {
        flex-basis: 100%;
        justify-content: flex-end;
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
      }

      .sign-item:nth-child(3) {
        grid-column: span 2;
      }

      .sign-badge {
        min-width: auto;
        width: 100%;
      }

      .planets-list {
        width: 100%;
      }

      .planet-item {
        width: 100%;
        box-sizing: border-box;
      }
    }
  `]
})
export class ChartCardComponent {
  @Input() chart!: Chart;
  @Input() isMenuOpen: boolean = false;
  @Input() formattedDate: string = '';
  @Input() planetsList: Array<{name: string, sign: string, degree: number}> = [];
  @Output() menuToggle = new EventEmitter<void>();
  @Output() update = new EventEmitter<Chart>();
  @Output() delete = new EventEmitter<Chart>();

  onToggleMenu() {
    this.menuToggle.emit();
  }

  onUpdate() {
    this.update.emit(this.chart);
  }

  onDelete() {
    this.delete.emit(this.chart);
  }
}

