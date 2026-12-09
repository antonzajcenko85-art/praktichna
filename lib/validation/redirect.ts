/** Only allow application routes after authentication; never accept scheme-relative or control chars. */
export function safeReturnPath(value:unknown):string{
 if(typeof value!=="string"||/[\\\u0000-\u0020\u007f]/.test(value))return "/";
 if(value==="/")return value;
 if(/^\/campaigns\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/(characters|sessions)$/i.test(value))return value;
 return "/";
}
