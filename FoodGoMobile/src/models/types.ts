export type User = {id:string; name:string; email:string; phone:string; role:'Admin'|'Customer'};
export type Food = {id:string; name:string; description:string; category:string; emoji:string; imageUrl:string|null; price:number; stock:number; isActive:boolean};
export type CartLine = {food:Food; quantity:number};
export type OrderStatus = 'Pending'|'Confirmed'|'Preparing'|'OutForDelivery'|'Delivered'|'Cancelled';
export type Order = {id:string; customerName:string; address:string; phone:string; subtotal:number; deliveryFee:number; total:number; status:OrderStatus; rating:number|null; feedback:string|null; createdAt:string; items:{foodId:string;foodName:string;unitPrice:number;quantity:number}[]};
export type AuthResponse={token:string;user:User};
