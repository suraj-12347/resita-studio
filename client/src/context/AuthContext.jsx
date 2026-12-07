import React,{createContext,useCallback,useContext,useEffect,useState} from 'react';
import {api,apiData,setTokens,clearTokens} from '../api/client';
const AuthContext=createContext(null);
export function AuthProvider({children}){ const [user,setUser]=useState(null); const [loading,setLoading]=useState(true);
 const loadMe=useCallback(async()=>{try{const d=await apiData('/auth/me');setUser(d.user||d);return d.user||d;}catch{setUser(null);return null;}},[]);
 useEffect(()=>{ if(localStorage.getItem('resita_access_token')) loadMe().finally(()=>setLoading(false)); else setLoading(false); },[loadMe]);
 const requestOtp=({email})=>apiData('/otp/request',{method:'POST',auth:false,body:{target:email.trim().toLowerCase(),channel:'email',purpose:'login'}});
 const verifyOtp=async({challengeId,otp,name})=>{const d=await apiData('/otp/verify',{method:'POST',auth:false,body:{challengeId,otp,...(name?{name}:{})}});setTokens(d.accessToken,d.refreshToken);const u=d.user||await loadMe();setUser(u);return u;};
 const logout=async()=>{try{await api('/auth/logout',{method:'POST'});}catch{}clearTokens();setUser(null);};
 const value={user,loading,isAuthenticated:!!user,requestOtp,verifyOtp,logout,refreshUser:loadMe}; return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>; }
export const useAuth=()=>{const c=useContext(AuthContext);if(!c)throw new Error('useAuth must be used within AuthProvider');return c;};
