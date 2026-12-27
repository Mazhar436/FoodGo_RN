const user = u=>({id:String(u._id),name:u.name,email:u.email,phone:u.phone,role:u.role});
const food = f=>({id:String(f._id),name:f.name,description:f.description,category:f.category,emoji:f.emoji,imageUrl:f.imageUrl,price:f.price,stock:f.stock,isActive:f.isActive});
const order = o=>({id:String(o._id),customerName:o.customerName,address:o.address,phone:o.phone,subtotal:o.subtotal,deliveryFee:o.deliveryFee,total:o.total,status:o.status,rating:o.rating,feedback:o.feedback,createdAt:o.createdAt,items:o.items.map(i=>({foodId:String(i.foodId),foodName:i.foodName,unitPrice:i.unitPrice,quantity:i.quantity}))});
module.exports={user,food,order};
