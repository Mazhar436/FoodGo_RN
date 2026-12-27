import {StyleSheet} from 'react-native';
export const colors={brand:'#E85D32',ink:'#26241F',cream:'#FAF7F2',white:'#FFFFFF',muted:'#706C65',border:'#E7E1D8',forest:'#26392F',soft:'#FFE6D9',green:'#197342',red:'#B42318'};
export const money=(n:number)=>'Rs. '+n.toLocaleString('en-PK');
export const phoneValid=(p:string)=>/^(\+92|0)3[0-9]{9}$/.test(p.trim());
export const emailValid=(s:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
export const errorText=(error:unknown)=>error instanceof Error?error.message:'Something went wrong.';
export const base=StyleSheet.create({
  screen:{flex:1,backgroundColor:colors.cream}, content:{padding:20,gap:12,paddingBottom:28},
  title:{fontSize:29,fontWeight:'800',color:colors.ink,letterSpacing:-0.6}, h2:{fontSize:20,fontWeight:'800',color:colors.ink},
  body:{fontSize:15,lineHeight:22,color:colors.ink}, muted:{fontSize:13,color:colors.muted,lineHeight:19},
  row:{flexDirection:'row',alignItems:'center',gap:10}, between:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
  card:{backgroundColor:colors.white,borderRadius:20,padding:14,gap:8,borderColor:colors.border,borderWidth:1},
  brand:{color:colors.brand,fontWeight:'800'}, center:{alignItems:'center',justifyContent:'center'},
});
