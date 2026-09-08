import { database, bucket, mimeTypes, checkOrigin } from "@/lib/files";
export async function GET() {
  try {
    const result=await database().prepare("SELECT id,name,type,size,created_at FROM files ORDER BY created_at DESC").all();
    return Response.json({files:result.results},{headers:{"Cache-Control":"no-store"}});
  } catch(e) { console.error(e); return Response.json({error:"暂时无法读取资料，请稍后重试。"},{status:503}); }
}
export async function POST(request:Request) {
  if (!checkOrigin(request)) return Response.json({error:"请求来源无效"},{status:403});
  const name=(new URL(request.url).searchParams.get("name")||"").trim();
  const type=name.split(".").pop()?.toLowerCase()||"";
  if (!name || name.length>240 || /[\x00-\x1f/\\]/.test(name) || !mimeTypes[type]) return Response.json({error:"请上传 PDF、Office、TXT、Markdown 或 CSV 文档，文件名不超过 240 个字符。"},{status:400});
  const max=20*1024*1024;
  if (Number(request.headers.get("content-length"))>max) return Response.json({error:"单个文件不能超过 20 MB。"},{status:413});
  try {
    if(!request.body) return Response.json({error:"文件内容为空"},{status:400});
    const reader=request.body.getReader(); const chunks:Uint8Array[]=[]; let size=0;
    while(true) { const {done,value}=await reader.read(); if(done) break; size+=value.byteLength; if(size>max){await reader.cancel();return Response.json({error:"单个文件不能超过 20 MB。"},{status:413});} chunks.push(value); }
    if(!size) return Response.json({error:"不能上传空文件。"},{status:400});
    const bytes=new Uint8Array(size); let offset=0; for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
    if(type==="pdf" && new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-") return Response.json({error:"此文件不是有效的 PDF 文件。"},{status:400});
    const id=crypto.randomUUID(), created_at=new Date().toISOString();
    await bucket().put(id,bytes,{httpMetadata:{contentType:mimeTypes[type]}});
    try { await database().prepare("INSERT INTO files (id,name,type,size,created_at) VALUES (?,?,?,?,?)").bind(id,name,type,size,created_at).run(); }
    catch(e){await bucket().delete(id);throw e;}
    return Response.json({file:{id,name,type,size,created_at}},{status:201});
  } catch(e) {console.error(e);return Response.json({error:"上传未完成，请保留原文件并重试。"},{status:503});}
}
