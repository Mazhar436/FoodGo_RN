import React,{createContext,useContext,useState,useEffect,useCallback,useRef,PropsWithChildren} from 'react';
import * as Keychain from 'react-native-keychain';
import {ApiError,request} from '../services/api';
import type {User,Food,CartLine,Order,AuthResponse} from '../models/types';
const service='com.foodgomobile.session';
type ContextValue={
  user:User|null; starting:boolean; cart:CartLine[]; count:number; subtotal:number; deliveryFee:number;
  signIn:(signup:boolean,body:object)=>Promise<void>; signOut:()=>Promise<void>;
  call:<T>(path:string,method?:string,body?:unknown)=>Promise<T>;
  add:(food:Food,quantity?:number)=>boolean; remove:(id:string)=>void; deleteLine:(id:string)=>void;
  checkout:(address:string,phone:string)=>Promise<Order>; updateProfile:(name:string,phone:string)=>Promise<void>;
};
const C=createContext<ContextValue|null>(null);
export function AppProvider({children}:PropsWithChildren){
  const [user,setUser]=useState<User|null>(null),[starting,setStarting]=useState(true),[cart,setCart]=useState<CartLine[]>([]);
  const token=useRef<string|undefined>(undefined),cartRef=useRef<CartLine[]>([]);
  const setLines=(lines:CartLine[])=>{cartRef.current=lines;setCart(lines);};
  const signOut=useCallback(async()=>{
    token.current=undefined;setUser(null);cartRef.current=[];setCart([]);
    try{await Keychain.resetGenericPassword({service});}catch{}
  },[]);
  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const stored=await Keychain.getGenericPassword({service});
        if(stored){const profile=await request<User>('/profile','GET',undefined,stored.password);if(active){token.current=stored.password;setUser(profile);}}
      }catch(e){if(e instanceof ApiError && e.status===401){try{await Keychain.resetGenericPassword({service});}catch{}}}
      finally{if(active)setStarting(false);}
    })();
    return ()=>{active=false;};
  },[]);
  const call=useCallback(async<T,>(path:string,method='GET',body?:unknown):Promise<T>=>{
    try{return await request<T>(path,method,body,token.current);}
    catch(e){if(e instanceof ApiError && e.status===401 && token.current)await signOut();throw e;}
  },[signOut]);
  async function signIn(signup:boolean,body:object){
    const result=await request<AuthResponse>(signup?'/auth/register':'/auth/login','POST',body);
    await Keychain.setGenericPassword('foodgo',result.token,{service});
    token.current=result.token;setLines([]);setUser(result.user);
  }
  function add(food:Food,quantity=1){
    const current=cartRef.current,existing=current.find(x=>x.food.id===food.id);
    const total=(existing?.quantity??0)+quantity;
    if(total>food.stock||total>50||!food.isActive||(!existing&&current.length>=50))return false;
    setLines(existing?current.map(x=>x.food.id===food.id?{food,quantity:total}:x):[...current,{food,quantity}]);return true;
  }
  function remove(id:string){setLines(cartRef.current.map(x=>x.food.id===id?{...x,quantity:x.quantity-1}:x).filter(x=>x.quantity>0));}
  function deleteLine(id:string){setLines(cartRef.current.filter(x=>x.food.id!==id));}
  async function checkout(address:string,phone:string){
    const items=cartRef.current.map(x=>({foodId:x.food.id,quantity:x.quantity}));
    const order=await call<Order>('/orders','POST',{address,phone,items});setLines([]);return order;
  }
  async function updateProfile(name:string,phone:string){setUser(await call<User>('/profile','PUT',{name,phone}));}
  return <C.Provider value={{user,starting,cart,count:cart.reduce((a,x)=>a+x.quantity,0),subtotal:cart.reduce((a,x)=>a+x.food.price*x.quantity,0),deliveryFee:150,signIn,signOut,call,add,remove,deleteLine,checkout,updateProfile}}>{children}</C.Provider>;
}
export function useApp(){const value=useContext(C);if(!value)throw new Error('AppProvider missing');return value;}
