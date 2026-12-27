const jwt=require('jsonwebtoken');
const User=require('../models/User');
const {fail}=require('../utils/validation');
function issue(user) {
  return jwt.sign({},process.env.JWT_SECRET,{algorithm:'HS256',subject:String(user._id),issuer:'foodgo-api',audience:'foodgo-mobile',expiresIn:'12h'});
}
async function auth(req,res,next) {
  const h=req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return next(new (require('../utils/validation').HttpError)(401,'Sign in first.'));
  let payload;
  try { payload=jwt.verify(h.slice(7),process.env.JWT_SECRET,{algorithms:['HS256'],issuer:'foodgo-api',audience:'foodgo-mobile'}); } catch { return next(new (require('../utils/validation').HttpError)(401,'Session expired. Sign in again.')); }
  const u=await User.findById(payload.sub);
  if (!u) fail('Account not found.',401);
  req.user=u; next();
}
function role(r) { return (req,res,next)=>{ if(req.user.role!==r) fail('Not authorized.',403); next(); }; }
module.exports={issue,auth,role};
