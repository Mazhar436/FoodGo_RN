import React,{useCallback,useEffect,useState} from 'react';
import {KeyboardAvoidingView,Platform,Pressable,Text,View} from 'react-native';
import {Button,CenterMessage,Field,Loading,Page,useNotice} from '../components/UI';
import {useApp} from '../context/AppContext';
import type {Order,OrderStatus} from '../models/types';
import {base,colors,errorText,money} from '../utils/theme';
const next:Record<OrderStatus,OrderStatus[]>={Pending:['Confirmed','Cancelled'],Confirmed:['Preparing','Cancelled'],Preparing:['OutForDelivery','Cancelled'],OutForDelivery:['Delivered'],Delivered:[],Cancelled:[]};
const label=(s:OrderStatus)=>s==='OutForDelivery'?'Out for delivery':s;
function Rating({order,onSaved}:{order:Order;onSaved:()=>void}){
  const {call}=useApp(),{notify}=useNotice();const [rating,setRating]=useState(order.rating??0),[comment,setComment]=useState(order.feedback??''),[busy,setBusy]=useState(false),[ratingError,setRatingError]=useState('');
  async function save(){if(!rating){setRatingError('Choose a rating from 1 to 5.');return;}setBusy(true);try{await call('/orders/'+order.id+'/feedback','PUT',{rating,comment});notify('Feedback saved.');onSaved();}catch(e){notify(errorText(e),'error');}finally{setBusy(false);}}
  return <View style={{gap:8}}><Text style={base.h2}>Rate your order</Text><View style={base.row}>{[1,2,3,4,5].map(n=><Pressable key={n} accessibilityLabel={'Rate '+n+' stars'} onPress={()=>{setRating(n);setRatingError('');}}><Text style={{fontSize:27,color:n<=rating?'#E6A11B':colors.muted}}>{n<=rating?'★':'☆'}</Text></Pressable>)}</View>{Boolean(ratingError)&&<Text style={{color:colors.red,fontSize:12}}>{ratingError}</Text>}<Field label="Feedback (optional)" value={comment} onChangeText={setComment} multiline maxLength={500}/><Button label="Save feedback" onPress={save} busy={busy}/></View>;
}
export default function OrdersScreen({admin=false}:{admin?:boolean}){
  const {call}=useApp(),{notify,confirm}=useNotice();const [orders,setOrders]=useState<Order[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[busyId,setBusyId]=useState('');
  const load=useCallback(async()=>{setLoading(true);setError('');try{setOrders(await call<Order[]>('/orders'));}catch(e){setError(errorText(e));}finally{setLoading(false);}},[call]);
  useEffect(()=>{load();},[load]);
  async function change(o:Order,status:OrderStatus){
    setBusyId(o.id);try{await call('/orders/'+o.id+(admin?'/status':'/cancel'),'PATCH',admin?{status}:undefined);notify(status==='Cancelled'?'Order cancelled.':'Order updated.');await load();}catch(e){notify(errorText(e),'error');}finally{setBusyId('');}
  }
  function askConfirm(o:Order,status:OrderStatus){confirm({title:'Update order?',message:'Change to '+label(status)+'?',confirmLabel:status==='Cancelled'?'Cancel order':'Confirm',destructive:status==='Cancelled',onConfirm:()=>change(o,status)});}
  if(loading&&!orders.length)return <Loading/>;
  if(error&&!orders.length)return <CenterMessage title="Orders unavailable" message={error} retry={load}/>;
  return <KeyboardAvoidingView style={base.screen} behavior={Platform.OS==='ios'?'padding':'height'}><Page><View style={base.between}><Text style={base.title}>{admin?'Customer orders':'My orders'}</Text><Button label="Refresh" onPress={load} secondary/></View>
    {Boolean(error)&&<Text style={{color:colors.red}}>{error}</Text>}{!orders.length&&<Text style={base.muted}>No orders yet.</Text>}
    {orders.map(o=><View style={base.card} key={o.id}><View style={base.between}><Text style={base.h2}>#{o.id.slice(-6).toUpperCase()}</Text><Text style={{fontWeight:'800',color:o.status==='Cancelled'?colors.red:colors.green}}>{label(o.status)}</Text></View><Text style={base.muted}>{new Date(o.createdAt).toLocaleString()}</Text>
      {admin&&<Text style={base.body}>{o.customerName} · {o.phone}{'\n'}{o.address}</Text>}
      {o.items.map(i=><View key={i.foodId} style={base.between}><Text style={[base.body,{flex:1}]}>{i.quantity} × {i.foodName}</Text><Text style={base.body}>{money(i.unitPrice*i.quantity)}</Text></View>)}
      <View style={base.between}><Text style={base.h2}>Total (COD)</Text><Text style={base.brand}>{money(o.total)}</Text></View>
      {!admin&&o.status==='Pending'&&<Button secondary label="Cancel pending order" disabled={!!busyId} onPress={()=>askConfirm(o,'Cancelled')}/>} 
      {admin&&next[o.status].map(s=><Button key={s} label={label(s)} secondary={s==='Cancelled'} disabled={!!busyId} onPress={()=>askConfirm(o,s)}/>)}
      {!admin&&o.status==='Delivered'&&<Rating order={o} onSaved={load}/>}
      {admin&&o.rating!=null&&<Text style={base.body}>Rating: {o.rating}/5{ o.feedback?' · '+o.feedback:''}</Text>}
    </View>)}
  </Page></KeyboardAvoidingView>;
}
