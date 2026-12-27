import React,{useState} from 'react';
import {KeyboardAvoidingView,Platform,Pressable,Text,View} from 'react-native';
import {Button,Field,Page,useNotice} from '../components/UI';
import {useApp} from '../context/AppContext';
import {base,colors,emailValid,errorText,phoneValid} from '../utils/theme';
export default function AuthScreen(){
  const {signIn}=useApp(),{notify}=useNotice();
  const [signup,setSignup]=useState(false),[name,setName]=useState(''),[phone,setPhone]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[hidden,setHidden]=useState(true),[busy,setBusy]=useState(false),[errors,setErrors]=useState<Record<string,string>>({});
  async function submit(){
    const next:Record<string,string>={};
    if(signup&&name.trim().length<2)next.name='Enter your full name.';
    if(signup&&!phoneValid(phone))next.phone='Use a valid Pakistani mobile number.';
    if(!emailValid(email))next.email='Enter a valid email address.';
    if(password.length<8||password.length>128)next.password='Use 8–128 characters.';
    setErrors(next);if(Object.keys(next).length)return;
    setBusy(true);
    try{await signIn(signup,{email:email.trim(),password,...(signup?{name:name.trim(),phone:phone.trim()}:{})});}
    catch(e){notify(errorText(e),'error');}finally{setBusy(false);}
  }
  return <KeyboardAvoidingView style={base.screen} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={0}><Page>
    <View style={{marginTop:36,gap:10,marginBottom:16}}><View style={{backgroundColor:colors.brand,borderRadius:22,width:66,height:66,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:31}}>🍴</Text></View>
    <Text style={{fontSize:42,color:colors.brand,fontWeight:'900',letterSpacing:0}}>FoodGo</Text><Text style={base.title}>{signup?'Good food starts here.':'Your next meal awaits.'}</Text><Text style={base.muted}>{signup?'Create your FoodGo account.':'Sign in to explore the menu and track orders.'}</Text></View>
    {signup&&<><Field label="Full name" value={name} onChangeText={text=>{setName(text);setErrors(x=>({...x,name:''}));}} autoCapitalize="words" maxLength={80} error={errors.name}/><Field label="Mobile number" value={phone} onChangeText={text=>{setPhone(text);setErrors(x=>({...x,phone:''}));}} keyboardType="phone-pad" placeholder="03XX XXXXXXX" error={errors.phone}/></>}
    <Field label="Email" value={email} onChangeText={text=>{setEmail(text);setErrors(x=>({...x,email:''}));}} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} error={errors.email}/>
    <Field label="Password" value={password} onChangeText={text=>{setPassword(text);setErrors(x=>({...x,password:''}));}} secureTextEntry={hidden} autoCapitalize="none" maxLength={128} error={errors.password}/>
    <Pressable accessibilityRole="button" onPress={()=>setHidden(x=>!x)}><Text style={[base.brand,{textAlign:'right'}]}>{hidden?'Show password':'Hide password'}</Text></Pressable>
    <Button label={signup?'Create account':'Sign in'} onPress={submit} busy={busy}/>
    <Pressable disabled={busy} onPress={()=>setSignup(x=>!x)}><Text style={[base.brand,{textAlign:'center',padding:12}]}>{signup?'Already have an account? Sign in':'New to FoodGo? Create account'}</Text></Pressable>
  </Page></KeyboardAvoidingView>;
}
