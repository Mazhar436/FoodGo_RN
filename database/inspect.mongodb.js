// Run in mongosh connected to the local FoodGo replica set.
db = db.getSiblingDB("foodgo");
db.users.find({}, {passwordHash:0}).limit(20);
db.foods.find({}, {name:1,price:1,stock:1,isActive:1}).sort({name:1});
db.orders.find().sort({createdAt:-1}).limit(20);
