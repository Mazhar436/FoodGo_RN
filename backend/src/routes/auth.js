const router=require('express').Router();
const {rateLimit}=require('express-rate-limit');
const User=require('../models/User');
const v=require('../utils/validation');
const dto=require('../utils/dto');
const {issue}=require('../middleware/auth');
const {hashPassword,verifyPassword}=require('../utils/password');
router.use(rateLimit({windowMs:15*60*1000,limit:60,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many attempts. Try again later.'}}));
router.post('/register',async(req,res)=>{
  const b=req.body||{},email=v.email(b.email),name=v.str(b.name,'Name',2,80),phone=v.phone(b.phone),password=v.password(b.password);
  if (await User.exists({email})) v.fail('Email already registered.',409);
  const u=await User.create({email,name,phone,passwordHash:await hashPassword(password),role:'Customer'});
  res.status(201).json({token:issue(u),user:dto.user(u)});
});
router.post('/login',async(req,res)=>{
  const b=req.body||{},email=v.email(b.email),password=v.password(b.password);
  const u=await User.findOne({email}).select('+passwordHash');
  if (!u || !(await verifyPassword(password,u.passwordHash))) v.fail('Invalid email or password.',401);
  res.json({token:issue(u),user:dto.user(u)});
});
module.exports=router;
