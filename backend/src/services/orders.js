const mongoose=require('mongoose');
const Order=require('../models/Order');
const Food=require('../models/Food');
const v=require('../utils/validation');
const dto=require('../utils/dto');
const transitions={Pending:['Confirmed','Cancelled'],Confirmed:['Preparing','Cancelled'],Preparing:['OutForDelivery','Cancelled'],OutForDelivery:['Delivered'],Delivered:[],Cancelled:[]};
async function transaction(work) {
  const session=await mongoose.startSession(); let output;
  try {
    await session.withTransaction(async()=>{output=await work(session);});
    return output;
  } finally {await session.endSession();}
}
async function create(user,body) {
  const input=v.orderInput(body);
  return transaction(async(session)=>{
    const items=[];let subtotal=0;
    for(const line of input.items) {
      const f=await Food.findOneAndUpdate({_id:line.foodId,isActive:true,stock:{$gte:line.quantity}},{$inc:{stock:-line.quantity}},{session,new:true});
      if(!f)v.fail('A dish is unavailable or stock has changed. Refresh your menu.',409);
      subtotal+=f.price*line.quantity;
      items.push({foodId:f._id,foodName:f.name,unitPrice:f.price,quantity:line.quantity});
    }
    const deliveryFee=150;
    const [o]=await Order.create([{userId:user._id,customerName:user.name,address:input.address,phone:input.phone,items,subtotal,deliveryFee,total:subtotal+deliveryFee}],{session});
    return dto.order(o);
  });
}
async function status(id,user,status,customer=false) {
  v.id(id);
  return transaction(async(session)=>{
    const filter={_id:id,...(customer?{userId:user._id}:{})};
    const o=await Order.findOne(filter).session(session);
    if(!o)v.fail('Order not found.',404);
    if(customer ? (o.status!=='Pending'||status!=='Cancelled') : !transitions[o.status].includes(status))v.fail('Invalid order status transition.',409);
    if(status==='Cancelled'){
      for(const i of o.items){
        const r=await Food.updateOne({_id:i.foodId},{$inc:{stock:i.quantity}},{session});
        if(r.matchedCount!==1)v.fail('Unable to restore stock.',409);
      }
    }
    o.status=status;await o.save({session});return dto.order(o);
  });
}
module.exports={create,status,transitions};
