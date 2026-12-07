import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {api} from "../lib/api";
const C=createContext(null);
export function AdminAuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(()=>!!sessionStorage.getItem("resita_admin_access_token")),[error,setError]=useState("");
 const clear=useCallback(()=>{api.clearSession();setUser(null);setLoading(false);},[]);
 const reloadUser=useCallback(async()=>{if(!sessionStorage.getItem("resita_admin_access_token")){setLoading(false);return null;}try{const r=await api.get("/auth/me");const u=r.data?.user;if(u?.role!=="admin")throw Error("This account does not have administrator access.");setUser(u);return u;}catch(e){clear();setError(e.message);return null;}finally{setLoading(false);}},[clear]);
 useEffect(()=>{reloadUser();},[reloadUser]);
 useEffect(()=>{const f=()=>clear();window.addEventListener("resita-admin-session-expired",f);return()=>window.removeEventListener("resita-admin-session-expired",f);},[clear]);
 const requestOtp=useCallback(email=>api.post("/otp/request",{target:email.trim().toLowerCase(),channel:"email",purpose:"login"}),[]);
 const verifyOtp=useCallback(async({challengeId,otp})=>{const r=await api.post("/otp/verify",{challengeId,otp});const d=r.data||{};if(!d.accessToken||!d.refreshToken||!d.user)throw Error("Login response did not contain a complete session.");if(d.user.role!=="admin")throw Error("This email belongs to a non-admin account.");api.saveSession(d);setUser(d.user);return d.user;},[]);
 const logout=useCallback(async()=>{try{if(sessionStorage.getItem("resita_admin_access_token"))await api.post("/auth/logout",{});}catch{}clear();},[clear]);
 const value=useMemo(()=>({user,loading,error,setError,requestOtp,verifyOtp,logout,reloadUser}),[user,loading,error,requestOtp,verifyOtp,logout,reloadUser]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
export function useAdminAuth(){const v=useContext(C);if(!v)throw Error("useAdminAuth must be used inside AdminAuthProvider");return v;}
