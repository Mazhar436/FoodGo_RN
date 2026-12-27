const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  name:{type:String,required:true}, description:{type:String,required:true},
  category:{type:String,required:true}, emoji:{type:String,default:'🍽️'},
  imageUrl:{type:String,default:null},price:{type:Number,required:true,min:1},stock:{type:Number,required:true,min:0},
  isActive:{type:Boolean,default:true}
},{timestamps:true});
module.exports=mongoose.model('Food',schema);
