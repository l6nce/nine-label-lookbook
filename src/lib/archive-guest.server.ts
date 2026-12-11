import { getCookie, setCookie, getRequest, setResponseHeader } from '@tanstack/react-start/server';
export function guestIdentity() {
 setResponseHeader('Cache-Control','private, no-store');
 const existing=getCookie('archive-guest');
 if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)) return existing;
 const id=crypto.randomUUID();
 const secure=new URL(getRequest().url).protocol==='https:';
 // Embedded previews are cross-site, so HTTPS needs a partitioned SameSite=None cookie.
 setCookie('archive-guest',id,{httpOnly:true,secure,sameSite:secure?'none':'lax',partitioned:secure,path:'/',maxAge:60*60*24*365});
 return id;
}
