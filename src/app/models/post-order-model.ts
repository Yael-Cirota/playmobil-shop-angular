import { PostOrderItemModel } from './post-order-item-model';
import { OrderStatus } from './orders-model';

export class PostOrderModel{
  id?: number;
  userId?: number; 
  orderItems: PostOrderItemModel[]=[];
  orderSum: number=0;
  status:OrderStatus='created';
  orderDate: string = new Date().toISOString().split('T')[0];
}
