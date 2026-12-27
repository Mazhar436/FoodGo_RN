const test=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const mongoose=require('mongoose');
const uri=process.env.TEST_MONGODB_URI;
test('FoodGo API lifecycle with replica-set MongoDB',{skip:!uri},async()=>{
  process.env.JWT_SECRET='integration-test-only-long-secret-123456789';
  const dbName='foodgo_test_'+randomUUID().replaceAll('-','');
  let server;
  try{
    await mongoose.connect(uri,{dbName,serverSelectionTimeoutMS:15000});
    const User=require('../src/models/User'),Food=require('../src/models/Food'),Order=require('../src/models/Order');
    await Promise.all([User.init(),Food.init(),Order.init()]);
    const {hashPassword}=require('../src/utils/password');
    await User.create({name:'Admin',email:'admin@example.com',passwordHash:await hashPassword('adminPassword123'),role:'Admin'});
    const app=require('../src/app');
    server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
    const base='http://127.0.0.1:'+server.address().port+'/api';
    async function call(path,method='GET',body,token){
      const headers={'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})};
      const r=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
      return {status:r.status,data:await r.json().catch(()=>null)};
    }
    assert.equal((await call('/health')).status,200);
    const register=await call('/auth/register','POST',{name:'Customer A',email:'a@example.com',phone:'03001234567',password:'password123',role:'Admin'});
    assert.equal(register.status,201);assert.equal(register.data.user.role,'Customer');const customer=register.data.token;
    const second=await call('/auth/register','POST',{name:'Customer B',email:'b@example.com',phone:'+923001234568',password:'password123'});
    const admin=(await call('/auth/login','POST',{email:'admin@example.com',password:'adminPassword123'})).data.token;
    const dish={name:'Test Burger',description:'Fresh burger',category:'Burgers',emoji:'🍔',price:500,stock:5,isActive:true};
    assert.equal((await call('/foods','POST',dish,customer)).status,403);
    const created=await call('/foods','POST',dish,admin);assert.equal(created.status,201);const foodId=created.data.id;
    const payload={address:'123 Example Street',phone:'03001234567',items:[{foodId,quantity:2}],total:1};
    const first=await call('/orders','POST',payload,customer);assert.equal(first.status,201);const firstId=first.data.id;assert.equal(first.data.total,1150);
    assert.equal((await call('/foods/'+foodId)).data.stock,3);
    assert.equal((await call('/orders/'+firstId,'GET',undefined,second.data.token)).status,404);
    assert.equal((await call('/orders/'+firstId+'/feedback','PUT',{rating:5},customer)).status,409);
    const cancellations=await Promise.all([call('/orders/'+firstId+'/cancel','PATCH',undefined,customer),call('/orders/'+firstId+'/cancel','PATCH',undefined,customer)]);
    assert.deepEqual(cancellations.map(x=>x.status).sort(),[200,409]);assert.equal((await call('/foods/'+foodId)).data.stock,5);
    const next=await call('/orders','POST',payload,customer);const id=next.data.id;
    for(const status of ['Confirmed','Preparing','OutForDelivery','Delivered'])assert.equal((await call('/orders/'+id+'/status','PATCH',{status},admin)).status,200);
    assert.equal((await call('/orders/'+id+'/feedback','PUT',{rating:5,comment:'Great!'},customer)).data.rating,5);
    const bad=await call('/orders','POST',{...payload,items:[{foodId,quantity:4}]},customer);assert.equal(bad.status,409);
    assert.equal((await call('/foods','DELETE',undefined,admin)).status,404);
    assert.equal((await call('/foods/'+foodId,'DELETE',undefined,admin)).status,204);
    assert.equal((await call('/foods/'+foodId)).status,404);
    assert.equal((await call('/orders/'+id,'GET',undefined,customer)).data.items[0].foodName,'Test Burger');
    assert.equal((await call('/profile','PUT',{name:'Updated name',phone:'03001234567'},customer)).data.name,'Updated name');
  }finally{
    if(server)await new Promise(r=>server.close(r));
    if(mongoose.connection.readyState===1 && mongoose.connection.name===dbName)await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
