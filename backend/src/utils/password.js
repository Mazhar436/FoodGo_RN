const {randomBytes,scrypt,timingSafeEqual} = require('node:crypto');
const {promisify} = require('node:util');
const derive = promisify(scrypt);
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password,salt,64);
  return salt + ':' + hash.toString('hex');
}
async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [salt,hash] = stored.split(':');
  if (!salt || !hash) return false;
  const computed = await derive(password,salt,64);
  const expected = Buffer.from(hash,'hex');
  return computed.length === expected.length && timingSafeEqual(computed,expected);
}
module.exports={hashPassword,verifyPassword};
