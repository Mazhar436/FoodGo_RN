const router=require('express').Router();
const Food=require('../models/Food');
const {auth,role}=require('../middleware/auth');
const v=require('../utils/validation');
const {food}=require('../utils/dto');
router.get('/',async(req,res)=>res.json((await Food.find({isActive:true}).sort({category:1,name:1})).map(food)));
router.get('/admin',auth,role('Admin'),async(req,res)=>res.json((await Food.find().sort({category:1,name:1})).map(food)));
router.get('/:id',async(req,res)=>{const f=await Food.findOne({_id:v.id(req.params.id),isActive:true});if(!f)v.fail('Food not found.',404);res.json(food(f));});
router.post('/',auth,role('Admin'),async(req,res)=>res.status(201).json(food(await Food.create(v.foodInput(req.body||{})))));
router.put('/:id',auth,role('Admin'),async(req,res)=>{
  const f=await Food.findByIdAndUpdate(v.id(req.params.id),{$set:v.foodInput(req.body||{})},{new:true,runValidators:true});
  if(!f)v.fail('Food not found.',404);res.json(food(f));
});
router.delete('/:id',auth,role('Admin'),async(req,res)=>{
  const f=await Food.findByIdAndUpdate(v.id(req.params.id),{$set:{isActive:false}});
  if(!f)v.fail('Food not found.',404);res.status(204).end();
});
module.exports=router;
