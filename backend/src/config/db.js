const mongoose=require('mongoose');
async function connect() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env.');
  await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
  const hello=await mongoose.connection.db.admin().command({hello:1});
  if (!hello.setName && hello.msg !== 'isdbgrid') throw new Error('FoodGo needs a MongoDB replica set or Atlas for atomic stock/order transactions. See README.');
  await Promise.all([require('../models/User').init(),require('../models/Food').init(),require('../models/Order').init()]);
}
module.exports={connect};
