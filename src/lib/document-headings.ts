export function documentHeadingId(node:{_key?:unknown;style?:unknown}){
 if(typeof node.style!=='string'||!/^h[1-6]$/.test(node.style))return undefined;
 if(typeof node._key!=='string'||!/^[A-Za-z0-9_-]+$/.test(node._key))return undefined;
 return /^bolum-\d+$/.test(node._key)?node._key:'baslik-'+node._key;
}

export type RelatedEntry = {href:string;title:string;label:string};
