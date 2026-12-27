const mongoose = require('mongoose');
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (message, status=400) => { throw new HttpError(status, message); };
function str(value, name, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) fail(name + ' must be ' + min + '–' + max + ' characters.');
  return value.trim();
}
function email(value) {
  const v = str(value, 'Email', 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) fail('Enter a valid email.');
  return v;
}
function phone(value) {
  const v = str(value, 'Phone', 11, 13);
  if (!/^(\+92|0)3[0-9]{9}$/.test(v)) fail('Use 03XXXXXXXXX or +923XXXXXXXXX.');
  return v.startsWith('0') ? '+92' + v.slice(1) : v;
}
function password(value, min=8) {
  if (typeof value !== 'string' || value.length < min || value.length > 128) fail('Password must be ' + min + '–128 characters.');
  return value;
}
function integer(value, name, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) fail(name + ' must be a whole number from ' + min + ' to ' + max + '.');
  return value;
}
function id(value) {
  if (typeof value !== 'string' || !mongoose.isObjectIdOrHexString(value)) fail('Invalid ID.');
  return value.toLowerCase();
}
function foodInput(b) {
  let imageUrl = null;
  if (b.imageUrl != null && b.imageUrl !== '') {
    imageUrl = str(b.imageUrl,'Image URL',1,1000);
    try { const u = new URL(imageUrl); if(u.protocol !== 'https:' || !u.hostname) throw new Error(); } catch { fail('Use an HTTPS image URL.'); }
  }
  if (b.isActive !== undefined && typeof b.isActive !== 'boolean') fail('Visibility must be boolean.');
  return {name:str(b.name,'Name',1,100),description:str(b.description,'Description',1,1000),category:str(b.category,'Category',1,50),emoji:str(b.emoji,'Emoji',1,20),
    price:integer(b.price,'Price (PKR)',1,1000000),stock:integer(b.stock,'Stock',0,100000),imageUrl,isActive:b.isActive ?? true};
}
function orderInput(b) {
  const address = str(b.address,'Address',10,300);
  const p = phone(b.phone);
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) fail('Add 1–50 different menu items.');
  const combined = new Map();
  for (const line of b.items) {
    if (!line || typeof line !== 'object') fail('Invalid order item.');
    const foodId = id(line.foodId), q = integer(line.quantity,'Quantity',1,50);
    combined.set(foodId, (combined.get(foodId) || 0) + q);
    if (combined.get(foodId) > 50) fail('Maximum 50 units per food.');
  }
  return {address,phone:p,items:[...combined].map(([foodId,quantity])=>({foodId,quantity}))};
}
module.exports = {HttpError,fail,str,email,phone,password,integer,id,foodInput,orderInput};
