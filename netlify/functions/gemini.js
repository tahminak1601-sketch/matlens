exports.handler = async (event) => {
 const reply=(statusCode,data)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(data)});
 if(event.httpMethod!=='POST') return reply(405,{error:{message:'POST required'}});
 const key=process.env.GEMINI_API_KEY;
 if(!key) return reply(503,{error:{message:'Server key not configured'}});
 const model=event.queryStringParameters?.model || 'gemini-flash-latest';
 if(!['gemini-flash-latest','gemini-flash-lite-latest'].includes(model)) return reply(400,{error:{message:'Invalid model'}});
 try {
 const raw=event.isBase64Encoded?Buffer.from(event.body||'','base64').toString():event.body||'';
 if(raw.length>3000000) return reply(413,{error:{message:'Request too large'}});
 const body=JSON.parse(raw);
 if(!Array.isArray(body.contents)) return reply(400,{error:{message:'Invalid contents'}});
 body.generationConfig={...body.generationConfig,maxOutputTokens:2048};
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
 const data=await r.json();
 return reply(r.status,r.ok?data:{error:{message:'Gemini API error '+r.status}});
 } catch(e){return reply(502,{error:{message:'Gemini request failed'}});}
};
