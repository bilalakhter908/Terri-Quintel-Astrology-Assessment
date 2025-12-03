import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ChartService } from '../services/chart.service';
import { Chart, CalculateChartRequest, ApiResponse } from '../shared/types/chart.types';
import { catchError, finalize } from 'rxjs/operators';
import { of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

interface ChartResult extends Chart {
  id?: string;
  _id?: string;
}

@Component({
  selector: 'app-task2',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="task2-container">
      <div class="header-section">
        <h2>Birth Chart Calculator</h2>
        <p class="task-description">
          Enter your birth information to calculate your personalized astrological birth chart.
        </p>
      </div>
      
      <!-- Form -->
      <form [formGroup]="chartForm" (ngSubmit)="onSubmit()" class="chart-form" #formElement>
        <!-- Birth Date -->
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
              [class.invalid]="isFieldInvalid('birthDate')"
              [max]="maxDate"
              [min]="minDate"
              (click)="openDatePicker($event)"
            />
            <svg class="input-icon calendar-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 2V4M14 2V4M3 8H17M4 4H16C16.5523 4 17 4.44772 17 5V17C17 17.5523 16.5523 18 16 18H4C3.44772 18 3 17.5523 3 17V5C3 4.44772 3.44772 4 4 4Z" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div *ngIf="isFieldInvalid('birthDate')" class="error-message">
            <span *ngIf="chartForm.get('birthDate')?.errors?.['required']">
              Birth date is required
            </span>
            <span *ngIf="chartForm.get('birthDate')?.errors?.['max']">
              Birth date cannot be in the future
            </span>
            <span *ngIf="chartForm.get('birthDate')?.errors?.['min']">
              Please enter a valid birth date
            </span>
          </div>
        </div>

        <!-- Birth Time -->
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
              [class.invalid]="isFieldInvalid('birthTime')"
              step="60"
              (click)="openTimePicker($event)"
            />
            <svg class="input-icon clock-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="7" stroke="#64748b" stroke-width="1.5"/>
              <path d="M10 6V10L13 13" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div *ngIf="isFieldInvalid('birthTime')" class="error-message">
            <span *ngIf="chartForm.get('birthTime')?.errors?.['required']">
              Birth time is required
            </span>
            <span *ngIf="chartForm.get('birthTime')?.errors?.['pattern']">
              Please enter time in HH:MM format (24-hour)
            </span>
          </div>
        </div>

        <!-- Birth Location -->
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
            [class.invalid]="isFieldInvalid('birthLocation')"
            maxlength="200"
          />
          <div *ngIf="isFieldInvalid('birthLocation')" class="error-message">
            <span *ngIf="chartForm.get('birthLocation')?.errors?.['required']">
              Birth location is required
            </span>
            <span *ngIf="chartForm.get('birthLocation')?.errors?.['minlength']">
              Location must be at least 2 characters
            </span>
            <span *ngIf="chartForm.get('birthLocation')?.errors?.['maxlength']">
              Location must not exceed 200 characters
            </span>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="form-actions">
          <button
            type="submit"
            class="submit-button"
            [disabled]="chartForm.invalid || loading"
            [class.loading]="loading"
          >
            <span *ngIf="!loading" class="button-content">
              Calculate Chart
            </span>
            <span *ngIf="loading" class="button-loading">
              <span class="button-spinner"></span>
              Calculating...
            </span>
          </button>
        </div>
      </form>

      <!-- Full Screen Loader Overlay -->
      <div *ngIf="loading" class="fullscreen-loader-overlay">
        <div class="loader-container">
          <div class="loader-wrapper">
            <div class="spinner-ring">
              <div class="ring"></div>
              <div class="ring"></div>
              <div class="ring"></div>
            </div>
            <div class="loader-content">
              <h3 class="loader-title">Calculating Chart</h3>
              <p class="loader-text">Processing your birth information and calculating astrological positions...</p>
              <div class="loader-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div *ngIf="error && !loading" class="error-container">
        <div class="error-content">
          <h3>Error Calculating Chart</h3>
          <p class="error-message-text">{{ error }}</p>
          <button (click)="dismissError()" class="dismiss-button">Dismiss</button>
        </div>
      </div>

      <!-- Success Result -->
      <div *ngIf="calculatedChart && !loading && !error" class="result-container" #resultContainer>
        <div class="result-header">
          <div>
            <h3>Your Birth Chart</h3>
            <p class="result-subtitle">Your personalized astrological chart has been calculated</p>
          </div>
          <button (click)="resetForm()" class="new-calculation-button">
            Calculate Another
          </button>
        </div>

        <div class="result-card">
          <!-- Chart Name -->
          <div class="result-section">
            <h4 class="result-title">{{ calculatedChart.name || 'Birth Chart' }}</h4>
          </div>

          <!-- Birth Information -->
          <div class="result-section">
            <h4 class="section-title">Birth Information</h4>
            <div class="result-info-grid">
              <div class="result-info-item">
                <span class="info-label">Date</span>
                <span class="info-value">{{ formatDate(calculatedChart.birthDate) }}</span>
              </div>
              <div class="result-info-item">
                <span class="info-label">Time</span>
                <span class="info-value">{{ calculatedChart.birthTime }}</span>
              </div>
              <div class="result-info-item">
                <span class="info-label">Location</span>
                <span class="info-value">{{ calculatedChart.birthLocation }}</span>
              </div>
            </div>
          </div>

          <!-- Zodiac Signs -->
          <div class="result-section">
            <h4 class="section-title">Zodiac Signs</h4>
            <div class="signs-display">
              <div class="sign-card sun">
                <div class="sign-label">Sun Sign</div>
                <div class="sign-value">{{ calculatedChart.sunSign }}</div>
              </div>
              <div class="sign-card moon">
                <div class="sign-label">Moon Sign</div>
                <div class="sign-value">{{ calculatedChart.moonSign }}</div>
              </div>
              <div class="sign-card rising">
                <div class="sign-label">Rising Sign</div>
                <div class="sign-value">{{ calculatedChart.risingSign }}</div>
              </div>
            </div>
          </div>

          <!-- Planetary Positions -->
          <div class="result-section">
            <h4 class="section-title">Planetary Positions</h4>
            <div class="planets-grid">
              <div *ngFor="let planet of getPlanetsList(calculatedChart.planets)" class="planet-card">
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

      <!-- Toast Notification -->
      <div *ngIf="toastMessage" class="toast-container" [class.show]="toastMessage">
        <div class="toast" [class.success]="toastType === 'success'">
          <div class="toast-icon">
            <svg *ngIf="toastType === 'success'" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16.667 5L7.5 14.167L3.333 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="toast-message">{{ toastMessage }}</span>
          <button class="toast-close" (click)="hideToast()" aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task2-container {
      max-width: 1000px;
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

    /* Form Styles */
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

    .date-time-input.invalid ~ .input-icon {
      stroke: #ef4444;
    }

    .form-control {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid #e2e8f0;
      border-radius: 10px;
      font-size: 1rem;
      transition: all 0.3s ease;
      font-family: inherit;
      background: #ffffff;
      cursor: text;
      box-sizing: border-box;
    }

    /* Make date and time inputs fully clickable */
    .date-time-input {
      cursor: pointer;
      padding-right: 2.5rem;
      position: relative;
    }

    /* Make the entire input area clickable - hide the default indicator and make it cover full area */
    .date-time-input::-webkit-calendar-picker-indicator {
      cursor: pointer;
      position: absolute;
      right: 0;
      top: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      z-index: 2;
    }

    /* For Firefox */
    .date-time-input::-moz-calendar-picker-indicator {
      cursor: pointer;
      opacity: 0;
      width: 100%;
      height: 100%;
      position: absolute;
      right: 0;
      top: 0;
    }

    /* Ensure clicking anywhere on the input opens the picker */
    .date-time-input {
      pointer-events: auto;
    }

    .form-control:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
      background: #ffffff;
    }

    .date-time-input:focus {
      cursor: pointer;
    }

    .form-control.invalid {
      border-color: #ef4444;
      background: #fef2f2;
    }

    .error-message {
      color: #ef4444;
      font-size: 0.875rem;
      margin-top: 0.5rem;
      display: block;
      font-weight: 500;
    }

    .form-actions {
      margin-top: 2.5rem;
    }

    .submit-button {
      width: 100%;
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      background-size: 200% 200%;
      animation: gradientShift 6s ease infinite;
      color: white;
      border: none;
      padding: 1.125rem 2rem;
      border-radius: 12px;
      font-size: 1.125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 4px 6px -1px rgba(139, 92, 246, 0.3);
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

    .submit-button:active:not(:disabled) {
      transform: translateY(0);
    }

    .submit-button:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }

    .button-content {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .button-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .button-spinner {
      width: 20px;
      height: 20px;
      border: 3px solid rgba(255, 255, 255, 0.3);
      border-top: 3px solid white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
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
      padding: 2.5rem;
      margin: 2rem 0;
    }

    .error-content {
      text-align: center;
    }

    .error-content h3 {
      color: #dc2626;
      margin-bottom: 0.75rem;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .error-message-text {
      color: #7f1d1d;
      margin-bottom: 1.5rem;
      font-size: 1rem;
      line-height: 1.6;
    }

    .dismiss-button {
      background: #dc2626;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-size: 0.9375rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .dismiss-button:hover {
      background: #b91c1c;
      transform: translateY(-2px);
    }

    /* Result Container */
    .result-container {
      margin-top: 2rem;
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
      gap: 1.5rem;
    }

    .result-header h3 {
      color: #1e293b;
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 700;
    }

    .result-subtitle {
      color: #64748b;
      margin: 0;
      font-size: 0.9375rem;
    }

    .new-calculation-button {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
      color: white;
      border: none;
      padding: 0.875rem 1.5rem;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.9375rem;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      white-space: nowrap;
    }

    .new-calculation-button:hover {
      background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .result-card {
      background: white;
      border-radius: 20px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      padding: 2.5rem;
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
      color: #8b5cf6;
      margin: 0 0 1.5rem 0;
      text-align: center;
      font-weight: 700;
    }

    .section-title {
      font-size: 1rem;
      font-weight: 700;
      color: #8b5cf6;
      margin: 0 0 1.25rem 0;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: flex;
      align-items: center;
    }

    .result-info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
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
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .info-value {
      font-size: 1.125rem;
      color: #1e293b;
      font-weight: 700;
    }

    .signs-display {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1.25rem;
    }

    .sign-card {
      padding: 2rem 1.5rem;
      border-radius: 16px;
      text-align: center;
      transition: transform 0.3s ease;
    }

    .sign-card:hover {
      transform: translateY(-4px);
    }

    .sign-card.sun {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border: 2px solid #fbbf24;
      box-shadow: 0 4px 6px -1px rgba(251, 191, 36, 0.2);
    }

    .sign-card.moon {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      border: 2px solid #6366f1;
      box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.2);
    }

    .sign-card.rising {
      background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
      border: 2px solid #a855f7;
      box-shadow: 0 4px 6px -1px rgba(168, 85, 247, 0.2);
    }

    .sign-label {
      font-size: 0.875rem;
      color: #64748b;
      margin-bottom: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .sign-value {
      font-size: 1.5rem;
      font-weight: 800;
      color: #1e293b;
    }

    .planets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;
    }

    .planet-card {
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      padding: 1.25rem;
      border-radius: 12px;
      text-align: center;
      border: 1px solid #e5e7eb;
      transition: all 0.3s ease;
    }

    .planet-card:hover {
      background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
      transform: translateY(-4px);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .planet-name {
      font-weight: 700;
      color: #1e293b;
      margin-bottom: 0.75rem;
      font-size: 1rem;
    }

    .planet-position {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .planet-sign {
      color: #8b5cf6;
      font-weight: 700;
      font-size: 0.9375rem;
    }

    .planet-degree {
      color: #64748b;
      font-size: 0.875rem;
      font-weight: 600;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .chart-form {
        padding: 1.75rem;
      }

      .result-header {
        flex-direction: column;
        gap: 1.25rem;
      }

      .new-calculation-button {
        width: 100%;
        justify-content: center;
      }

      .signs-display {
        grid-template-columns: 1fr;
      }

      .result-info-grid {
        grid-template-columns: 1fr;
      }

      .planets-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .result-card {
        padding: 1.75rem;
      }
    }

    @media (max-width: 480px) {
      .task2-container {
        padding: 1rem 0.75rem;
      }

      h2 {
        font-size: 2rem;
      }

      .chart-form {
        padding: 1.5rem;
      }

      .result-card {
        padding: 1.5rem;
      }

      .planets-grid {
        grid-template-columns: 1fr;
      }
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
export class Task2Component implements OnInit, OnDestroy {
  @ViewChild('resultContainer', { static: false }) resultContainer?: ElementRef;
  
  chartForm: FormGroup;
  calculatedChart: ChartResult | null = null;
  loading = false;
  error: string | null = null;
  formSubmitted = false;
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';
  private toastTimeout: any = null;
  private destroy$ = new Subject<void>();

  maxDate: string;
  minDate: string = '1900-01-01';

  constructor(
    private fb: FormBuilder,
    private chartService: ChartService
  ) {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];

    this.chartForm = this.fb.group({
      birthDate: ['', [
        Validators.required,
        this.dateValidator.bind(this)
      ]],
      birthTime: ['', [
        Validators.required,
        Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      ]],
      birthLocation: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(200),
        this.trimValidator
      ]]
    });
  }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private dateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    if (selectedDate > today) {
      return { max: true };
    }
    
    const minDate = new Date(this.minDate);
    if (selectedDate < minDate) {
      return { min: true };
    }
    
    return null;
  }

  private trimValidator = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const trimmed = control.value.trim();
    if (trimmed.length < 2) {
      return { minlength: { requiredLength: 2, actualLength: trimmed.length } };
    }
    return null;
  }

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) {
      return false;
    }
    const field = this.chartForm.get(fieldName);
    return !!(field && field.invalid);
  }

  openDatePicker(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.focus();
    if ('showPicker' in input && typeof (input as any).showPicker === 'function') {
      try {
        (input as any).showPicker();
      } catch (err) {
        input.focus();
      }
    }
  }

  openTimePicker(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.focus();
    if ('showPicker' in input && typeof (input as any).showPicker === 'function') {
      try {
        (input as any).showPicker();
      } catch (err) {
        input.focus();
      }
    }
  }

  onSubmit(): void {
    this.formSubmitted = true;
    
    if (this.chartForm.invalid) {
      Object.keys(this.chartForm.controls).forEach(key => {
        const control = this.chartForm.get(key);
        control?.markAsTouched();
        if (control?.errors) {
          control.markAsDirty();
        }
      });
      
      const firstInvalidField = Object.keys(this.chartForm.controls).find(
        key => this.chartForm.get(key)?.invalid
      );
      if (firstInvalidField) {
        const element = document.getElementById(firstInvalidField);
        element?.focus();
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    this.loading = true;
    this.error = null;
    this.calculatedChart = null;

    const formValue = this.chartForm.value;
    const request: CalculateChartRequest = {
      birthDate: formValue.birthDate,
      birthTime: formValue.birthTime,
      birthLocation: formValue.birthLocation.trim()
    };

    this.chartService.calculateChart(request)
      .pipe(
        catchError((error: any) => {
          this.error = this.extractErrorMessage(error);
          return of(null);
        }),
        finalize(() => {
          this.loading = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((res: ApiResponse<Chart> | null) => {
        if (res) {
          this.handleResponse(res);
        }
      });
  }

  private handleResponse(res: ApiResponse<Chart>): void {
    if (res.success && res.data) {
      this.calculatedChart = res.data as ChartResult;
      this.chartForm.reset();
      this.formSubmitted = false;
      this.showToast('Chart created successfully', 'success');
      
      setTimeout(() => {
        this.resultContainer?.nativeElement?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 300);
    } else {
      this.error = res.error || res.message || 'Failed to calculate chart';
    }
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

  private extractErrorMessage(error: any): string {
    if (error?.error?.errors && Array.isArray(error.error.errors)) {
      const errorMessages = error.error.errors
        .map((e: any) => e.msg || e.message)
        .filter((msg: string) => msg)
        .join(', ');
      if (errorMessages) return errorMessages;
    }
    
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
    return 'Failed to calculate chart. Please check your input and try again.';
  }

  resetForm(): void {
    this.chartForm.reset();
    this.calculatedChart = null;
    this.error = null;
    this.formSubmitted = false;
    
    setTimeout(() => {
      const formElement = document.querySelector('.chart-form');
      formElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  dismissError(): void {
    this.error = null;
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
}
