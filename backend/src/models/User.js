const mongoose=require('mongoose');
const schema=new mongoose.Schema({
  name:{type:String,required:true}, email:{type:String,required:true,unique:true},
  phone:{type:String,default:''}, passwordHash:{type:String,required:true,select:false},
  role:{type:String,enum:['Customer','Admin'],default:'Customer'}
},{timestamps:true});
module.exports=mongoose.model('User',schema);
