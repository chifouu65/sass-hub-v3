import { inject, Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';

export type TokenProvider = () => string | null;

export const bearerAuthInterceptor = (
  getToken: TokenProvider,
  onAuthError?: () => void
): HttpInterceptorFn => {
  return (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
    const token = getToken();
    const authReq = token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

    return next(authReq).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 || err.status === 403) {
          onAuthError?.();
        }
        return throwError(() => err);
      })
    );
  };
};

@Injectable({ providedIn: 'root' })
export class AuthClientService {
  private router = inject(Router);
  private tokenProvider: TokenProvider = () => null;

  setTokenProvider(fn: TokenProvider) {
    this.tokenProvider = fn;
  }

  getToken(): string | null {
    return this.tokenProvider();
  }

  handleAuthError() {
    this.router.navigate(['/login']);
  }
}
