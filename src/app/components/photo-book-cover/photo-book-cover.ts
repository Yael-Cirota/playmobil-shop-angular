import {
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { GalleriaModule } from 'primeng/galleria';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CoverService } from '../../services/cover-service';
import { GenerateCoverRequestModel } from '../../models/generate-cover-request-model';

@Component({
  selector: 'app-photo-book-cover',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    GalleriaModule,
    ProgressSpinnerModule,
    ToastModule,
  ],
  templateUrl: './photo-book-cover.html',
  styleUrl: './photo-book-cover.scss',
  providers: [MessageService],
})
export class PhotoBookCover implements OnInit, OnDestroy {
  @ViewChild('videoEl') videoEl!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasEl') canvasEl!: ElementRef<HTMLCanvasElement>;

  private route = inject(ActivatedRoute);
  private coverService = inject(CoverService);
  private messageService = inject(MessageService);

  orderId = 0;
  productId = 0;
  productName = '';
  boxImageUrl = '';

  cameraStream: MediaStream | null = null;
  capturedImage = signal<string | null>(null);
  coverUrls = signal<string[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  selectedCoverUrl = signal<string | null>(null);

  activeIndex = 0;
  galleriaResponsiveOptions = [
    { breakpoint: '1024px', numVisible: 3 },
    { breakpoint: '768px', numVisible: 2 },
    { breakpoint: '560px', numVisible: 1 },
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.orderId = +params['orderId'] || 0;
      this.productId = +params['productId'] || 0;
      this.productName = params['productName'] || '';
      this.boxImageUrl = params['boxImageUrl'] || '';
    });
    this.startCamera();
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }

  async startCamera(): Promise<void> {
    this.error.set(null);
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      // Wait for view to render the video element
      setTimeout(() => {
        if (this.videoEl?.nativeElement) {
          this.videoEl.nativeElement.srcObject = this.cameraStream;
        }
      }, 100);
    } catch {
      this.error.set('Camera access was denied. Please allow camera permissions and try again.');
    }
  }

  capturePhoto(): void {
    const video = this.videoEl.nativeElement;
    const canvas = this.canvasEl.nativeElement;

    // Resize to max 640px wide for a manageable payload
    const maxWidth = 640;
    const scale = Math.min(1, maxWidth / video.videoWidth);
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;

    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Strip the data:image/jpeg;base64, prefix — backend expects raw base64
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
    this.capturedImage.set(dataUrl); // keep full data URL for preview
    this.coverUrls.set([]);
    this.selectedCoverUrl.set(null);

    this.generateCovers(base64);
  }

  retakePhoto(): void {
    this.capturedImage.set(null);
    this.coverUrls.set([]);
    this.selectedCoverUrl.set(null);
    this.error.set(null);
  }

  private generateCovers(base64: string): void {
    this.loading.set(true);
    this.error.set(null);

    const request = new GenerateCoverRequestModel();
    request.imageBase64 = base64;
    request.orderId = this.orderId;
    request.productId = this.productId;
    request.productName = this.productName;
    request.boxImageUrl = this.boxImageUrl;

    this.coverService.generateCovers(request).subscribe({
      next: (response) => {
        this.coverUrls.set(response.coverUrls);
        this.loading.set(false);
        this.stopCamera();
      },
      error: () => {
        this.error.set('Something went wrong while generating your covers. Please try again.');
        this.loading.set(false);
      },
    });
  }

  selectCover(url: string): void {
    this.selectedCoverUrl.set(url);
    this.messageService.add({
      severity: 'success',
      summary: 'Cover Selected!',
      detail: 'Your personalized book cover has been saved.',
      life: 4000,
    });
  }

  private stopCamera(): void {
    this.cameraStream?.getTracks().forEach((t) => t.stop());
    this.cameraStream = null;
  }
}
