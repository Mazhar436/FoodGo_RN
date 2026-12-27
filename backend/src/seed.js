const Food=require('./models/Food');
const legacyMenu=[
['Classic Beef Burger','Burgers','Grilled beef patty, cheese, lettuce and house sauce.',650,40,'🍔'],
['Crispy Chicken Burger','Burgers','Golden crispy chicken, slaw and spicy mayo.',550,40,'🍔'],
['Chicken Tikka Pizza','Pizza','Tikka chicken, mozzarella and bell peppers.',1250,30,'🍕'],
['Margherita Pizza','Pizza','Tomato sauce, mozzarella and basil.',950,30,'🍕'],
['Chicken Biryani','Desi','Aromatic basmati rice and spiced chicken.',380,50,'🍛'],
['Chicken Karahi','Desi','Tomato and ginger chicken karahi.',1400,20,'🍗'],
['Loaded Fries','Sides','Crispy fries with cheese and tangy sauce.',350,50,'🍟'],
['Fresh Lime','Drinks','Chilled lime soda with mint.',180,60,'🍹'],
['Chocolate Brownie','Desserts','Rich chocolate brownie.',280,30,'🍫']];
async function legacySeedMenu(){if(process.env.SEED_MENU==='true' && !(await Food.exists({}))) await Food.insertMany(legacyMenu.map(([name,category,description,price,stock,emoji])=>({name,category,description,price,stock,emoji})));}
const menu=[
['Classic Beef Burger','Burgers','Flame-grilled beef patty, cheddar, lettuce and house sauce.',650,40,'🍔'],
['Crispy Chicken Burger','Burgers','Golden crispy chicken, crunchy slaw and spicy mayo.',550,40,'🍔'],
['Double Cheese Burger','Burgers','Two beef patties, melted cheese and pickles.',850,25,'🍔'],
['Zinger Burger','Fast Food','Crunchy chicken fillet with hot sauce and crisp lettuce.',590,35,'🍔'],
['Chicken Tikka Pizza','Pizza','Tikka chicken, mozzarella, onions and bell peppers.',1250,30,'🍕'],
['Margherita Pizza','Pizza','Tomato sauce, mozzarella, basil and olive oil.',950,30,'🍕'],
['Fajita Pizza','Pizza','Seasoned chicken, peppers, onions and cheese.',1150,28,'🍕'],
['Pepperoni Pizza','Pizza','Beef pepperoni, mozzarella and rich tomato sauce.',1350,24,'🍕'],
['Chicken Biryani','Biryani','Aromatic basmati rice with spiced chicken and raita.',380,50,'🍛'],
['Beef Biryani','Biryani','Slow-cooked beef, fragrant rice and caramelized onions.',450,40,'🍛'],
['Sindhi Biryani','Biryani','Tangy, spicy rice with chicken, potatoes and herbs.',420,35,'🍛'],
['Vegetable Biryani','Biryani','Basmati rice with seasonal vegetables and warming spices.',320,30,'🍛'],
['Chicken Karahi','Desi','Tomato and ginger chicken karahi with fresh coriander.',1400,20,'🍗'],
['Mutton Karahi','Desi','Tender mutton cooked with tomatoes, ginger and green chilli.',1750,15,'🍗'],
['Daal Makhani','Desi','Creamy black lentils slow-cooked with butter and spices.',480,25,'🥘'],
['Chicken Handi','Desi','Creamy chicken handi with fenugreek and aromatic spices.',1250,22,'🥘'],
['Loaded Fries','Fast Food','Crispy fries topped with cheese sauce and jalapenos.',350,50,'🍟'],
['Chicken Nuggets','Fast Food','Crispy bite-sized chicken with ketchup.',420,45,'🍗'],
['Club Sandwich','Fast Food','Chicken, egg, cheese and vegetables on toasted bread.',520,35,'🥪'],
['Chicken Shawarma','Fast Food','Spiced chicken, garlic sauce and pickles in soft pita.',480,35,'🥙'],
['Fresh Lime','Drinks','Chilled lime soda with mint and crushed ice.',180,60,'🍹'],
['Mango Lassi','Drinks','Creamy mango yogurt drink with a touch of cardamom.',220,45,'🥛'],
['Soft Drink','Drinks','Chilled carbonated drink served ice-cold.',120,80,'🥤'],
['Mint Margarita','Drinks','Fresh mint, lime and crushed ice.',250,50,'🍹'],
['Chocolate Brownie','Desserts','Rich chocolate brownie with a fudgy center.',280,30,'🍫'],
['Chocolate Lava Cake','Desserts','Warm chocolate cake with a molten chocolate center.',350,25,'🍰'],
['Kulfi Falooda','Desserts','Traditional kulfi with vermicelli, basil seeds and syrup.',300,30,'🍨'],
['Cheesecake Slice','Desserts','Creamy baked cheesecake with a biscuit base.',380,20,'🍰'],
['Fruit Chaat','Desserts','Seasonal fruit tossed with tangy masala and lemon.',240,30,'🍓'],
['Gulab Jamun','Desserts','Warm milk-solid dumplings in fragrant rose syrup.',220,35,'🍡']];
async function seedMenu(){
 if(process.env.SEED_MENU==='false')return;
 for(const [name,category,description,price,stock,emoji] of menu){
  const existing=await Food.find({name}).sort({_id:1});
  const data={name,category,description,price,stock,emoji};
  if(!existing.length){await Food.create(data);continue;}
  await Food.updateOne({_id:existing[0]._id},{$set:data});
  if(existing.length>1)await Food.deleteMany({_id:{$in:existing.slice(1).map(x=>x._id)}});
 }
}
module.exports={seedMenu};
