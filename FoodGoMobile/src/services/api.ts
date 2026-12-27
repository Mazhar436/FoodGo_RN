// Default for USB testing: adb reverse tcp:5081 tcp:5081.
// Emulator without reverse: change to http://10.0.2.2:5081/api and rebuild.
export const API_BASE_URL='http://127.0.0.1:5081/api';
export class ApiError extends Error {
  status:number;
  constructor(status:number,message:string){super(message);this.status=status;}
}
export async function request<T>(path:string,method='GET',body?:unknown,token?:string):Promise<T>{
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const headers:Record<string,string>={Accept:'application/json'};
    if(body!==undefined)headers['Content-Type']='application/json';
    if(token)headers.Authorization='Bearer '+token;
    const response=await fetch(API_BASE_URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});
    if(response.status===204)return undefined as T;
    const data=await response.json().catch(()=>null);
    if(!response.ok)throw new ApiError(response.status,data?.message || ('Request failed ('+response.status+').'));
    return data as T;
  }catch(e){
    if(e instanceof ApiError)throw e;
    throw new Error('Cannot reach FoodGo API. Start the backend and check adb reverse / API URL.');
  }finally{clearTimeout(timeout);}
}
