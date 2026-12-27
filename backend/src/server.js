require('dotenv').config();
const app=require('./app');
const {connect}=require('./config/db');
const {seedMenu}=require('./seed');
if(!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET)<32){console.error('Set JWT_SECRET (at least 32 bytes) in backend/.env.');process.exit(1);}
(async()=>{
 try{
  await connect();await seedMenu();
  const port=Number(process.env.PORT||5081),host=process.env.HOST||'127.0.0.1';
  app.listen(port,host,()=>console.log('FoodGo API listening at http://'+host+':'+port+'/api'));
 }catch(e){console.error(e.message);process.exit(1);}
})();
