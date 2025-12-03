import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from '../../../shared/types/chart.types';

@Component({
  selector: 'app-chart-result',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="chart" class="result-container">
      <div class="result-header">
        <div>
          <h3>Your Birth Chart</h3>
          <p class="result-subtitle">Your personalized astrological chart has been calculated</p>
        </div>
        <button (click)="onReset()" class="new-calculation-button">
          Calculate Another
        </button>
      </div>

      <div class="result-card">
        <div class="result-section">
          <h4 class="result-title">{{ chart.name || 'Birth Chart' }}</h4>
        </div>

        <div class="result-section">
          <h4 class="section-title">Birth Information</h4>
          <div class="result-info-grid">
            <div class="result-info-item">
              <span class="info-label">Date</span>
              <span class="info-value">{{ formattedDate }}</span>
            </div>
            <div class="result-info-item">
              <span class="info-label">Time</span>
              <span class="info-value">{{ chart.birthTime }}</span>
            </div>
            <div class="result-info-item">
              <span class="info-label">Location</span>
              <span class="info-value">{{ chart.birthLocation }}</span>
            </div>
          </div>
        </div>

        <div class="result-section">
          <h4 class="section-title">Zodiac Signs</h4>
          <div class="signs-display">
            <div class="sign-card sun">
              <div class="sign-label">Sun Sign</div>
              <div class="sign-value">{{ chart.sunSign }}</div>
            </div>
            <div class="sign-card moon">
              <div class="sign-label">Moon Sign</div>
              <div class="sign-value">{{ chart.moonSign }}</div>
            </div>
            <div class="sign-card rising">
              <div class="sign-label">Rising Sign</div>
              <div class="sign-value">{{ chart.risingSign }}</div>
            </div>
          </div>
        </div>

        <div class="result-section">
          <h4 class="section-title">Planetary Positions</h4>
          <div class="planets-grid">
            <div *ngFor="let planet of planetsList" class="planet-card">
              <div class="planet-name">{{ planet.name | titlecase }}</div>
              <div class="planet-position">
                <span class="planet-sign">{{ planet.sign }}</span>
                <span class="planet-degree">{{ planet.degree }}°</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .result-container {
      animation: fadeInUp 0.5s ease;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .result-header h3 {
      color: #1e293b;
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 700;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .result-subtitle {
      color: #64748b;
      margin: 0;
      font-size: 1rem;
    }

    .new-calculation-button {
      background: white;
      border: 2px solid #8b5cf6;
      color: #8b5cf6;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .new-calculation-button:hover {
      background: #8b5cf6;
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .result-card {
      background: white;
      border-radius: 20px;
      padding: 2.5rem;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      border: 1px solid #e5e7eb;
    }

    .result-section {
      margin-bottom: 2.5rem;
    }

    .result-section:last-child {
      margin-bottom: 0;
    }

    .result-title {
      font-size: 1.75rem;
      font-weight: 700;
      color: #1e293b;
      margin: 0 0 1.5rem 0;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .section-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: #8b5cf6;
      margin: 0 0 1.25rem 0;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .result-info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .result-info-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 12px;
      border: 1px solid #e2e8f0;
    }

    .info-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .info-value {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1e293b;
    }

    .signs-display {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .sign-card {
      padding: 1.5rem;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .sign-card.sun {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border: 2px solid #fbbf24;
    }

    .sign-card.moon {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      border: 2px solid #6366f1;
    }

    .sign-card.rising {
      background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
      border: 2px solid #a855f7;
    }

    .sign-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: #64748b;
      margin-bottom: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .sign-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e293b;
    }

    .planets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;
    }

    .planet-card {
      padding: 1.25rem;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      text-align: center;
      transition: all 0.2s ease;
    }

    .planet-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.15);
    }

    .planet-name {
      font-size: 0.875rem;
      font-weight: 700;
      color: #1e293b;
      margin-bottom: 0.75rem;
    }

    .planet-position {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .planet-sign {
      font-size: 1rem;
      font-weight: 600;
      color: #8b5cf6;
    }

    .planet-degree {
      font-size: 0.875rem;
      color: #64748b;
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .result-card {
        padding: 1.5rem;
      }

      .result-header {
        flex-direction: column;
      }

      .result-info-grid,
      .signs-display {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ChartResultComponent {
  @Input() chart: Chart | null = null;
  @Input() formattedDate: string = '';
  @Input() planetsList: Array<{name: string, sign: string, degree: number}> = [];
  @Output() reset = new EventEmitter<void>();

  onReset() {
    this.reset.emit();
  }
}

