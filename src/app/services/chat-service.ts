import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ChatRequest, ChatResponse } from '../models/chat-models';
import { ImageService } from './image-service';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private http = inject(HttpClient);
  private imageService = inject(ImageService);
  private baseUrl = 'http://localhost:5267/api';

  sendMessage(request: ChatRequest): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.baseUrl}/chat`, request).pipe(
      map((res) => ({
        ...res,
        products: (res.products ?? []).map((p) => ({
          ...p,
          imageUrl: this.imageService.normalizeUrl(p.imageUrl),
        })),
      }))
    );
  }
}
