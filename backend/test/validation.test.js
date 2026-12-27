const test=require('node:test');const assert=require('node:assert/strict');
const v=require('../src/utils/validation');
const p=require('../src/utils/password');
test('validates Pakistani mobile numbers',()=>{assert.equal(v.phone('03001234567'),'+923001234567');assert.equal(v.phone('+923001234567'),'+923001234567');assert.throws(()=>v.phone('123'));});
test('combines duplicate order lines and rejects overstock quantities',()=>{const foodId='0123456789abcdef01234567';const base={address:'123 Example Street',phone:'03001234567'};assert.equal(v.orderInput({...base,items:[{foodId,quantity:2},{foodId,quantity:3}]}).items[0].quantity,5);assert.throws(()=>v.orderInput({...base,items:[{foodId,quantity:40},{foodId,quantity:11}]}));});
test('password hashes are salted and verified',async()=>{const a=await p.hashPassword('password123'),b=await p.hashPassword('password123');assert.notEqual(a,b);assert.equal(await p.verifyPassword('password123',a),true);assert.equal(await p.verifyPassword('wrongpassword',a),false);});
