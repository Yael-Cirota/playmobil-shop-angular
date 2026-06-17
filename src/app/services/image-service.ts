import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ImageService {
  private readonly assetBaseUrl = 'http://localhost:5267';

  normalizeUrl(imageUrl: string | null | undefined): string {
    if (!imageUrl) return '';

    try {
      const parsed = new URL(imageUrl);
      return `${this.assetBaseUrl}${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      if (imageUrl.startsWith('/')) {
        return `${this.assetBaseUrl}${imageUrl}`;
      }
      return imageUrl;
    }
  }
}
