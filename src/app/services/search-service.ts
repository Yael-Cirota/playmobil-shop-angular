import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SemanticSearchResponse {
  results: any[];
}

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:5267/api';

  search(query: string): Observable<SemanticSearchResponse> {
    return this.http.post<SemanticSearchResponse>(`${this.baseUrl}/search`, { query });
  }
}
