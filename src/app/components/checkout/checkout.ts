import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CartService } from '../../services/cart-service';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { OrderModel } from '../../models/orders-model';
import { OrderItemModel } from '../../models/order-item-model';
import { PostOrderModel } from '../../models/post-order-model';
import { OrderService } from '../../services/order-service';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    DividerModule,
    ToastModule
  ],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
  providers: [MessageService]
})
export class Checkout {
  private cartService = inject(CartService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private formBuilder = inject(FormBuilder);
  private orderService = inject(OrderService);
  private authService = inject(AuthService);

  products = this.cartService.cartItems;
  totalPrice = this.cartService.totalPrice;
  
  

  checkoutForm: FormGroup;

  constructor() {
    const currentUser = this.authService.getCurrentUser();

    this.checkoutForm = this.formBuilder.group({
      cardholderName: ['', [Validators.required, Validators.minLength(3)]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]],
      street: [{ value: currentUser?.address ?? '', disabled: true }, [Validators.required, Validators.minLength(5)]],
      phone: [{ value: currentUser?.phoneNumber ?? '', disabled: true }, [Validators.required]]
    });
  }


  processPayment(): void {
    if (!this.checkoutForm.valid) {
      this.messageService.add({
        severity: 'error',
        summary: 'Form Error',
        detail: 'Please fill in all fields correctly'
      });
      return;
    }

    if (this.products().length === 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Empty Cart',
        detail: 'Your cart is empty'
      });
      return;
    }
    let userId = this.authService.getCurrentUser()?.id || -1;

    // Process payment
    const formData = this.checkoutForm.value;
    const orderData: PostOrderModel = {
      id: 0,
      userId: userId,
      orderItems: this.products().map(item => ({ orderId: 0, productId: item.productId, quantity: item.quantity, userId: userId })),
      orderSum: this.totalPrice(),
      status: 'created',
      orderDate: new Date().toISOString().split('T')[0]
    };

    // Capture first item before cart is cleared
    const firstItem = this.products()[0];

    console.log('Processing order:', orderData);
    this.orderService.createOrder(orderData).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Order Placed!',
          detail: `Order placed successfully! Total: ${this.totalPrice()} $`
        });
        this.cartService.clearCart();
        setTimeout(() => {
          this.router.navigate(['/photo-book-cover'], {
            queryParams: {
              orderId: response.id,
              productId: firstItem?.productId ?? 0,
              productName: firstItem?.productName ?? '',
              boxImageUrl: firstItem?.productImageUrl ?? ''
            }
          });
        }, 2000);
      },
      error: (err) => {
        console.error('Payment failed:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Payment Failed',
          detail: 'There was an issue processing your payment. Please try again.'
        });
      }
    });

  }

  goBack(): void {
    this.router.navigate(['/cart']);
  }
}
