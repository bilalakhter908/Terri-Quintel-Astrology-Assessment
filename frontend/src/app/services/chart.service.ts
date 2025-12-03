import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Chart, CalculateChartRequest, ApiResponse, ChartQueryParams } from '../shared/types/chart.types';

@Injectable({
    providedIn: 'root'
})
export class ChartService {
    private readonly apiUrl = '/api';

    constructor(private http: HttpClient) { }

    getAllCharts(params?: ChartQueryParams): Observable<ApiResponse<Chart[]>> {
        let queryString = '';
        if (params) {
            const queryParams: string[] = [];
            if (params.page !== undefined) queryParams.push(`page=${params.page}`);
            if (params.limit !== undefined) queryParams.push(`limit=${params.limit}`);
            if (params.sunSign) queryParams.push(`sunSign=${encodeURIComponent(params.sunSign)}`);
            if (params.isPublic !== undefined) {
                const isPublicValue = params.isPublic === true || params.isPublic === 'true';
                queryParams.push(`isPublic=${isPublicValue}`);
            }
            if (params.sortBy) queryParams.push(`sortBy=${encodeURIComponent(params.sortBy)}`);
            if (params.sortOrder) queryParams.push(`sortOrder=${params.sortOrder}`);
            if (queryParams.length > 0) {
                queryString = '?' + queryParams.join('&');
            }
        }
        return this.http.get<ApiResponse<Chart[]>>(`${this.apiUrl}/charts${queryString}`)
            .pipe(
                catchError(this.handleError)
            );
    }

    getChartById(id: string): Observable<ApiResponse<Chart>> {
        return this.http.get<ApiResponse<Chart>>(`${this.apiUrl}/charts/${id}`)
            .pipe(
                catchError(this.handleError)
            );
    }

    calculateChart(request: CalculateChartRequest): Observable<ApiResponse<Chart>> {
        return this.http.post<ApiResponse<Chart>>(`${this.apiUrl}/charts/calculate`, request)
            .pipe(
                catchError(this.handleError)
            );
    }

    initializeProject(): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/init`)
            .pipe(
                catchError(this.handleError)
            );
    }

    updateChart(id: string, request: CalculateChartRequest): Observable<ApiResponse<Chart>> {
        return this.http.put<ApiResponse<Chart>>(`${this.apiUrl}/charts/${id}`, request)
            .pipe(
                catchError(this.handleError)
            );
    }

    deleteChart(id: string): Observable<ApiResponse<void>> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/charts/${id}`)
            .pipe(
                catchError(this.handleError)
            );
    }

    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'An unknown error occurred';
        
        if (error.error instanceof ErrorEvent) {
            errorMessage = `Error: ${error.error.message}`;
        } else {
            if (error.error?.error) {
                errorMessage = error.error.error;
            } else if (error.error?.message) {
                errorMessage = error.error.message;
            } else if (error.message) {
                errorMessage = error.message;
            }
        }
        
        return throwError(() => ({
            message: errorMessage,
            status: error.status,
            error: error.error
        }));
    }
}

