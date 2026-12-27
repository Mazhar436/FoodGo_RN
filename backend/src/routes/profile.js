const router=require('express').Router();
const {auth}=require('../middleware/auth');
const v=require('../utils/validation');
const dto=require('../utils/dto');
router.use(auth);
router.get('/',(req,res)=>res.json(dto.user(req.user)));
router.put('/',async(req,res)=>{
  const b=req.body||{};
  req.user.name=v.str(b.name,'Name',2,80);req.user.phone=v.phone(b.phone);
  await req.user.save();res.json(dto.user(req.user));
});
module.exports=router;
