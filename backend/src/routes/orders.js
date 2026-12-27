const router=require('express').Router();
const Order=require('../models/Order');
const {auth,role}=require('../middleware/auth');
const service=require('../services/orders');
const v=require('../utils/validation');
const dto=require('../utils/dto');
router.use(auth);
const owned=u=>u.role==='Admin'?{}:{userId:u._id};
router.get('/',async(req,res)=>res.json((await Order.find(owned(req.user)).sort({createdAt:-1})).map(dto.order)));
router.get('/:id',async(req,res)=>{
  const o=await Order.findOne({_id:v.id(req.params.id),...owned(req.user)});if(!o)v.fail('Order not found.',404);res.json(dto.order(o));
});
router.post('/',role('Customer'),async(req,res)=>res.status(201).json(await service.create(req.user,req.body||{})));
router.patch('/:id/cancel',role('Customer'),async(req,res)=>res.json(await service.status(req.params.id,req.user,'Cancelled',true)));
router.patch('/:id/status',role('Admin'),async(req,res)=>res.json(await service.status(req.params.id,req.user,v.str(req.body?.status,'Status',1,30))));
router.put('/:id/feedback',role('Customer'),async(req,res)=>{
  const b=req.body||{},rating=v.integer(b.rating,'Rating',1,5),feedback=b.comment==null?null:v.str(b.comment,'Feedback',0,500);
  const o=await Order.findOneAndUpdate({_id:v.id(req.params.id),userId:req.user._id,status:'Delivered'},{$set:{rating,feedback}},{new:true,runValidators:true});
  if(!o)v.fail('You can rate only your delivered orders.',409);res.json(dto.order(o));
});
module.exports=router;
