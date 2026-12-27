import React,{useState} from 'react';
import {KeyboardAvoidingView,Platform,Text,View} from 'react-native';
import {Button,Field,Page,useNotice} from '../components/UI';
import {useApp} from '../context/AppContext';
import {base,colors,errorText,phoneValid} from '../utils/theme';
export default function ProfileScreen(){
 const {user,updateProfile,signOut}=useApp(),{notify}=useNotice();const [name,setName]=useState(user?.name??''),[phone,setPhone]=useState(user?.phone??''),[busy,setBusy]=useState(false),[errors,setErrors]=useState<Record<string,string>>({});
 async function save(){const next:Record<string,string>={};if(name.trim().length<2)next.name='Enter your full name.';if(!phoneValid(phone))next.phone='Use a valid Pakistani mobile number.';setErrors(next);if(Object.keys(next).length)return;setBusy(true);try{await updateProfile(name.trim(),phone.trim());notify('Profile updated.');}catch(e){notify(errorText(e),'error');}finally{setBusy(false);}}
 return <KeyboardAvoidingView style={base.screen} behavior={Platform.OS==='ios'?'padding':'height'}><Page><Text style={base.title}>My profile</Text><View style={[base.card,{alignItems:'center',padding:24}]}><View style={{width:74,height:74,borderRadius:37,backgroundColor:colors.soft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:32,color:colors.brand,fontWeight:'800'}}>{user?.name.charAt(0).toUpperCase()}</Text></View><Text style={base.h2}>{user?.name}</Text><Text style={base.muted}>{user?.email}</Text></View><Field label="Full name" value={name} onChangeText={text=>{setName(text);setErrors(x=>({...x,name:''}));}} maxLength={80} error={errors.name}/><Field label="Phone" value={phone} onChangeText={text=>{setPhone(text);setErrors(x=>({...x,phone:''}));}} keyboardType="phone-pad" error={errors.phone}/><Button label="Save profile" onPress={save} busy={busy}/><Button label="Sign out" onPress={()=>{signOut();}} secondary disabled={busy}/></Page></KeyboardAvoidingView>;
}
