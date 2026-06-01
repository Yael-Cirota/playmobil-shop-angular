import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GenerateCoverRequestModel } from '../models/generate-cover-request-model';
import { GenerateCoverResponseModel } from '../models/generate-cover-response-model';

@Injectable({
  providedIn: 'root',
})
export class CoverService {
  private http = inject(HttpClient);
  private baseUrl = 'https://localhost:44313/api';

  generateCovers(request: GenerateCoverRequestModel): Observable<GenerateCoverResponseModel> {
    return this.http.post<GenerateCoverResponseModel>(
      `${this.baseUrl}/covers/generate`,
      request
    );
  }
}
