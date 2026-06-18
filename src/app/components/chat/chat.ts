import {
  Component,
  ElementRef,
  inject,
  signal,
  ViewChild,
  AfterViewChecked,
  Input,
  Output,
  EventEmitter,
  HostBinding,
} from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ChatService } from '../../services/chat-service';
import { SearchService } from '../../services/search-service';
import { HistoryItem, ProductCard } from '../../models/chat-models';

interface DisplayMessage {
  role: 'user' | 'assistant';
  content: string;
  products?: ProductCard[];
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    FormsModule,
    RouterModule,
    ButtonModule,
    InputTextModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat implements AfterViewChecked {
  @Input() isOpen = false;
  @Output() closeChat = new EventEmitter<void>();

  @HostBinding('class.open') get openClass() { return this.isOpen; }
  @ViewChild('messagesEl') messagesEl!: ElementRef<HTMLDivElement>;

  private chatService = inject(ChatService);
  private searchService = inject(SearchService);

  messages = signal<DisplayMessage[]>([]);
  inputText = '';
  searchResults: any[] = [];
  loading = signal(false);
  error = signal<string | null>(null);

  private shouldScrollToBottom = false;

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  send(): void {
    const text = this.inputText.trim();
    if (!text || this.loading()) return;

    this.error.set(null);
    this.messages.update(msgs => [...msgs, { role: 'user', content: text }]);
    this.inputText = '';
    this.loading.set(true);
    this.shouldScrollToBottom = true;

    const history: HistoryItem[] = this.messages().slice(0, -1).map(m => ({
      role: m.role,
      content: m.content,
    }));

    this.chatService.sendMessage({ message: text, history, products: [] }).subscribe({
      next: (res) => {
        this.messages.update(msgs => [
          ...msgs,
          { role: 'assistant', content: res.reply, products: res.products ?? [] },
        ]);
        this.loading.set(false);
        this.shouldScrollToBottom = true;
      },
      error: () => {
        this.error.set('Something went wrong. Please try again.');
        this.loading.set(false);
      },
    });
  }

  search(query: string): void {
    this.searchService.search(query).subscribe({
      next: (res) => {
        this.searchResults = res?.results ?? [];
      },
      error: () => {
        this.searchResults = [];
      },
    });
  }

  close(): void {
    this.closeChat.emit();
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  private scrollToBottom(): void {
    const el = this.messagesEl?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }
}
