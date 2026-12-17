import { PrismaClient } from '@prisma/client';
const db=new PrismaClient();
const cats=[['餐飲','🍱'],['飲料','🧋'],['交通','🚌'],['住宿','🏠'],['娛樂','🎬'],['文具用品','✏️'],['生活用品','🧻'],['其他','✨']];
try {
 for(const [name,emoji] of cats) await db.category.upsert({where:{name},update:{emoji},create:{name,emoji}});
 const items=[['雞腿便當',110,'餐飲'],['披薩',480,'餐飲'],['珍珠奶茶',70,'飲料'],['海報紙',25,'文具用品'],['麥克筆',45,'文具用品']];
 for(const [name,price,category] of items){const c=await db.category.findUnique({where:{name:category}});const existing=await db.commonItem.findFirst({where:{name,categoryId:c.id}});if(!existing)await db.commonItem.create({data:{name,price,categoryId:c.id}});}
 for(const [name,inviteCode,names] of [['週五慶生會','HBD520',['小美','小明','阿安','小雨']],['墾丁三天兩夜','KENT88',['小美','小明','阿安']]]){
  const found=await db.group.findUnique({where:{inviteCode}});if(found)continue;
  const g=await db.group.create({data:{name,inviteCode,members:{create:names.map(name=>({name}))}}});
  const ms=await db.member.findMany({where:{groupId:g.id}});const cat=await db.category.findUnique({where:{name:name.includes('墾丁')?'住宿':'餐飲'}});
  const amount=name.includes('墾丁')?3600:960;
  await db.expense.create({data:{groupId:g.id,categoryId:cat.id,payerId:ms[0].id,itemName:name.includes('墾丁')?'民宿訂金':'生日披薩',amount,shares:{create:ms.map(m=>({memberId:m.id,amount:amount/ms.length}))}}});
 }
} finally { await db.$disconnect(); }
