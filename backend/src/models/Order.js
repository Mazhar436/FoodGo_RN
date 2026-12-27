const mongoose=require('mongoose');
const line=new mongoose.Schema({
  foodId:{type:mongoose.Schema.Types.ObjectId,ref:'Food',required:true},
  foodName:{type:String,required:true},unitPrice:{type:Number,required:true},quantity:{type:Number,required:true}
},{_id:false});
const schema=new mongoose.Schema({
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  customerName:{type:String,required:true},address:{type:String,required:true},phone:{type:String,required:true},
  items:{type:[line],required:true},subtotal:{type:Number,required:true},deliveryFee:{type:Number,required:true},total:{type:Number,required:true},
  status:{type:String,enum:['Pending','Confirmed','Preparing','OutForDelivery','Delivered','Cancelled'],default:'Pending'},
  rating:{type:Number,min:1,max:5,default:null},feedback:{type:String,default:null}
},{timestamps:true});
schema.index({userId:1,createdAt:-1});
module.exports=mongoose.model('Order',schema);
