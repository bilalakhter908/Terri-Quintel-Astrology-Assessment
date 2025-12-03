import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fullscreen-loader-overlay">
      <div class="loader-container">
        <div class="loader-wrapper">
          <div class="spinner-ring">
            <div class="ring"></div>
            <div class="ring"></div>
            <div class="ring"></div>
          </div>
          <div class="loader-content">
            <h3 class="loader-title">{{ title }}</h3>
            <p class="loader-text">{{ message }}</p>
            <div class="loader-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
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
  `]
})
export class LoaderComponent {
  @Input() title: string = 'Loading...';
  @Input() message: string = 'Please wait...';
}

