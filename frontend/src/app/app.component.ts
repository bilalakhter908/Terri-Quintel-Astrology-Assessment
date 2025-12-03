import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChartService } from './services/chart.service';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
    template: `
    <div class="app-container">
      <header class="app-header">
        <div class="header-content">
          <div class="logo-section">
            <h1 class="logo-text">Terri Quintel Astrology</h1>
          </div>
          <nav class="nav-menu">
            <a routerLink="/task1" routerLinkActive="active" class="nav-link">
              <span class="nav-text">Astrological Charts</span>
            </a>
            <a routerLink="/task2" routerLinkActive="active" class="nav-link">
              <span class="nav-text">Birth Calculator</span>
            </a>
          </nav>
        </div>
      </header>
      <main class="app-main">
        <div *ngIf="initError" class="init-error">
          <p>Initialization warning: {{ initError }}</p>
        </div>
        <router-outlet></router-outlet>
      </main>

      <!-- Full Screen Loader Overlay -->
      <div *ngIf="isInitializing" class="fullscreen-loader-overlay">
        <div class="loader-container">
          <div class="loader-wrapper">
            <div class="spinner-ring">
              <div class="ring"></div>
              <div class="ring"></div>
              <div class="ring"></div>
            </div>
            <div class="loader-content">
              <h3 class="loader-title">Initializing Project</h3>
              <p class="loader-text">Setting up your astrological chart system...</p>
              <div class="loader-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f8fafc;
      width: 100%;
      overflow-x: hidden;
      position: relative;
    }

    .app-header {
      background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
      background-size: 200% 200%;
      animation: gradientShift 8s ease infinite;
      color: white;
      padding: 0;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      z-index: 1000;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 1.25rem 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .logo-text {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      background: linear-gradient(180deg, #ffffff 0%, #e0e7ff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .nav-menu {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .nav-link {
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      font-size: 1rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      backdrop-filter: blur(10px);
    }

    .nav-link::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .nav-link:hover::before {
      left: 100%;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .nav-link.active {
      background: rgba(255, 255, 255, 0.25);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      font-weight: 700;
    }

    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60%;
      height: 3px;
      background: white;
      border-radius: 2px 2px 0 0;
    }

    .nav-text {
      position: relative;
      z-index: 1;
    }

    .app-main {
      flex: 1;
      padding: 2rem;
      max-width: 1400px;
      width: 100%;
      margin: 0 auto;
      overflow-x: hidden;
      padding-top: calc(2rem + 100px);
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

    .init-error {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      padding: 1.25rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
      border-left: 4px solid #f59e0b;
      color: #92400e;
      font-weight: 500;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .header-content {
        padding: 1rem 1.5rem;
        flex-wrap: wrap;
      }

      .logo-text {
        font-size: 1.5rem;
      }

      .nav-menu {
        width: 100%;
        justify-content: flex-start;
        margin-top: 0.5rem;
      }

      .nav-link {
        padding: 0.625rem 1.25rem;
        font-size: 0.9375rem;
      }

      .app-main {
        padding: 1.5rem 1rem;
        padding-top: calc(1.5rem + 120px);
      }
    }

    @media (max-width: 480px) {
      .header-content {
        padding: 0.875rem 1rem;
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .logo-text {
        font-size: 1.375rem;
      }

      .nav-menu {
        width: 100%;
        justify-content: space-between;
        margin-top: 0;
      }

      .nav-link {
        flex: 1;
        text-align: center;
        padding: 0.75rem 0.5rem;
        font-size: 0.875rem;
      }

      .app-main {
        padding: 1rem 0.75rem;
        padding-top: calc(1rem + 140px);
      }
    }
  `]
})
export class AppComponent implements OnInit {
    title = 'Terri Quintel Astrology Assessment';
    isInitializing = true;
    initError: string | null = null;

    constructor(private chartService: ChartService) { }

    ngOnInit() {
        this.initializeProject();
    }

    initializeProject() {
        this.isInitializing = true;
        this.chartService.initializeProject().subscribe({
            next: (response) => {
                this.isInitializing = false;
                console.log('Project initialized:', response);

                if (!response.success) {
                    this.initError = response.message || 'Initialization completed with warnings';
                }

                if (response.data) {
                    console.log('Database:', response.data.database);
                    console.log('Charts:', response.data.charts);
                }
            },
            error: (error) => {
                this.isInitializing = false;
                this.initError = 'Failed to initialize project. Please check backend connection.';
                console.error('Initialization error:', error);
            }
        });
    }
}

