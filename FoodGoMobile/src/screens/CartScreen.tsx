import React,{useState} from 'react';
import {KeyboardAvoidingView,Platform,Text,View,Pressable} from 'react-native';
import {Button,CenterMessage,Field,FoodArt,Page,Stepper,useNotice} from '../components/UI';
import {useApp} from '../context/AppContext';
import {base,colors,errorText,money,phoneValid} from '../utils/theme';
export default function CartScreen({onOrdered,onBrowse}:{onOrdered:()=>void;onBrowse:()=>void}){
  const {cart,user,subtotal,deliveryFee,remove,add,deleteLine,checkout}=useApp(),{notify}=useNotice();
  const [address,setAddress]=useState(''),[phone,setPhone]=useState(user?.phone??''),[busy,setBusy]=useState(false),[errors,setErrors]=useState<Record<string,string>>({});
  async function submit(){
    const next:Record<string,string>={};
    if(address.trim().length<10)next.address='Enter a complete delivery address.';
    if(!phoneValid(phone))next.phone='Use a valid Pakistani mobile number.';
    setErrors(next);if(Object.keys(next).length)return;
    setBusy(true);try{const o=await checkout(address.trim(),phone.trim());notify('Order #'+o.id.slice(-6).toUpperCase()+' placed successfully.');onOrdered();}
    catch(e){notify(errorText(e),'error');}finally{setBusy(false);}
  }
  if(!cart.length)return <CenterMessage title="Your cart is empty" message="Explore the menu and add your favourites." retry={onBrowse}/>;
  return <KeyboardAvoidingView style={base.screen} behavior={Platform.OS==='ios'?'padding':'height'}><Page><Text style={base.title}>Your cart</Text>
    {cart.map(x=><View key={x.food.id} style={base.card}><View style={base.row}><View style={{width:78}}><FoodArt food={x.food} height={78}/></View><View style={{flex:1,gap:5}}><Text style={base.h2}>{x.food.name}</Text><Text style={base.brand}>{money(x.food.price*x.quantity)}</Text></View><Pressable disabled={busy} onPress={()=>deleteLine(x.food.id)}><Text style={{color:colors.red,fontWeight:'700'}}>Remove</Text></Pressable></View><Stepper quantity={x.quantity} onRemove={()=>{if(!busy)remove(x.food.id);}} onAdd={()=>{if(!busy&&!add(x.food))notify('Stock limit reached.','error');}} disabled={busy||x.quantity>=Math.min(50,x.food.stock)}/></View>)}
    <View style={base.card}><Text style={base.h2}>Order summary</Text><View style={base.between}><Text style={base.body}>Subtotal</Text><Text style={base.body}>{money(subtotal)}</Text></View><View style={base.between}><Text style={base.body}>Delivery</Text><Text style={base.body}>{money(deliveryFee)}</Text></View><View style={base.between}><Text style={base.h2}>Total</Text><Text style={[base.h2,base.brand]}>{money(subtotal+deliveryFee)}</Text></View></View>
    <Text style={base.h2}>Delivery details</Text><Field label="Delivery address" value={address} onChangeText={text=>{setAddress(text);setErrors(x=>({...x,address:''}));}} multiline maxLength={300} error={errors.address}/><Field label="Phone" value={phone} onChangeText={text=>{setPhone(text);setErrors(x=>({...x,phone:''}));}} keyboardType="phone-pad" error={errors.phone}/>
    <View style={base.card}><Text style={base.h2}>Cash on delivery</Text><Text style={base.muted}>Pay when your order arrives. Final price is checked by the server.</Text></View>
    <Button label={'Place order · '+money(subtotal+deliveryFee)} onPress={submit} busy={busy}/>
  </Page></KeyboardAvoidingView>;
}
