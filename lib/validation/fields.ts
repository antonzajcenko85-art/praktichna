export function title(value:unknown):string|null {return typeof value==="string" && value.trim().length>=1 && value.trim().length<=100 ? value.trim():null}
export function uuid(value:string):boolean{return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)}
export function notes(value:unknown):string|null{return typeof value==="string" && value.length<=2000?value:null}
