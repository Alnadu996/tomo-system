// Transport boundary for a future authorized provider endpoint. No HTTP route or outbound sender.
export async function verifyProviderSignature(rawBytes,header,secret){
 if(!(rawBytes instanceof Uint8Array)||typeof secret!=='string'||!secret||!/^sha256=[a-f0-9]{64}$/.test(header||''))return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const signature=Uint8Array.from(header.slice(7).match(/../g),pair=>parseInt(pair,16));
 return crypto.subtle.verify('HMAC',key,signature,rawBytes);
}
