// A one-time extension to the original demo. All operational links use local IDs.
import {sampleArt} from './sampleArt.js';

const people=[
  'Minh Châu Trần','Quang Huy Phạm','Thảo Vy Nguyễn','Đức Anh Lê','Ngọc Trâm Võ','Gia Bảo Đỗ',
  'Khánh An Lý','Hải Yến Trịnh','Nhật Minh Hồ','Bảo Ngọc Dương','Tuấn Kiệt Bùi','Thanh Hà Mai',
  'Hương Giang Vũ','Tấn Phát Đặng','Anh Thư Phan','Quốc Khánh Hà','Mỹ Duyên Tạ','Bảo Long Lâm',
  'Trúc Chi Ngô','Hữu Nghĩa Lưu','Diệu Linh Trần','Xuân Sơn Lê','Ánh Tuyết Phạm','Thiên Nam Nguyễn',
  'Bích Ngân Đỗ','Đình Phúc Phan','Phương Uyên Hoàng','Trọng Nhân Võ','Thùy Dương Bùi','Vĩnh Khang Lý',
  'Gia Hân Nguyễn','Mạnh Cường Hồ','Cẩm Tú Đặng','Thanh Tùng Trịnh','Bảo Thy Mai','Duy Khoa Trần',
  'Quỳnh Anh Hà','Đăng Khoa Phạm','Hoàng Yến Lâm','Hồng Phúc Võ','Kiều Oanh Vũ','Việt Anh Đỗ'
];
const firms=[
  ['Maison Retail','Fashion'],['Annam Gourmet','Food & beverage'],['PNJ','Jewelry'],['Nhà Xinh','Furniture'],
  ['Fahasa','Publishing'],['Điện Máy Xanh','Electronics'],['Pizza 4P’s','Hospitality'],['Biti’s','Footwear'],
  ['Dalat Hasfarm','Flowers'],['Yody','Apparel'],['Cộng Cà Phê','Coffee'],['Kềm Nghĩa','Personal care'],
  ['Hasaki','Beauty'],['Vietravel','Travel'],['Gumac','Fashion'],['King Coffee','Coffee'],
  ['Con Cưng','Retail'],['Phúc Long','Beverages']
];
const range=[
  ['Linen Overshirt','Apparel',595,'shirt'],['Saigon Canvas Tote','Accessories',245,'bag'],
  ['Bát Tràng Stoneware Mug','Home & Living',185,'cup'],['Đà Lạt Cold Brew','Food & Beverage',155,'bottle'],
  ['Bamboo Desk Lamp','Home & Living',815,'lamp'],['Mekong Tea Selection','Gift sets',535,'gift'],
  ['Acacia Serving Board','Kitchen',355,'board'],['Citrus Travel Candle','Home fragrance',265,'candle'],
  ['Weekend Duffel','Travel',985,'bag'],['Jasmine Oolong 150g','Tea & coffee',195,'tea'],
  ['Trail Flask 750ml','Outdoors',415,'bottle'],['Indigo Cotton Shirt','Apparel',525,'shirt'],
  ['Matcha Ceremony Box','Gift sets',965,'gift'],['Coconut Wax Candle','Home fragrance',295,'candle'],
  ['Huế Breakfast Blend','Tea & coffee',265,'tea'],['Market Shopper','Accessories',345,'bag'],
  ['Lotus Bedside Light','Home & Living',725,'lamp'],['Copper Travel Mug','Travel',385,'cup'],
  ['Ginger Honey Syrup','Food & Beverage',155,'bottle'],['Olive Picnic Board','Outdoors',475,'board'],
  ['Family Brunch Box','Gift sets',1125,'gift'],['Cloud Cotton Tee','Apparel',375,'shirt'],
  ['Hội An Lantern','Home & Living',625,'lamp'],['Cacao Nibs 250g','Food & Beverage',215,'tea']
];
const agents=['Sang Nguyen','Khoa Le','Bao Tran'];
const pick=(arr,i)=>arr[i%arr.length];
const digits=i=>String(i+1).padStart(3,'0');
const dayMs=86400000;

export function expandWorkspace(db,today,workspace){
  if(db.demoScenarioVersion>=2)return;
  const now=today(),base=Date.parse(now),offset=workspace==='lotus'?7:0;
  const date=days=>new Date(base+days*dayMs).toISOString().slice(0,10);
  const id=(kind,n)=>kind+'-'+(offset?'LT':'NV')+'-'+digits(n);
  const catalog=db.catalogAdmin;
  const add=(key,name,fields={})=>{
    const rows=catalog[key]??=[];
    const found=rows.find(row=>row.name.toLowerCase()===name.toLowerCase());
    if(found)return found;
    const record={id:id(key,rows.length),name,active:true,...fields};
    rows.push(record);
    return record;
  };
  const companies=firms.map(([name,industry],i)=>({
    id:id('CO',i),name,industry,employees:[180,460,1520,245,860,3200][i%6]+i*7,
    color:pick(['#d2e6ff','#f9d9bd','#d7efda','#e6dbff','#ffe1ea'],i),text:'#39435a'
  }));
  db.companies.push(...companies);
  const contacts=people.map((_,i)=>{
    const name=pick(people,i+offset);
    const username=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Đ/g,'D').toLowerCase().replaceAll(' ','.');
    return {id:id('C',i),name,email:username+'@example.com',phone:'+84 90 '+(312+i*11)+' '+(4732+i*31),
      companyId:pick(companies,i).id,role:pick(['Buyer','Operations Lead','Account Director','Store Manager','Partnerships','Merchandiser','Founder'],i),
      status:i<24?'Customer':pick(['Hot Lead','Warm','Cold','Warm','Hot Lead'],i),
      source:pick(['Website','Referral','Social','Ads','Website','Social','Referral'],i),owner:pick(agents,i),
      created:date(i<24?-420+i*2:-1-(i*5)%32),notes:[pick(['Prefers a consolidated VAT invoice.','Send the seasonal catalog before the next call.','Confirm delivery by phone before dispatch.','Interested in a volume discount for store openings.','Requests recyclable packaging for corporate gifts.'],i)]
    };
  });
  db.contacts.push(...contacts);
  const stages=db.settings.stages||['Lead In','Contact Made','Proposal Sent','Negotiation','Closed Won'];
  const offers=['Staff welcome kits','Retail launch','Holiday hampers','Regional distribution','Loyalty rewards','Store replenishment','Wholesale renewal','Corporate gifting','Co-branded collection'];
  db.deals.push(...Array.from({length:24},(_,i)=>{
    const c=contacts[i<9?i:15+i],won=i<9;
    const stage=won?'Closed Won':pick(stages.filter(s=>s!=='Closed Won'),i)||'Lead In';
    return {id:id('D',i),name:pick(companies,i<9?i:15+i).name+' · '+pick(offers,i+offset),contactId:c.id,companyId:c.companyId,
      value:(12+(i*19+offset)%83)*1000000,owner:c.owner,stage,probability:won?100:Math.round(85*(stages.indexOf(stage)+1)/Math.max(1,stages.length-1)),closeDate:date(won?-3-i*15:2+(i-9)*3)};
  }));
  const taskNames=['Confirm sample quantities','Review freight quote','Schedule product demo','Send wholesale pricing','Verify billing address','Review campaign brief','Confirm restock window','Share new catalog','Review return photos','Prepare renewal offer','Check delivery timeline','Approve gift packaging'];
  for(let i=0;i<28;i++){
    const contact=contacts[i];
    db.tasks.push({id:id('TASK',i),title:pick(taskNames,i)+' · '+pick(companies,i).name,type:pick(['Call','Task','Meeting','Email'],i),
      contactId:contact.id,due:date(i<7?0:i<13?6-i:i<22?i-12:21-i),time:pick(['08:45','10:15','11:30','13:15','14:30','15:45','16:30'],i),done:i>=22,owner:contact.owner});
    db.activities.push({id:id('ACT',i),contactId:contact.id,type:pick(['email','call','meeting','note'],i),
      text:pick(['requested the corporate price list','confirmed the delivery window','reviewed packaging samples','shared feedback on the first shipment','approved the revised proposal'],i),time:date(-1-Math.floor(i/3)),color:pick(['#e0efff','#ddf5ea','#f9e3bf','#f1e6ff'],i)});
  }
  const issues=['Duplicate charge on checkout','Update the delivery phone number','Exchange a damaged mug','Gift card not recognized','VAT invoice for a bulk order','Package missing from split delivery','Change the size before shipping','Check a delayed refund','Apply a welcome voucher','Combine two shipments','Update the company tax ID','Missing item in gift set','Request an express delivery quote','Replacement for a cracked lid','Tracking link has expired','Cancel a recurring order','Confirm pickup for return','Product care instructions','Reset access to customer account','Change order recipient','Update newsletter preferences','Request proof of delivery','Correct a shipping address','Check availability for 50 units'];
  const cases=issues.map((subject,i)=>{
    const createdAt=new Date(Date.now()-(i<4?i*.4+0.1:i*9)*3600000).toISOString();
    const status=pick(['Open','In Progress','Open','Resolved','Resolved'],i);
    const reply=status!=='Open'?{firstReplyAt:new Date(Math.min(Date.now(),Date.parse(createdAt)+(i%6+1)*1800000)).toISOString(),firstReplyText:'We received your request about “'+subject.toLowerCase()+'” and checked the account history. We will follow up by email.'}:{};
    return {id:id('CASE',i),subject,contactId:contacts[i].id,priority:pick(['Urgent','High','Medium','Low','High','Medium','Low'],i),status,createdAt,created:createdAt.slice(0,10),assignee:pick(agents,i),...reply};
  });
  db.tickets.unshift(...cases);
  const vendors=['Dệt May An Phú','Túi Việt Sài Gòn','Gốm Sông Hồng','Nông Trại Cầu Đất','Tre Xanh Hội An','Quà Việt','Mộc Gia','Hương Nhà','Trà Bảo Lộc'];
  vendors.forEach((name,i)=>add('suppliers',name,{email:'supply'+digits(i)+'@example.com',phone:'028 7300 '+(3100+i*12),leadTime:3+i%7}));
  ['Made to order','Seasonal collection','Subscription','Limited edition','Sample kit'].forEach(n=>add('product-types',n));
  const goods=range.map(([name,category,price,art],i)=>{
    add('product-categories',category);
    const vendor={shirt:0,bag:1,cup:2,bottle:3,lamp:4,gift:5,board:6,candle:7,tea:8}[art];
    return {id:id('P',i),name,sku:id(art.toUpperCase(),i),category,price:price*1000,stock:0,type:art==='gift'?'Bundle':'Physical product',
      supplier:vendors[vendor],color:pick(['#e2e7fa','#f8e6d0','#d3eee4','#f3d9e1'],i)};
  });
  db.products.push(...goods);
  const locations=db.warehouses.slice(0,3);
  const levels=[];
  for(const [i,p] of goods.entries()){
    locations.forEach((w,j)=>{
      const onHand=i===23?0:locations.length>1&&(i+j)%6===0?4+i%8:35+(i*27+j*53+offset)%126;
      levels.push({id:id('INV',levels.length),warehouseId:w.id,productId:p.id,onHand,reserved:0,reorder:15+(i+j)%10});
    });
  }
  db.inventory.push(...levels);
  const images=sampleArt(db,goods,range);
  const context={db,now,date,id,add,offset,contacts,goods,images,locations,levels};
  context.campaigns=seedMarketing(context);
  if(locations.length)seedCommerce(context);
  for(const p of goods){
    p.stock=levels.filter(l=>l.productId===p.id).reduce((n,l)=>n+l.onHand-l.reserved,0);
    p.status=p.stock===0?'Out of stock':p.stock<20?'Low stock':'Active';
  }
  db.demoScenarioVersion=2;
}

function seedMarketing({db,date,id,add,images,offset,contacts}){
  const config=db.integrations??={gateway:'Manual',provider:'Local demo',model:''};
  const accounts=config.paymentAccounts??=[{id:'default-payment',gateway:config.gateway,label:'Default account',reference:'demo-default',environment:'Sandbox',enabled:true}];
  const providers=[
    ['momo-store','MoMo','Online store'],['momo-social','MoMo','Social commerce'],['vnpay-store','VNPay','Retail checkout'],
    ['vnpay-market','VNPay','Marketplace'],['stripe-web','Stripe','International store'],['zalo-mobile','ZaloPay','Mobile checkout'],
    ['cod-local','Cash on delivery','Domestic delivery'],['bank-b2b','Bank transfer','Wholesale invoices']
  ];
  for(const [key,gateway,label] of providers){
    if(config.accountsInitialized&&['momo-store','momo-social','vnpay-store'].includes(key))continue;
    if(!accounts.some(a=>a.id===key||a.gateway===gateway&&a.reference==='sandbox-'+key))
      accounts.push({id:key,gateway,label,reference:'sandbox-'+key,environment:'Sandbox',enabled:true});
  }
  config.accountsInitialized=true;
  const enabled=accounts.filter(a=>a.enabled&&a.environment==='Sandbox'&&a.reference==='sandbox-'+a.id);
  db.savedSegments??=[];
  const segments=[
    ['Returning shoppers','Order count is greater than 1',0],
    ['Premium baskets','Lifetime spend is greater than $39.22',2500000],
    ['Recent purchasers','Last order is within 30 days',0],
    ['Checkout reminders','Has an abandoned cart',0],
    ['Loyalty win-back','Has not ordered in 90 days',500000]
  ];
  segments.forEach(([name,condition,minSpend],i)=>{
    if(!db.savedSegments.some(s=>s.name===name))db.savedSegments.push({id:id('SEG',i),name,condition,minSpend});
  });
  const subjects=['A fresh start for your desk','Tea time in the highlands','Weekend escapes','A little thank you','Last call for summer linen','Our autumn edit','Coffee club exclusives','Room for one more gift','Members first access','Made in Vietnam','The art of hosting','Your next adventure','Tet gift reservations','New arrivals preview','Home comforts','Bring a friend'];
  const campaigns=[];
  subjects.forEach((name,i)=>{
    const status=i<10?'Sent':i<13?'Scheduled':'Draft',audience=840+(i*571+offset*97)%4500;
    const sent=status==='Sent'?audience:0,opens=Math.round(sent*(.28+i*.019)),clicks=Math.round(opens*(.14+i*.011));
    campaigns.push({id:id('M',i),name,channel:i%3?'Email':'SMS',segment:pick(segments,i)[0],status,
      audience,sent,opens,clicks,revenue:0,date:date(i<10?-355+35*i:i<13?i-7:11-i),paymentAccountId:pick(enabled,i)?.id});
    if(i<12)db.emailTemplates.push({id:id('MAIL',i),name:pick(['Welcome','Collection','Cart reminder','Thank you'],i)+' · '+name,
      subject:name,type:pick(['Welcome','Campaign','Cart recovery','Post-purchase'],i),status:i<9?'Active':'Draft',
      sent:i<9?sent:0,openRate:i<9?Math.round(opens*100/sent):0,clickRate:i<9?Math.round(clicks*100/sent):0,
      body:['Welcome to our community. Explore the pieces selected for your first order.','Discover the latest collection and see how our local partners make each piece.','Your selection is waiting. Return to checkout to review delivery options.','Thank you for your purchase. We would love to hear how it arrived.'][i%4]});
  });
  db.campaigns.push(...campaigns);
  const triggers=['When a customer subscribes','Cart idle for 2 hours','Order placed','Order delivered','No order for 90 days','Customer lifetime spend reaches $196.08'];
  ['First order guide','Checkout reminder','Send an order summary','Ask for a review','Seasonal win-back','Member anniversary','Welcome voucher','Last chance reminder','Notify packing team','Care instructions'].forEach((name,i)=>{
    const enrolled=115+i*57,conversions=Math.floor(enrolled*(.06+i*.012));
    db.automations.push({id:id('AUTO',i),name,trigger:pick(triggers,i),channel:pick(['Email','SMS','Email + SMS'],i),status:i%4?'Active':'Paused',enrolled,conversions,revenue:conversions*385000});
  });
  const stories=[
    ['Finding the right linen fit','Style','Measure a favorite shirt across the shoulders and compare the width with our relaxed cut.'],
    ['Inside a Saigon tote workshop','Behind the scenes','Meet the makers who reinforce every handle with a double row of stitching.'],
    ['From clay to coffee cup','Craft','Stoneware from Bát Tràng takes its color from the minerals in each glaze.'],
    ['Cold brew in three steps','Recipes','Start with a coarse grind, filtered water and a night in the refrigerator.'],
    ['A warmer reading corner','Home','Place a shaded lamp just behind your shoulder to reduce glare.'],
    ['A gift for the tea lover','Gift guide','Pair a fragrant oolong with a small hand-thrown cup.'],
    ['Caring for acacia wood','Product care','Rinse your board by hand and stand it on edge to dry.'],
    ['A citrus scent for summer','Lifestyle','Orange peel and lemongrass bring a fresh note to a quiet room.'],
    ['Packing for a weekend in Huế','Travel','A light layer and a compact day bag leave room for the market.'],
    ['How to steep jasmine tea','Recipes','Let the water cool a little before pouring it over the delicate leaves.'],
    ['A day on the coastal trail','Travel','Refill your flask before leaving the last village on the route.'],
    ['An indigo wardrobe','Style','Build a simple capsule around one naturally dyed shirt.'],
    ['A matcha gathering','Gift guide','Whisk small batches and serve the tea as soon as the foam appears.'],
    ['Choosing a candle for your space','Home','Match the width of the vessel to the size of the room.'],
    ['Breakfast on the Perfume River','Travel','Make a pot of local breakfast tea and plan the morning ferry ride.'],
    ['Reusable bags for every market','Lifestyle','Keep a folded shopper by the door for your next grocery run.']
  ];
  stories.forEach(([title,category,excerpt],i)=>{
    add('article-categories',category);
    db.articles.push({id:id('POST',i),title,author:pick(['Mai Phuong','An Tran','Sang Nguyen'],i),category,status:i<10?'Published':i<13?'Scheduled':'Draft',
      updated:date(i<10?-i*4:i<13?i-8:12-i),excerpt,body:excerpt+'\n\n'+pick([
      'We asked the team who packs these orders every day what customers ask about most, then tested each tip ourselves before writing it down.',
      'Our partners work in small batches, so colour and texture can differ a little from one delivery to the next. That variation is part of the piece.',
      'Start with what you already own. One well made item used often is worth more than a shelf of things saved for a special day.'],i)+'\n\nQuestions about an order or a product? Reply to your confirmation email and someone from the studio will help.',imageId:images[i].id,views:i<10?325+(i*937)%4800:0});
  });
  for(const [i,code] of ['HELLO','MEMBER','WEEKEND','HOME','COFFEE','SUMMER','EARLY','TET','LOYAL','TEA','FRESH','FAMILY'].entries()){
    const value=pick([10,15,20,25,5],i);
    add('coupons',code+value,{value,expires:date(i===5?-32:30+i*16),active:i!==5});
    add('gift-cards',id('GIFT',i),{value:pick([300000,500000,1000000,150000,750000],i),expires:date(75+i*18),active:i!==7});
  }
  const members=['Tú Anh Trần','Phúc Nguyễn','Bình Lê','Thảo Vũ','Hạnh Dương','Tuấn Trần','Hà Lê','Lan Phạm','Khang Trịnh','Giang Võ'];
  const teams=[['Support agent','Support'],['Sales manager','Sales'],['Store manager','Operations'],['Marketing','Marketing']];
  members.forEach((name,i)=>{
    const [role,team]=pick(teams,i);
    db.userRoles.push({id:id('U',i),name,email:'staff.'+digits(i)+'@example.com',role,team,status:i===9?'Invited':i===8?'Suspended':'Active',lastActive:i===9?'Never':date(-i)});
  });
  db.accessAudit??=[];
  members.slice(0,6).forEach((name,i)=>db.accessAudit.push({id:id('AUD',i),date:date(-i-1),actor:'Sang Nguyen',action:'Member invited',detail:name+' · '+pick(teams,i)[0]}));
  ['Summarize the support queue','Forecast tea restocking','Compare checkout providers','Draft a member welcome','Prepare a renewal call'].forEach((title,i)=>{
    db.aiHistory.push({id:id('AI',i),title,type:pick(['Support','Inventory','Payments','Email copy','Sales'],i),time:date(-i-1),
      preview:['Prioritize duplicate charges and missing parcels.','Review available units against the reorder level.','Check open settlement differences by merchant account.','Welcome to our community. Your first order guide is ready.', 'Confirm the next delivery window with '+contacts[i].name+'.'][i]});
  });
  return campaigns.filter(c=>c.status==='Sent');
}

function seedCommerce({db,now,date,id,add,offset,contacts,goods,locations,levels,campaigns}){
  const accounts=db.integrations.paymentAccounts.filter(a=>a.enabled&&a.environment==='Sandbox'&&a.reference==='sandbox-'+a.id);
  const carriers=['GHN','Viettel Post','GHTK','J&T Express','Ninja Van','BEST Express','Viet Nam Post','Ahamove'];
  carriers.forEach((name,i)=>add('carriers',name,{service:pick(['Standard','Express','Economy'],i),days:pick([3,2,4],i),fee:pick([25000,35000,19000],i)}));
  const orders=[],payments=[],returns=[],movements=[];
  db.reconciliation??={};
  const movement=(type,productId,quantity,from,to,reference,date)=>{
    movements.push({id:id('MOV',movements.length),type,productId,quantity,from,to,reference,date});
  };
  const [year,month]=now.split('-').map(Number);
  const dates=[];
  for(let m=0;m<12;m++){
    const start=Date.UTC(year,month-1-m,1);
    const days=m===0?Number(now.slice(-2)):new Date(Date.UTC(year,month-m,0)).getUTCDate();
    const count=[20,18,16,15,14,13,13,11,11,9,9,7][m];
    for(let i=0;i<count;i++){
      const d=Math.max(0,days-1-Math.floor(i*days/count));
      dates.push(m===0&&i<7?now:new Date(start+d*dayMs).toISOString().slice(0,10));
    }
  }
  for(const [i,placed] of dates.entries()){
    const orderId=id('ORD',dates.length-i),contact=contacts[(i*7+Math.floor(i/7)+offset)%24];
    const recent=['Pending','Processing','Paid','Shipped','Delivered','Cancelled','Processing','Pending','Shipped','Delivered','Paid','Shipped','Pending','Processing','Delivered','Shipped','Pending','Paid'];
    const status=recent[i]||(i%19===0?'Cancelled':'Delivered');
    const pending=status==='Pending',cancelled=status==='Cancelled',reserved=pending||status==='Processing'||status==='Paid';
    const channel=pick(['Online store','Shopee','TikTok Shop','Online store','Website'],i+offset);
    const eligible=campaigns.filter(c=>c.date<=placed);
    const campaign=i%3===0&&eligible.length?pick(eligible,i+offset):null;
    const account=campaign?accounts.find(a=>a.id===campaign.paymentAccountId):pick(accounts,i*5+offset);
    const payment=account?.gateway||'Bank transfer';
    const lines=[goods[(i*5+offset)%23]];
    if(i%3!==1)lines.push(goods[(i*5+offset+7)%23]);
    if(i%8===0)lines.push(goods[(i*5+offset+14)%23]);
    const items=lines.map((p,j)=>[p.id,1+(i+j*2)%3]);
    const unitPrices=Object.fromEntries(lines.map(p=>[p.id,p.price]));
    const subtotal=items.reduce((n,[key,q])=>n+unitPrices[key]*q,0);
    const coupon=i%8===0?db.catalogAdmin.coupons.find(c=>c.name==='HELLO10'&&c.active&&c.expires>=placed):null;
    const discount=coupon?Math.floor(subtotal*coupon.value/100):0,total=subtotal-discount;
    const shipments=[];
    if(!cancelled){
      for(const [j,[product,n]] of items.entries()){
        const preferred=pick(locations,i+(i%2?j:0));
        const available=levels.filter(r=>r.productId===product&&r.onHand-r.reserved>=n);
        const row=available.find(r=>r.warehouseId===preferred.id)||available[0];
        const warehouse=reserved?row.warehouseId:preferred.id;
        let shipment=shipments.find(s=>s.warehouse===warehouse);
        if(!shipment){
          const carrier=pick(carriers,i+j);
          shipment={id:id('SHP',i*3+j),warehouse,items:[],state:reserved?'allocated':status.toLowerCase()};
          if(!reserved)Object.assign(shipment,{carrier,tracking:carrier.split(' ')[0].toUpperCase()+'-'+orderId.slice(4)+'-'+(j+1)});
          shipments.push(shipment);
        }
        shipment.items.push([product,n]);
        if(reserved)row.reserved+=n;
        else movement('Shipment',product,n,warehouse,'',orderId,placed);
      }
    }
    const order={id:orderId,contactId:contact.id,date:placed,status,channel,payment,items,unitPrices,subtotal,discount,total,shipments,
      address:pick(['42 Nguyễn Huệ, Quận 1, TP.HCM','18 Tràng Tiền, Hoàn Kiếm, Hà Nội','76 Bạch Đằng, Hải Châu, Đà Nẵng','25 Trần Phú, Ninh Kiều, Cần Thơ','12 Lê Lợi, Vĩnh Ninh, Huế','214 Võ Văn Tần, Quận 3, TP.HCM','9 Phan Đình Phùng, Ba Đình, Hà Nội','103 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng','58 Lạch Tray, Ngô Quyền, Hải Phòng','31 Yersin, Phường 10, Đà Lạt','147 Trần Phú, Lộc Thọ, Nha Trang'],i),
      instructions:pick(['Call before delivery','Leave at reception','Deliver during business hours'],i)};
    if(campaign)order.campaignId=campaign.id;
    if(coupon)order.coupon=coupon.name;
    if(pending)Object.assign(order,{awaitingPayment:true,amountDue:total});
    if(cancelled)Object.assign(order,{cancelledAt:placed,cancelReason:pick(['Customer requested a different delivery date','Ordered the wrong size','Duplicate checkout','Payment window expired'],i)});
    else order.dispatch={state:reserved?'allocated':status.toLowerCase()};
    orders.push(order);
    const tx={id:id('TX',i),orderId,contactId:contact.id,amount:total,method:payment,date:placed,
      paymentAccountId:account?.id,merchantReference:account?.reference,reference:id('REF',i),
      status:cancelled?'Voided':pending?pick(['Pending','Authorized','Failed'],i):'Captured'};
    payments.push(tx);
    if(tx.status!=='Captured')continue;
    if(campaign)campaign.revenue+=total;
    if(i>6&&i%7!==0)db.reconciliation[tx.id]={amount:total-(i%13===0?3500:0),reference:tx.reference,date:placed};
    if(status==='Delivered'&&(i%9===0||i===9)){
      const n=returns.length,product=items[0][0],received=n%3!==0,restocked=n%3===1?1:0;
      const requested=new Date(Math.min(Date.parse(now),Date.parse(placed)+4*dayMs)).toISOString().slice(0,10);
      const r={id:id('RET',n),orderId,product,quantity:1,reason:pick(['Wrong variant selected','Unopened item no longer needed','Damaged packaging'],n),
        status:received?(restocked?'Received · 1 restocked':'Received · no restock'):'Requested'};
      if(received){
        r.restocked=restocked;
        r.notes=restocked?'Seal intact. Returned to shelf.':'Packaging damaged. Set aside for inspection.';
        if(restocked)movement('Return receipt',product,1,'',shipments[0].warehouse,r.id,requested);
        if(n%4!==0){
          r.refundedAmount=Math.floor(unitPrices[product]*total/subtotal*(restocked?1:.5));
          payments.push({...tx,id:id('RF',n),reference:id('CREDIT',n),returnId:r.id,kind:'refund',reason:r.reason,date:requested,status:'Refunded',amount:r.refundedAmount});
        }
      }
      returns.push(r);
    }
  }
  // Seed purchase receipts against the historical sales. Do not replay historical
  // documents into the balances of existing products or warehouses.
  for(const [i,row] of levels.entries()){
    const reference=id('PO',i);
    const sold=movements.filter(m=>m.productId===row.productId&&m.from===row.warehouseId).reduce((n,m)=>n+m.quantity,0);
    const returned=movements.filter(m=>m.productId===row.productId&&m.to===row.warehouseId).reduce((n,m)=>n+m.quantity,0);
    const issue=i%3===0?1+i%4:0;
    const qty=row.onHand+sold+issue-returned;
    if(!qty)continue;
    const recent=Math.min(row.onHand-row.reserved,10+i%17);
    if(qty>recent)movement('Receipt',row.productId,qty-recent,'',row.warehouseId,reference,date(-380));
    if(recent)movement('Receipt',row.productId,recent,'',row.warehouseId,id('RESTOCK',i),date(-(i%43)));
    if(issue)movement('Issue',row.productId,issue,row.warehouseId,'',id('DISPLAY',i),date(-(i%21)));
  }
  const newest=(a,b)=>b.date.localeCompare(a.date);
  db.orders.push(...orders);db.orders.sort(newest);
  db.transactions.push(...payments);db.transactions.sort(newest);
  db.stockMovements.push(...movements);db.stockMovements.sort(newest);
  db.returns.push(...returns);
  for(let i=0;i<21;i++){
    const p=goods[i],other=goods[(i+4)%23];
    db.carts.push({id:id('CART',i),contactId:contacts[i].id,items:[[p.id,1],[other.id,2]],total:p.price+2*other.price,
      updated:date(-(i%12)),recovery:pick(['Not sent','Email sent','Recovered','Not sent'],i)});
  }
}
