import { database, bucket, mimeTypes, checkOrigin } from "@/lib/files";
type Context={params:Promise<{id:string}>};
export async function GET(request:Request,context:Context) {
  try {
    const {id}=await context.params;
    const file=await database().prepare("SELECT * FROM files WHERE id=?").bind(id).first<{name:string,type:string}>();
    if(!file) return Response.json({error:"文件不存在"},{status:404});
    const object=await bucket().get(id);
    if(!object) return Response.json({error:"文件暂时不可用"},{status:404});
    const inline=new URL(request.url).searchParams.get("preview")==="1" && ["pdf","txt","md"].includes(file.type);
    return new Response(object.body,{headers:{"Content-Type":mimeTypes[file.type]||"application/octet-stream","Content-Length":String(object.size),"Content-Disposition":`${inline?"inline":"attachment"}; filename="document.${file.type}"; filename*=UTF-8''${encodeURIComponent(file.name).replace(/'/g,"%27")}`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"frame-ancestors 'self'"}});
  }catch(e){console.error(e);return Response.json({error:"读取失败，请稍后重试。"},{status:503});}
}
export async function DELETE(request:Request,context:Context) {
  if(!checkOrigin(request)) return Response.json({error:"请求来源无效"},{status:403});
  try {
    const {id}=await context.params;
    await bucket().delete(id);
    await database().prepare("DELETE FROM files WHERE id=?").bind(id).run();
    return Response.json({ok:true});
  }catch(e){console.error(e);return Response.json({error:"删除未完成，请重试。"},{status:503});}
}
