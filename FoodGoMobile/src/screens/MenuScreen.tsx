import React,{useCallback,useEffect,useState} from 'react';
import {FlatList,Modal,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {Button,CenterMessage,Field,FoodArt,Loading,Page,Stepper,useNotice} from '../components/UI';
import {useApp} from '../context/AppContext';
import type {Food} from '../models/types';
import {base,colors,errorText,money} from '../utils/theme';
import {SafeAreaView} from 'react-native-safe-area-context';
function Detail({food,close}:{food:Food;close:()=>void}){
  const {cart,add}=useApp(),{notify}=useNotice();const [q,setQ]=useState(1);
  const available=Math.min(food.stock,50)-(cart.find(x=>x.food.id===food.id)?.quantity??0);
  return <SafeAreaView style={base.screen}><Page><Button label="‹ Back to menu" onPress={close} secondary/><FoodArt food={food} height={250}/>
    <Text style={base.brand}>{food.category.toUpperCase()}</Text><Text style={base.title}>{food.name}</Text><Text style={base.body}>{food.description}</Text><Text style={[base.h2,base.brand]}>{money(food.price)}</Text>
    <Text style={base.muted}>{available>0?'Available to add: '+available:'Out of stock'}</Text>
    <Stepper quantity={q} onRemove={()=>setQ(x=>Math.max(1,x-1))} onAdd={()=>setQ(x=>x+1)} disabled={q>=available}/>
    <Button disabled={q>available} label={'Add to cart · '+money(q*food.price)} onPress={()=>{if(add(food,q)){close();notify('Added to your cart.');}else notify('Stock changed. Refresh the menu.','error');}}/>
  </Page></SafeAreaView>;
}
export default function MenuScreen(){
  const {user,call,add}=useApp(),{notify}=useNotice();const [foods,setFoods]=useState<Food[]>([]),[query,setQuery]=useState(''),[category,setCategory]=useState('All'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[selected,setSelected]=useState<Food|null>(null);
  const load=useCallback(async()=>{setLoading(true);setError('');try{setFoods(await call<Food[]>('/foods'));}catch(e){setError(errorText(e));}finally{setLoading(false);}},[call]);
  useEffect(()=>{load();},[load]);
  if(loading&&!foods.length)return <Loading/>;
  if(error&&!foods.length)return <CenterMessage title="Unable to load menu" message={error} retry={load}/>;
  const categories=['All',...new Set(foods.map(f=>f.category))],activeCategory=categories.includes(category)?category:'All';
  const results=foods.filter(f=>(activeCategory==='All'||f.category===activeCategory)&&(f.name+' '+f.description).toLowerCase().includes(query.toLowerCase()));
  return <View style={base.screen}><FlatList data={results} keyExtractor={f=>f.id} numColumns={2} refreshing={loading} onRefresh={load}
    contentContainerStyle={{padding:16,paddingBottom:28,gap:12}} columnWrapperStyle={{gap:10}} 
    ListHeaderComponent={<View style={{gap:13}}><Text style={base.h2}>Hi, {user?.name.split(' ')[0]}!</Text><Text style={base.title}>What are you craving?</Text><View style={styles.hero}><View style={{flex:1,gap:6}}><Text style={{color:colors.white,fontSize:28,fontWeight:'900'}}>Fresh. Fast.{'\n'}FoodGo.</Text><Text style={{color:'#D9E7D4',fontSize:14,lineHeight:20}}>Your favourites, with cash on delivery.</Text></View><Text style={{fontSize:64}}>🍔</Text></View>
    <Field label="Search dishes" value={query} onChangeText={setQuery} placeholder="Burger, pizza, biryani..." autoCorrect={false}/><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{categories.map(c=><Pressable key={c} onPress={()=>setCategory(c)} style={[styles.chip,activeCategory===c&&{backgroundColor:colors.brand}]}><Text style={{color:activeCategory===c?colors.white:colors.ink,fontWeight:'700'}}>{c}</Text></Pressable>)}</ScrollView>
    <Text style={base.h2}>Explore the menu</Text>{Boolean(error)&&<Text style={{color:colors.red}}>{error}</Text>}</View>}
    ListEmptyComponent={<Text style={[base.muted,{padding:20}]}>No dishes match your search.</Text>}
    renderItem={({item})=><View style={[base.card,{flex:1,maxWidth:'50%',padding:9}]}><Pressable onPress={()=>setSelected(item)} accessibilityRole="button"><FoodArt food={item}/><Text numberOfLines={2} style={{color:colors.ink,fontSize:15,fontWeight:'800',minHeight:42,marginTop:8}}>{item.name}</Text></Pressable><View style={base.between}><Text style={[base.brand,{fontSize:14}]}>{money(item.price)}</Text><Button style={{minHeight:36,paddingHorizontal:11,paddingVertical:5}} label="+" disabled={item.stock===0} onPress={()=>add(item)?notify('Added to cart.'):notify('Stock limit reached.','error')}/></View></View>}
  /><Modal visible={!!selected} onRequestClose={()=>setSelected(null)} animationType="slide">{selected&&<Detail food={selected} close={()=>setSelected(null)}/>}</Modal></View>;
}
const styles=StyleSheet.create({hero:{backgroundColor:colors.forest,borderRadius:24,padding:18,flexDirection:'row',alignItems:'center'},chip:{paddingHorizontal:15,paddingVertical:9,borderRadius:20,backgroundColor:colors.white,borderColor:colors.border,borderWidth:1}});
