require('dotenv').config();
const mongoose=require('mongoose');
const {connect}=require('./config/db');
const User=require('./models/User');
const v=require('./utils/validation');
const {hashPassword}=require('./utils/password');
(async()=>{
  try {
    const email=v.email(process.env.ADMIN_EMAIL),password=v.password(process.env.ADMIN_PASSWORD,12);
    await connect();
    const existing=await User.findOne({email});
    if(existing){
      if(existing.role!=='Admin') throw new Error('Email already belongs to a customer.');
      console.log('Admin already exists (password unchanged).');
    }else{
      await User.create({email,passwordHash:await hashPassword(password),name:'FoodGo Admin',role:'Admin',phone:''});
      console.log('Admin account created.');
    }
  } catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}
})();
