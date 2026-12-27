import React,{useState} from 'react';
import {Pressable,Text,View,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useApp} from '../context/AppContext';
import {base,colors} from '../utils/theme';
import {Loading} from '../components/UI';
import AuthScreen from './AuthScreen';
import MenuScreen from './MenuScreen';
import CartScreen from './CartScreen';
import OrdersScreen from './OrdersScreen';
import ProfileScreen from './ProfileScreen';
import AdminScreen from './AdminScreen';
type Tab='Menu'|'Cart'|'Orders'|'Profile'|'Manage';
function SignedIn(){
  const {user,count}=useApp();
  const admin=user?.role==='Admin';
  const [tab,setTab]=useState<Tab>(admin?'Manage':'Menu');
  const tabs:{name:Tab;icon:string}[]=admin?[{name:'Manage',icon:'▦'},{name:'Orders',icon:'▤'},{name:'Profile',icon:'◉'}]:[{name:'Menu',icon:'⌂'},{name:'Cart',icon:'▣'},{name:'Orders',icon:'▤'},{name:'Profile',icon:'◉'}];
  return <SafeAreaView style={base.screen}><View style={styles.header}><Text style={{color:colors.brand,fontSize:26,fontWeight:'900',letterSpacing:-1}}>FoodGo{admin?' Admin':''}</Text><Text style={base.muted}>{admin?'Restaurant dashboard':'Food delivery'}</Text></View>
  <View style={{flex:1}}>{tab==='Manage'?<AdminScreen/>:tab==='Menu'?<MenuScreen/>:tab==='Cart'?<CartScreen onOrdered={()=>setTab('Orders')} onBrowse={()=>setTab('Menu')}/>:tab==='Orders'?<OrdersScreen admin={admin}/>:<ProfileScreen/>}</View>
  <View style={styles.nav}>{tabs.map(t=><Pressable key={t.name} accessibilityRole="tab" accessibilityState={{selected:tab===t.name}} onPress={()=>setTab(t.name)} style={[styles.tab,tab===t.name&&{backgroundColor:colors.soft}]}><Text style={{fontSize:21,color:tab===t.name?colors.brand:colors.muted}}>{t.icon}</Text><Text style={{fontSize:12,fontWeight:'700',color:tab===t.name?colors.brand:colors.muted}}>{t.name}{t.name==='Cart'&&count>0?' ('+count+')':''}</Text></Pressable>)}</View></SafeAreaView>;
}
export default function Shell(){const {user,starting}=useApp();if(starting)return <Loading/>;if(!user)return <SafeAreaView style={base.screen}><AuthScreen/></SafeAreaView>;return <SignedIn key={user.id}/>;}
const styles=StyleSheet.create({header:{paddingHorizontal:18,paddingVertical:12,backgroundColor:colors.cream,borderBottomWidth:1,borderBottomColor:colors.border},nav:{backgroundColor:colors.white,borderTopWidth:1,borderTopColor:colors.border,flexDirection:'row',padding:7,gap:5},tab:{flex:1,borderRadius:14,paddingVertical:9,alignItems:'center',gap:2}});
