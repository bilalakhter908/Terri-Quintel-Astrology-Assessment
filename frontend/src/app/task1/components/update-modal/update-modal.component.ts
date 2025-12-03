import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Chart, CalculateChartRequest } from '../../../shared/types/chart.types';

@Component({
  selector: 'app-update-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div *ngIf="show" class="modal-overlay" (click)="onClose()" [attr.data-chart-loaded]="chart ? 'true' : 'false'">
      <div class="modal-container update-modal" (click)="$event.stopPropagation()">
        <div class="modal-header update-header">
          <div class="modal-title-wrapper">
            <div class="update-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h3 class="modal-title">Update Chart</h3>
          </div>
          <button class="modal-close" (click)="onClose()" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <form [formGroup]="updateForm" (ngSubmit)="onSubmit()" class="update-form">
            <div class="form-group">
              <label for="updateBirthDate" class="form-label">Birth Date <span class="required">*</span></label>
              <div class="input-wrapper">
                <input
                  type="date"
                  id="updateBirthDate"
                  formControlName="birthDate"
                  class="form-control date-time-input"
                  [class.invalid]="formSubmitted && updateForm.get('birthDate')?.invalid"
                  [max]="maxDate"
                  [min]="minDate"
                  [readonly]="false"
                />
                <svg class="input-icon calendar-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 2V4M14 2V4M3 8H17M4 4H16C16.5523 4 17 4.44772 17 5V17C17 17.5523 16.5523 18 16 18H4C3.44772 18 3 17.5523 3 17V5C3 4.44772 3.44772 4 4 4Z" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div *ngIf="formSubmitted && updateForm.get('birthDate')?.invalid" class="error-message">
                Birth date is required
              </div>
            </div>

            <div class="form-group">
              <label for="updateBirthTime" class="form-label">Birth Time <span class="required">*</span></label>
              <div class="input-wrapper">
                <input
                  type="time"
                  id="updateBirthTime"
                  formControlName="birthTime"
                  class="form-control date-time-input"
                  [class.invalid]="formSubmitted && updateForm.get('birthTime')?.invalid"
                  step="60"
                  [readonly]="false"
                />
                <svg class="input-icon clock-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="10" cy="10" r="7" stroke="#64748b" stroke-width="1.5"/>
                  <path d="M10 6V10L13 13" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </div>
              <div *ngIf="formSubmitted && updateForm.get('birthTime')?.invalid" class="error-message">
                Birth time is required
              </div>
            </div>

            <div class="form-group">
              <label for="updateBirthLocation" class="form-label">Birth Location <span class="required">*</span></label>
              <input
                type="text"
                id="updateBirthLocation"
                formControlName="birthLocation"
                class="form-control"
                placeholder="Enter birth location"
                [class.invalid]="formSubmitted && updateForm.get('birthLocation')?.invalid"
                maxlength="200"
              />
              <div *ngIf="formSubmitted && updateForm.get('birthLocation')?.invalid" class="error-message">
                Birth location is required
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="modal-btn cancel-btn" (click)="onClose()">Cancel</button>
              <button type="submit" class="modal-btn update-btn" [disabled]="updating || updateForm.invalid">
                <span *ngIf="!updating">Update</span>
                <span *ngIf="updating" class="button-spinner-small"></span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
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

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-container {
      background: white;
      border-radius: 16px;
      max-width: 600px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      animation: slideUp 0.3s ease;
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

    .update-header {
      background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%);
      border-bottom: 2px solid #8b5cf6;
    }

    .modal-title-wrapper {
      display: flex;
      align-items: center;
      gap: 0.75rem;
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
      cursor: pointer;
      background-color: white;
    }

    .update-form .form-control:disabled {
      cursor: not-allowed;
      opacity: 0.6;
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
      display: flex;
      align-items: center;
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
      width: 100%;
      padding-right: 2.5rem;
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
      position: relative;
      z-index: 2;
    }

    .update-form .date-time-input::-webkit-calendar-picker-indicator {
      position: absolute;
      right: 0;
      width: 100%;
      height: 100%;
      cursor: pointer;
      opacity: 0;
    }

    .update-form .date-time-input::-webkit-inner-spin-button,
    .update-form .date-time-input::-webkit-outer-spin-button {
      display: none;
    }

    .modal-footer {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
      padding: 1.5rem 0 0 0;
      border-top: 1px solid #e2e8f0;
      margin-top: 1.5rem;
      padding-top: 1.5rem;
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

    .button-spinner-small {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top: 2px solid white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
      display: inline-block;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class UpdateModalComponent implements OnInit, OnDestroy, OnChanges {
  @Input() show: boolean = false;
  @Input() chart: Chart | null = null;
  @Input() updating: boolean = false;
  @Input() maxDate: string = '';
  @Input() minDate: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<CalculateChartRequest>();

  updateForm!: FormGroup;
  formSubmitted: boolean = false;

  constructor(private fb: FormBuilder) {
    this.updateForm = this.fb.group({
      birthDate: ['', Validators.required],
      birthTime: ['', Validators.required],
      birthLocation: ['', Validators.required]
    });
  }

  ngOnInit() {
    if (this.chart && this.show) {
      this.populateForm();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['show'] && changes['show'].currentValue && this.chart) {
      this.populateForm();
    }
    if (changes['chart'] && changes['chart'].currentValue && this.show) {
      this.populateForm();
    }
  }

  ngOnDestroy() {
    this.updateForm.reset();
  }

  populateForm() {
    if (!this.chart || !this.show) {
      return;
    }
    
    let birthDate = '';
    if (this.chart.birthDate) {
      if (this.chart.birthDate instanceof Date) {
        birthDate = this.chart.birthDate.toISOString().split('T')[0];
      } else if (typeof this.chart.birthDate === 'string') {
        birthDate = this.chart.birthDate.split('T')[0];
      }
    }
    
    this.updateForm.patchValue({
      birthDate: birthDate || '',
      birthTime: this.chart.birthTime || '',
      birthLocation: this.chart.birthLocation || ''
    }, { emitEvent: false });
  }

  onClose() {
    this.formSubmitted = false;
    this.updateForm.reset();
    this.close.emit();
  }

  onSubmit() {
    if (this.updating || this.updateForm.invalid) {
      return;
    }
    
    this.formSubmitted = true;

    const formValue = this.updateForm.value;
    const request: CalculateChartRequest = {
      birthDate: formValue.birthDate,
      birthTime: formValue.birthTime,
      birthLocation: formValue.birthLocation
    };

    this.submit.emit(request);
  }
}

