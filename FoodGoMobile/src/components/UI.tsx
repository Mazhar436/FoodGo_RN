import React,{createContext,useContext,useState,PropsWithChildren} from 'react';
import {ActivityIndicator,Image,Modal,Pressable,ScrollView,StyleSheet,Text,TextInput,TextInputProps,useWindowDimensions,View,ViewStyle} from 'react-native';
import type {Food} from '../models/types';
import {base,colors} from '../utils/theme';
type Notice={message:string;tone:'success'|'error'};
type Confirm={title:string;message:string;confirmLabel?:string;destructive?:boolean;onConfirm:()=>void};
type NoticeContext={notify:(message:string,tone?:Notice['tone'])=>void;confirm:(options:Confirm)=>void};
const NoticeC=createContext<NoticeContext|null>(null);
export function NoticeProvider({children}:PropsWithChildren){
  const [notice,setNotice]=useState<Notice|null>(null),[confirm,setConfirm]=useState<Confirm|null>(null);
  const notify=(message:string,tone:Notice['tone']='success')=>setNotice({message,tone});
  return <NoticeC.Provider value={{notify,confirm:setConfirm}}>{children}{notice&&<Pressable accessibilityRole="button" onPress={()=>setNotice(null)} style={[styles.toast,notice.tone==='error'&&styles.toastError]}><Text style={styles.toastText}>{notice.message}</Text></Pressable>}
    <Modal transparent visible={!!confirm} animationType="fade" onRequestClose={()=>setConfirm(null)}><View style={styles.dialogBackdrop}><View style={styles.dialog}><Text style={base.h2}>{confirm?.title}</Text><Text style={base.body}>{confirm?.message}</Text><View style={base.row}><Button label="Back" secondary onPress={()=>setConfirm(null)} style={{flex:1}}/><Button label={confirm?.confirmLabel??'Confirm'} onPress={()=>{const action=confirm?.onConfirm;setConfirm(null);action?.();}} style={{flex:1,backgroundColor:confirm?.destructive?colors.red:colors.brand}}/></View></View></View></Modal>
  </NoticeC.Provider>;
}
export function useNotice(){const value=useContext(NoticeC);if(!value)throw new Error('NoticeProvider missing');return value;}
export function Page({children}:PropsWithChildren){
  const {width}=useWindowDimensions(),horizontal=width>=600?24:16;
  return <ScrollView style={base.screen} contentContainerStyle={[base.content,{paddingHorizontal:horizontal}]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>{children}</ScrollView>;
}
export function Button({label,onPress,busy,disabled,secondary,style}:{label:string;onPress:()=>void;busy?:boolean;disabled?:boolean;secondary?:boolean;style?:ViewStyle}){
  return <Pressable accessibilityRole="button" disabled={busy||disabled} onPress={onPress} style={[styles.button,secondary&&styles.secondary,(busy||disabled)&&styles.disabled,style]}>
    {busy?<ActivityIndicator color={secondary?colors.brand:colors.white}/>:<Text style={[styles.buttonText,secondary&&{color:colors.brand}]}>{label}</Text>}
  </Pressable>;
}
export function Field({label,error,...props}:TextInputProps&{label:string;error?:string}){
  return <View style={{gap:5}}><Text style={styles.label}>{label}</Text><TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.muted} style={[styles.input,props.multiline&&{minHeight:95,textAlignVertical:'top'},Boolean(error)&&styles.inputError,props.style]} />{Boolean(error)&&<Text style={styles.errorText}>{error}</Text>}</View>;
}
export function FoodArt({food,height=114}:{food:Food;height?:number}){
  const [failed,setFailed]=useState(false);
  return <View style={[styles.art,{height}]}>
    {food.imageUrl&&!failed?<Image source={{uri:food.imageUrl}} onError={()=>setFailed(true)} style={StyleSheet.absoluteFill} resizeMode="cover"/>:<Text style={{fontSize:Math.min(88,height*.51)}}>{food.emoji||'🍽️'}</Text>}
  </View>;
}
export function CenterMessage({title,message,retry}:{title:string;message:string;retry?:()=>void}){
  return <View style={[base.screen,base.center,{padding:28,gap:12}]}><Text style={[base.h2,{textAlign:'center'}]}>{title}</Text><Text style={[base.muted,{textAlign:'center'}]}>{message}</Text>{retry&&<Button label="Try again" onPress={retry}/>}</View>;
}
export function Loading(){return <View style={[base.screen,base.center]}><ActivityIndicator size="large" color={colors.brand}/></View>;}
export function Stepper({quantity,onAdd,onRemove,disabled}:{quantity:number;onAdd:()=>void;onRemove:()=>void;disabled?:boolean}){
  return <View style={base.row}><Button label="−" secondary onPress={onRemove} disabled={quantity<=0} style={styles.small}/><Text style={base.h2}>{quantity}</Text><Button label="+" onPress={onAdd} disabled={disabled} style={styles.small}/></View>;
}
const styles=StyleSheet.create({button:{backgroundColor:colors.brand,borderRadius:16,minHeight:50,paddingHorizontal:16,paddingVertical:12,alignItems:'center',justifyContent:'center'},secondary:{backgroundColor:colors.soft,borderColor:colors.border,borderWidth:1},disabled:{opacity:.5},buttonText:{color:colors.white,fontWeight:'800',fontSize:15,textAlign:'center'},label:{color:colors.ink,fontWeight:'700',fontSize:13},input:{backgroundColor:colors.white,borderWidth:1,borderColor:colors.border,minHeight:53,borderRadius:14,paddingHorizontal:14,paddingVertical:10,color:colors.ink,fontSize:16},inputError:{borderColor:colors.red},errorText:{color:colors.red,fontSize:12,lineHeight:17},art:{backgroundColor:'#F5E8D7',borderRadius:15,overflow:'hidden',alignItems:'center',justifyContent:'center'},small:{minHeight:36,minWidth:38,paddingHorizontal:12,paddingVertical:6,borderRadius:10},toast:{position:'absolute',left:16,right:16,bottom:90,backgroundColor:colors.forest,borderRadius:14,paddingHorizontal:18,paddingVertical:14,zIndex:20,elevation:8},toastError:{backgroundColor:colors.red},toastText:{color:colors.white,fontWeight:'700',fontSize:14,textAlign:'center'},dialogBackdrop:{flex:1,backgroundColor:'rgba(0,0,0,.45)',padding:24,justifyContent:'center'},dialog:{backgroundColor:colors.white,borderRadius:20,padding:20,gap:14}});
