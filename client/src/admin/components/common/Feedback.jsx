import {AlertCircle,CheckCircle2,LoaderCircle,PackageOpen} from "lucide-react";
export function Loading({label="Loading..."}){return <div className="ad-loading"><LoaderCircle className="ad-spin" size={22}/>{label}</div>}
export function ErrorBox({error,onRetry}){return error?<div className="ad-alert ad-error"><AlertCircle size={17}/><span>{error}</span>{onRetry&&<button onClick={onRetry}>Retry</button>}</div>:null}
export function SuccessBox({children}){return children?<div className="ad-alert ad-success"><CheckCircle2 size={17}/>{children}</div>:null}
export function Empty({title="No records found",description="There is nothing to display yet."}){return <div className="ad-empty"><PackageOpen size={28}/><b>{title}</b><span>{description}</span></div>}
