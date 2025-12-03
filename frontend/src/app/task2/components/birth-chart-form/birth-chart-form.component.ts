import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { CalculateChartRequest } from '../../../shared/types/chart.types';

@Component({
  selector: 'app-birth-chart-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="chart-form">
      <div class="form-group">
        <label for="birthDate" class="form-label">
          Birth Date <span class="required">*</span>
        </label>
        <div class="input-wrapper">
          <input
            type="date"
            id="birthDate"
            formControlName="birthDate"
            class="form-control date-time-input"
            [class.invalid]="formSubmitted && form.get('birthDate')?.invalid"
            [max]="maxDate"
            [min]="minDate"
            (click)="openDatePicker($event)"
          />
          <svg class="input-icon calendar-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 2V4M14 2V4M3 8H17M4 4H16C16.5523 4 17 4.44772 17 5V17C17 17.5523 16.5523 18 16 18H4C3.44772 18 3 17.5523 3 17V5C3 4.44772 3.44772 4 4 4Z" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div *ngIf="formSubmitted && form.get('birthDate')?.invalid" class="error-message">
          <span *ngIf="form.get('birthDate')?.errors?.['required']">Birth date is required</span>
          <span *ngIf="form.get('birthDate')?.errors?.['max']">Birth date cannot be in the future</span>
          <span *ngIf="form.get('birthDate')?.errors?.['min']">Please enter a valid birth date</span>
        </div>
      </div>

      <div class="form-group">
        <label for="birthTime" class="form-label">
          Birth Time <span class="required">*</span>
          <span class="hint">(24-hour format, e.g., 14:30)</span>
        </label>
        <div class="input-wrapper">
          <input
            type="time"
            id="birthTime"
            formControlName="birthTime"
            class="form-control date-time-input"
            [class.invalid]="formSubmitted && form.get('birthTime')?.invalid"
            step="60"
            (click)="openTimePicker($event)"
          />
          <svg class="input-icon clock-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="7" stroke="#64748b" stroke-width="1.5"/>
            <path d="M10 6V10L13 13" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div *ngIf="formSubmitted && form.get('birthTime')?.invalid" class="error-message">
          <span *ngIf="form.get('birthTime')?.errors?.['required']">Birth time is required</span>
          <span *ngIf="form.get('birthTime')?.errors?.['pattern']">Please enter time in HH:MM format (24-hour)</span>
        </div>
      </div>

      <div class="form-group">
        <label for="birthLocation" class="form-label">
          Birth Location <span class="required">*</span>
          <span class="hint">(e.g., New York, NY or London, UK)</span>
        </label>
        <input
          type="text"
          id="birthLocation"
          formControlName="birthLocation"
          class="form-control"
          placeholder="Enter your birth location"
          [class.invalid]="formSubmitted && form.get('birthLocation')?.invalid"
          maxlength="200"
        />
        <div *ngIf="formSubmitted && form.get('birthLocation')?.invalid" class="error-message">
          <span *ngIf="form.get('birthLocation')?.errors?.['required']">Birth location is required</span>
          <span *ngIf="form.get('birthLocation')?.errors?.['minlength']">Location must be at least 2 characters</span>
          <span *ngIf="form.get('birthLocation')?.errors?.['maxlength']">Location must not exceed 200 characters</span>
        </div>
      </div>

      <div class="form-actions">
        <button
          type="submit"
          class="submit-button"
          [disabled]="form.invalid || loading"
          [class.loading]="loading"
        >
          <span *ngIf="!loading" class="button-content">Calculate Chart</span>
          <span *ngIf="loading" class="button-loading">
            <span class="button-spinner"></span>
            Calculating...
          </span>
        </button>
      </div>
    </form>
  `,
  styles: [`
    .chart-form {
      background: white;
      padding: 2.5rem;
      border-radius: 20px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      margin-bottom: 2rem;
      border: 1px solid #e5e7eb;
    }

    .form-group {
      margin-bottom: 2rem;
    }

    .form-group:last-of-type {
      margin-bottom: 0;
    }

    .form-label {
      display: block;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.75rem;
      font-size: 1rem;
    }

    .required {
      color: #ef4444;
      margin-left: 0.25rem;
    }

    .hint {
      font-weight: 400;
      color: #94a3b8;
      font-size: 0.875rem;
      margin-left: 0.5rem;
    }

    .input-wrapper {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      pointer-events: none;
      z-index: 1;
      transition: all 0.3s ease;
    }

    .input-wrapper:hover .input-icon,
    .date-time-input:focus ~ .input-icon {
      stroke: #8b5cf6;
      transform: translateY(-50%) scale(1.1);
    }

    .form-control {
      width: 100%;
      padding: 0.875rem 2.5rem 0.875rem 1rem;
      border: 2px solid #e2e8f0;
      border-radius: 10px;
      font-size: 1rem;
      transition: all 0.3s ease;
      box-sizing: border-box;
      background: white;
      color: #1e293b;
    }

    .form-control:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
      background: #ffffff;
    }

    .form-control.invalid {
      border-color: #ef4444;
      background: #fef2f2;
    }

    .date-time-input {
      cursor: pointer;
      -webkit-appearance: none;
      appearance: none;
    }

    .date-time-input::-webkit-calendar-picker-indicator {
      display: none;
    }

    .error-message {
      color: #ef4444;
      font-size: 0.875rem;
      margin-top: 0.5rem;
      display: block;
    }

    .form-actions {
      margin-top: 2rem;
      display: flex;
      justify-content: center;
    }

    .submit-button {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      background-size: 200% 200%;
      animation: gradientShift 8s ease infinite;
      color: white;
      border: none;
      padding: 1rem 3rem;
      border-radius: 12px;
      font-size: 1.125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 200px;
      position: relative;
      overflow: hidden;
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .submit-button:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 15px -3px rgba(139, 92, 246, 0.4);
      animation: none;
      background: linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #2563eb 100%);
    }

    .submit-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .button-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .button-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .button-spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top: 2px solid white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .chart-form {
        padding: 1.5rem;
      }
    }
  `]
})
export class BirthChartFormComponent {
  @Input() form!: FormGroup;
  @Input() formSubmitted: boolean = false;
  @Input() loading: boolean = false;
  @Input() maxDate: string = '';
  @Input() minDate: string = '';
  @Output() submit = new EventEmitter<void>();
  @Output() datePickerClick = new EventEmitter<Event>();
  @Output() timePickerClick = new EventEmitter<Event>();

  onSubmit() {
    this.submit.emit();
  }

  openDatePicker(event: Event) {
    this.datePickerClick.emit(event);
  }

  openTimePicker(event: Event) {
    this.timePickerClick.emit(event);
  }
}

