import {applyPhotos} from './photos.js';
import {seedGallery} from './sampleArt.js';
import {prepareAudit} from './audit.js';
import {expandWorkspace} from './sampleWorkspace.js';
import {addDemoScenarios} from './demoData.js';
const seed={
 contacts:[
  {id:'c1',name:'Minh Anh Tran',email:'minhanh@bright.vn',phone:'+84 908 221 440',companyId:'co1',role:'Marketing Director',status:'Hot Lead',source:'Referral',owner:'Sang Nguyen',created:'2026-11-28',notes:['Interested in Q1 campaign package.','Prefers email in the afternoon.']},
  {id:'c2',name:'Quang Huy Pham',email:'huy@vinasoy.com.vn',phone:'+84 903 445 188',companyId:'co2',role:'Head of Growth',status:'Customer',source:'Website',owner:'Bao Tran',created:'2026-10-12',notes:['Renewal conversation in January.']},
  {id:'c3',name:'Thao Nguyen',email:'thao@anphat.com.vn',phone:'+84 917 032 610',companyId:'co3',role:'Procurement Lead',status:'Warm',source:'LinkedIn',owner:'Sang Nguyen',created:'2026-11-21',notes:[]},
  {id:'c4',name:'Duc Minh Le',email:'minh.le@fpt.com',phone:'+84 909 481 327',companyId:'co4',role:'Digital Strategy',status:'Hot Lead',source:'Event',owner:'Khoa Le',created:'2026-12-02',notes:['Met at Vietnam Martech Summit.']},
  {id:'c5',name:'Bao Chau Vo',email:'chau@coolmate.me',phone:'+84 936 700 220',companyId:'co5',role:'E-commerce Manager',status:'Warm',source:'Social',owner:'Bao Tran',created:'2026-11-11',notes:[]},
  {id:'c6',name:'Hoang Nam Bui',email:'nam@techcombank.com.vn',phone:'+84 988 556 091',companyId:'co6',role:'Product Owner',status:'Cold',source:'Ads',owner:'Sang Nguyen',created:'2026-09-06',notes:[]},
  {id:'c7',name:'My Linh Dang',email:'linh@shopee.vn',phone:'+84 905 610 887',companyId:'co7',role:'Partnership Manager',status:'Customer',source:'Referral',owner:'Khoa Le',created:'2026-08-16',notes:['Happy with current service.']},
  {id:'c8',name:'Tien Dat Nguyen',email:'dat@vinamilk.com.vn',phone:'+84 916 244 007',companyId:'co8',role:'Brand Manager',status:'Hot Lead',source:'Website',owner:'Bao Tran',created:'2026-12-01',notes:[]},
  {id:'c9',name:'Khanh Vy Phan',email:'vy@thecoffeehouse.vn',phone:'+84 933 421 750',companyId:'co9',role:'Customer Experience',status:'Warm',source:'Event',owner:'Sang Nguyen',created:'2026-11-02',notes:[]},
  {id:'c10',name:'Thanh Tung Do',email:'tung@viettel.com.vn',phone:'+84 982 315 492',companyId:'co10',role:'Solutions Architect',status:'Cold',source:'LinkedIn',owner:'Khoa Le',created:'2026-10-24',notes:[]},
  {id:'c11',name:'Ngoc Ha Ho',email:'ha@vnexpress.net',phone:'+84 904 775 221',companyId:'co11',role:'Commercial Lead',status:'Warm',source:'Referral',owner:'Bao Tran',created:'2026-11-08',notes:[]},
  {id:'c12',name:'Gia Bao Truong',email:'bao@tiki.vn',phone:'+84 939 166 943',companyId:'co12',role:'Seller Experience',status:'Hot Lead',source:'Ads',owner:'Sang Nguyen',created:'2026-12-03',notes:[]},
  {id:'c13',name:'Kim Ngan Pham',email:'ngan@masan.com',phone:'+84 913 885 106',companyId:'co13',role:'Commercial Director',status:'Customer',source:'Website',owner:'Khoa Le',created:'2026-07-29',notes:[]},
  {id:'c14',name:'Trung Kien Vu',email:'kien@vnpt.vn',phone:'+84 978 552 612',companyId:'co14',role:'IT Manager',status:'Cold',source:'Social',owner:'Bao Tran',created:'2026-10-04',notes:[]},
  {id:'c15',name:'Phuong Thao Ly',email:'thao.ly@grab.com',phone:'+84 912 403 288',companyId:'co15',role:'Regional Marketing',status:'Warm',source:'Referral',owner:'Sang Nguyen',created:'2026-11-18',notes:[]},
  {id:'c16',name:'Hoai Thu Le',email:'thu@baemin.vn',phone:'+84 938 521 008',companyId:'co16',role:'Partnerships',status:'Hot Lead',source:'Event',owner:'Bao Tran',created:'2026-12-06',notes:[]},
  {id:'c17',name:'Anh Khoa Nguyen',email:'khoa@vng.com.vn',phone:'+84 903 184 501',companyId:'co17',role:'Business Development',status:'Warm',source:'LinkedIn',owner:'Khoa Le',created:'2026-11-29',notes:[]},
  {id:'c18',name:'Nhu Quynh Mai',email:'quynh@lotte.vn',phone:'+84 918 221 795',companyId:'co18',role:'Loyalty Manager',status:'Cold',source:'Ads',owner:'Sang Nguyen',created:'2026-10-15',notes:[]}
 ],
 companies:[
  ['co1','Bright Media','Digital marketing',86,'#f3b69f','#80422b'],['co2','Vinasoy','Food & beverage',1250,'#bad7a7','#31593c'],['co3','An Phat Holdings','Manufacturing',4300,'#c6c4f4','#4f4a8b'],['co4','FPT Corporation','Technology',42000,'#f5d887','#715821'],['co5','Coolmate','E-commerce',210,'#a9dbd5','#28635d'],['co6','Techcombank','Banking',11000,'#f0b2bc','#873a4a'],['co7','Shopee Vietnam','E-commerce',3500,'#f7bf9d','#8b4a27'],['co8','Vinamilk','Food & beverage',10500,'#b5cfef','#315984'],['co9','The Coffee House','Hospitality',1200,'#e8c3a1','#714b2e'],['co10','Viettel Group','Telecom',50000,'#e8a3a3','#823839'],['co11','VnExpress','Media',850,'#c5d9f3','#3b5b86'],['co12','Tiki','E-commerce',1700,'#b8dba5','#416037'],['co13','Masan Group','Retail',32000,'#ead2a3','#70562b'],['co14','VNPT','Telecom',24000,'#b6d4e7','#345b76'],['co15','Grab Vietnam','Technology',1400,'#b6dfa9','#3d7137'],['co16','BAEMIN Vietnam','Food delivery',620,'#f1b3c1','#854158'],['co17','VNG Corporation','Technology',3200,'#a8cedc','#3b6575'],['co18','Lotte Vietnam','Retail',7400,'#e3c3d7','#724c68']
 ].map(([id,name,industry,employees,color,text])=>({id,name,industry,employees,color,text})),
 deals:[
  {id:'d1',name:'Q1 Brand Refresh',companyId:'co1',contactId:'c1',value:42000,stage:'Lead In',probability:15,owner:'Sang Nguyen',closeDate:'2027-01-25'},
  {id:'d2',name:'Growth Analytics Suite',companyId:'co2',contactId:'c2',value:68000,stage:'Contact Made',probability:30,owner:'Bao Tran',closeDate:'2027-02-08'},
  {id:'d3',name:'Supply Chain Portal',companyId:'co3',contactId:'c3',value:95000,stage:'Proposal Sent',probability:55,owner:'Sang Nguyen',closeDate:'2027-02-14'},
  {id:'d4',name:'Customer Data Platform',companyId:'co4',contactId:'c4',value:125000,stage:'Negotiation',probability:78,owner:'Khoa Le',closeDate:'2027-01-30'},
  {id:'d5',name:'Commerce Experience',companyId:'co5',contactId:'c5',value:38500,stage:'Lead In',probability:20,owner:'Bao Tran',closeDate:'2027-03-02'},
  {id:'d6',name:'Digital Banking CRM',companyId:'co6',contactId:'c6',value:112000,stage:'Contact Made',probability:32,owner:'Sang Nguyen',closeDate:'2027-03-12'},
  {id:'d7',name:'Partner Rewards Hub',companyId:'co7',contactId:'c7',value:74000,stage:'Closed Won',probability:100,owner:'Khoa Le',closeDate:'2026-12-04'},
  {id:'d8',name:'Retail Loyalty Pilot',companyId:'co8',contactId:'c8',value:51000,stage:'Proposal Sent',probability:60,owner:'Bao Tran',closeDate:'2027-02-18'},
  {id:'d9',name:'Guest Feedback Program',companyId:'co9',contactId:'c9',value:28500,stage:'Lead In',probability:18,owner:'Sang Nguyen',closeDate:'2027-02-28'},
  {id:'d10',name:'5G Customer Insights',companyId:'co10',contactId:'c10',value:178000,stage:'Negotiation',probability:82,owner:'Khoa Le',closeDate:'2027-01-19'},
  {id:'d11',name:'Publisher Revenue Suite',companyId:'co11',contactId:'c11',value:46000,stage:'Contact Made',probability:35,owner:'Bao Tran',closeDate:'2027-02-11'},
  {id:'d12',name:'Seller Success Platform',companyId:'co12',contactId:'c12',value:83000,stage:'Proposal Sent',probability:57,owner:'Sang Nguyen',closeDate:'2027-02-21'},
  {id:'d13',name:'Consumer Insight Cloud',companyId:'co13',contactId:'c13',value:134000,stage:'Closed Won',probability:100,owner:'Khoa Le',closeDate:'2026-11-26'},
  {id:'d14',name:'Network Service Desk',companyId:'co14',contactId:'c14',value:59000,stage:'Lead In',probability:12,owner:'Bao Tran',closeDate:'2027-03-22'},
  {id:'d15',name:'Regional Brand Studio',companyId:'co15',contactId:'c15',value:72000,stage:'Negotiation',probability:76,owner:'Sang Nguyen',closeDate:'2027-01-22'},
  {id:'d16',name:'Merchant Partner Portal',companyId:'co16',contactId:'c16',value:44500,stage:'Contact Made',probability:30,owner:'Bao Tran',closeDate:'2027-02-26'},
  {id:'d17',name:'Digital Product Launch',companyId:'co17',contactId:'c17',value:96000,stage:'Proposal Sent',probability:53,owner:'Khoa Le',closeDate:'2027-02-05'},
  {id:'d18',name:'Customer Club Refresh',companyId:'co18',contactId:'c18',value:61000,stage:'Lead In',probability:17,owner:'Sang Nguyen',closeDate:'2027-03-14'}
 ],
 tasks:[
  {id:'t1',title:'Send revised proposal to FPT',type:'Email',contactId:'c4',due:today(),time:'09:30',done:false,owner:'Sang Nguyen'},
  {id:'t2',title:'Discovery call with Bright Media',type:'Call',contactId:'c1',due:today(),time:'11:00',done:false,owner:'Sang Nguyen'},
  {id:'t3',title:'Review Vinasoy renewal scope',type:'Meeting',contactId:'c2',due:today(),time:'14:00',done:false,owner:'Bao Tran'},
  {id:'t4',title:'Share onboarding checklist',type:'Email',contactId:'c5',due:today(),time:'16:30',done:true,owner:'Bao Tran'},
  {id:'t5',title:'Follow up Techcombank proposal',type:'Call',contactId:'c6',due:'2026-12-14',time:'15:00',done:false,owner:'Khoa Le'},
  {id:'t6',title:'Prepare Vinamilk loyalty demo',type:'Meeting',contactId:'c8',due:'2026-12-17',time:'10:30',done:false,owner:'Bao Tran'},
  {id:'t7',title:'Send Coffee House case study',type:'Email',contactId:'c9',due:'2026-12-17',time:'13:00',done:false,owner:'Sang Nguyen'},
  {id:'t8',title:'Update Viettel opportunity notes',type:'Call',contactId:'c10',due:'2026-12-18',time:'09:00',done:false,owner:'Khoa Le'},
  {id:'t9',title:'Confirm Masan workshop agenda',type:'Meeting',contactId:'c13',due:'2026-12-11',time:'10:00',done:true,owner:'Khoa Le'},
  {id:'t10',title:'Share Tiki pricing options',type:'Email',contactId:'c12',due:'2026-12-15',time:'16:00',done:false,owner:'Sang Nguyen'},
  {id:'t11',title:'Call Grab regional marketing',type:'Call',contactId:'c15',due:'2026-12-19',time:'11:30',done:false,owner:'Sang Nguyen'},
  {id:'t12',title:'Send BAEMIN partnership deck',type:'Email',contactId:'c16',due:'2026-12-16',time:'15:30',done:false,owner:'Bao Tran'}
 ],
 tickets:[
  {id:'s1',subject:'Unable to export monthly report',contactId:'c2',priority:'High',status:'Open',created:'2026-12-15',assignee:'Bao Tran'},
  {id:'s2',subject:'Invite link expired for new teammate',contactId:'c5',priority:'Medium',status:'In Progress',created:'2026-12-14',assignee:'Sang Nguyen'},
  {id:'s3',subject:'Dashboard takes a long time to load',contactId:'c7',priority:'Urgent',status:'Open',created:'2026-12-15',assignee:'Khoa Le'},
  {id:'s4',subject:'Need help updating billing details',contactId:'c13',priority:'Low',status:'Resolved',created:'2026-12-12',assignee:'Bao Tran'},
  {id:'s5',subject:'Contact import shows duplicate rows',contactId:'c8',priority:'High',status:'In Progress',created:'2026-12-13',assignee:'Khoa Le'},
  {id:'s6',subject:'Request for custom pipeline field',contactId:'c11',priority:'Medium',status:'Open',created:'2026-12-11',assignee:'Sang Nguyen'}
 ],
 products:[
  {id:'p1',name:'Everyday Tee',sku:'CM-TEE-001',category:'Apparel',price:329000,stock:248,status:'Active',color:'#e9c9b5'},
  {id:'p2',name:'Everyday Polo',sku:'CM-POL-014',category:'Apparel',price:459000,stock:86,status:'Active',color:'#d2e0cf'},
  {id:'p3',name:'Travel Backpack',sku:'NV-BAG-203',category:'Accessories',price:890000,stock:42,status:'Active',color:'#c8d5e5'},
  {id:'p4',name:'Ceramic Pour-over Set',sku:'TCH-HOME-081',category:'Home & Living',price:650000,stock:19,status:'Low stock',color:'#e8d5aa'},
  {id:'p5',name:'Organic Coffee Beans 500g',sku:'TCH-COF-050',category:'Food & Beverage',price:285000,stock:164,status:'Active',color:'#d8c2a5'},
  {id:'p6',name:'Wireless Earbuds Pro',sku:'TG-ELEC-117',category:'Electronics',price:1490000,stock:7,status:'Low stock',color:'#d7d3e8'},
  {id:'p7',name:'Reusable Water Bottle',sku:'NV-ACC-033',category:'Accessories',price:390000,stock:0,status:'Out of stock',color:'#bedbd7'},
  {id:'p8',name:'Gift Box · Vietnamese Harvest',sku:'VM-GIFT-022',category:'Gift sets',price:780000,stock:58,status:'Active',color:'#e8c2c1'}
 ],
 orders:[
  {id:'ORD-2418',contactId:'c5',items:[['p1',2],['p3',1]],total:1548000,status:'Paid',payment:'MoMo',date:'2026-12-16',channel:'Online store'},
  {id:'ORD-2417',contactId:'c8',items:[['p5',3]],total:855000,status:'Processing',payment:'Bank transfer',date:'2026-12-16',channel:'Online store'},
  {id:'ORD-2416',contactId:'c12',items:[['p6',1],['p7',1]],total:1880000,status:'Paid',payment:'COD',date:'2026-12-15',channel:'Shopee'},
  {id:'ORD-2415',contactId:'c7',items:[['p8',2]],total:1560000,status:'Shipped',payment:'Visa',date:'2026-12-15',channel:'Online store'},
  {id:'ORD-2414',contactId:'c9',items:[['p4',1],['p5',2]],total:1220000,status:'Delivered',payment:'MoMo',date:'2026-12-14',channel:'Website'},
  {id:'ORD-2413',contactId:'c15',items:[['p2',2],['p1',1]],total:1247000,status:'Delivered',payment:'COD',date:'2026-12-14',channel:'TikTok Shop'},
  {id:'ORD-2412',contactId:'c2',items:[['p3',1],['p8',1]],total:1670000,status:'Cancelled',payment:'Visa',date:'2026-12-13',channel:'Online store'},
  {id:'ORD-2411',contactId:'c16',items:[['p1',3]],total:987000,status:'Processing',payment:'MoMo',date:'2026-12-13',channel:'Shopee'},
  {id:'ORD-2410',contactId:'c3',items:[['p5',2],['p4',1]],total:1220000,status:'Shipped',payment:'Bank transfer',date:'2026-12-12',channel:'Website'},
  {id:'ORD-2409',contactId:'c1',items:[['p8',1]],total:780000,status:'Delivered',payment:'Visa',date:'2026-12-12',channel:'Online store'},
  {id:'ORD-2408',contactId:'c13',items:[['p2',1],['p3',1]],total:1349000,status:'Paid',payment:'COD',date:'2026-12-11',channel:'TikTok Shop'},
  {id:'ORD-2407',contactId:'c11',items:[['p6',1]],total:1490000,status:'Processing',payment:'MoMo',date:'2026-12-10',channel:'Online store'}
 ],
 carts:[
  {id:'CART-901',contactId:'c1',items:[['p3',1],['p8',1]],total:1670000,updated:'2026-12-16',recovery:'Not sent'},
  {id:'CART-900',contactId:'c12',items:[['p6',1]],total:1490000,updated:'2026-12-16',recovery:'Email sent'},
  {id:'CART-899',contactId:'c9',items:[['p4',1],['p5',1]],total:935000,updated:'2026-12-15',recovery:'Not sent'},
  {id:'CART-898',contactId:'c15',items:[['p1',2],['p2',1]],total:1117000,updated:'2026-12-15',recovery:'Email sent'},
  {id:'CART-897',contactId:'c8',items:[['p8',2]],total:1560000,updated:'2026-12-14',recovery:'Recovered'},
  {id:'CART-896',contactId:'c5',items:[['p3',1]],total:890000,updated:'2026-12-14',recovery:'Not sent'}
 ],
 campaigns:[
  {id:'m1',name:'December · Gifting made easy',channel:'Email',status:'Sent',audience:2840,sent:2840,opens:1148,clicks:316,revenue:18640000,date:'2026-12-10'},
  {id:'m2',name:'Weekend drop: Everyday essentials',channel:'SMS',status:'Sent',audience:1260,sent:1260,opens:842,clicks:178,revenue:9320000,date:'2026-12-07'},
  {id:'m3',name:'Welcome to Nova Store',channel:'Email',status:'Active',audience:0,sent:984,opens:502,clicks:147,revenue:12480000,date:'2026-11-28'},
  {id:'m4',name:'Early access · Holiday edit',channel:'Email',status:'Scheduled',audience:3120,sent:0,opens:0,clicks:0,revenue:0,date:'2026-12-20'},
  {id:'m5',name:'Back in stock · Coffee set',channel:'SMS',status:'Draft',audience:0,sent:0,opens:0,clicks:0,revenue:0,date:'2026-12-22'}
 ],
 automations:[
  {id:'a101',name:'Welcome series',trigger:'When a customer subscribes',channel:'Email',status:'Active',enrolled:984,conversions:126,revenue:12480000},
  {id:'a102',name:'Abandoned cart recovery',trigger:'Cart idle for 2 hours',channel:'Email + SMS',status:'Active',enrolled:342,conversions:58,revenue:26840000},
  {id:'a103',name:'Post-purchase thank you',trigger:'Order delivered',channel:'Email',status:'Active',enrolled:1250,conversions:214,revenue:18200000},
  {id:'a104',name:'Win back lapsed customers',trigger:'No order for 90 days',channel:'Email',status:'Paused',enrolled:418,conversions:31,revenue:7460000},
  {id:'a105',name:'VIP milestone reward',trigger:'Lifetime spend reaches ₫5M',channel:'Email + SMS',status:'Active',enrolled:76,conversions:42,revenue:9100000}
 ],
 articles:[
  {id:'bl1',title:'A little ritual for better mornings',author:'Mai Phuong',category:'Lifestyle',status:'Published',views:2840,updated:'2026-12-14',excerpt:'Small rituals, thoughtfully made. A softer start to the day begins here.'},
  {id:'bl2',title:'Meet the makers: Saigon ceramic studio',author:'Sang Nguyen',category:'Behind the brand',status:'Published',views:1964,updated:'2026-12-11',excerpt:'The hands, stories and small details behind our favorite handmade collection.'},
  {id:'bl3',title:'The thoughtful gift guide',author:'Mai Phuong',category:'Gift guides',status:'Scheduled',views:0,updated:'2026-12-20',excerpt:'A guide to choosing gifts that feel personal, useful and made to last.'},
  {id:'bl4',title:'How to care for your linen essentials',author:'An Tran',category:'Care guide',status:'Draft',views:0,updated:'2026-12-09',excerpt:'Simple care notes to help your favorite pieces stay with you longer.'},
  {id:'bl5',title:'New season, familiar comforts',author:'Sang Nguyen',category:'Product stories',status:'Published',views:1230,updated:'2026-12-04',excerpt:'Meet the textures and small-batch makers in the latest seasonal edit.'}
 ],
 transactions:[
  {id:'TXN-7815',orderId:'ORD-2418',contactId:'c5',amount:1548000,method:'MoMo',status:'Captured',date:'2026-12-16',reference:'MOMO-8B43D2'},
  {id:'TXN-7814',orderId:'ORD-2417',contactId:'c8',amount:855000,method:'Bank transfer',status:'Pending',date:'2026-12-16',reference:'VCB-204811'},
  {id:'TXN-7813',orderId:'ORD-2416',contactId:'c12',amount:1880000,method:'Cash on delivery',status:'Authorized',date:'2026-12-15',reference:'COD-2416'},
  {id:'TXN-7812',orderId:'ORD-2415',contactId:'c7',amount:1560000,method:'Visa',status:'Captured',date:'2026-12-15',reference:'VISA-48AA29'},
  {id:'TXN-7811',orderId:'ORD-2412',contactId:'c2',amount:1670000,method:'Visa',status:'Refunded',date:'2026-12-13',reference:'VISA-1C2D09'},
  {id:'TXN-7810',orderId:'ORD-2411',contactId:'c16',amount:987000,method:'MoMo',status:'Failed',date:'2026-12-13',reference:'MOMO-1A5E91'},
  {id:'TXN-7809',orderId:'ORD-2410',contactId:'c3',amount:1220000,method:'Bank transfer',status:'Captured',date:'2026-12-12',reference:'VCB-204778'},
  {id:'TXN-7808',orderId:'ORD-2409',contactId:'c1',amount:780000,method:'Visa',status:'Captured',date:'2026-12-12',reference:'VISA-8EEA22'}
 ],
 warehouses:[
  {id:'wh1',name:'Nova Fulfillment · HCMC',code:'HCM-01',city:'Ho Chi Minh City',manager:'Bao Tran',capacity:5000},
  {id:'wh2',name:'Nova North Hub · Hanoi',code:'HAN-01',city:'Hanoi',manager:'Sang Nguyen',capacity:3200},
  {id:'wh3',name:'Central Dispatch · Da Nang',code:'DAD-01',city:'Da Nang',manager:'Khoa Le',capacity:1800}
 ],
 inventory:[
  {id:'iv1',productId:'p1',warehouseId:'wh1',onHand:142,reserved:12,reorder:40},
  {id:'iv2',productId:'p1',warehouseId:'wh2',onHand:74,reserved:8,reorder:25},
  {id:'iv3',productId:'p2',warehouseId:'wh1',onHand:48,reserved:6,reorder:20},
  {id:'iv4',productId:'p3',warehouseId:'wh1',onHand:22,reserved:3,reorder:12},
  {id:'iv5',productId:'p4',warehouseId:'wh2',onHand:9,reserved:2,reorder:15},
  {id:'iv6',productId:'p5',warehouseId:'wh1',onHand:96,reserved:11,reorder:30},
  {id:'iv7',productId:'p6',warehouseId:'wh2',onHand:4,reserved:1,reorder:10},
  {id:'iv8',productId:'p7',warehouseId:'wh1',onHand:0,reserved:0,reorder:20},
  {id:'iv9',productId:'p8',warehouseId:'wh3',onHand:31,reserved:4,reorder:12},
  {id:'iv10',productId:'p2',warehouseId:'wh3',onHand:28,reserved:2,reorder:15}
 ],
 emailTemplates:[
  {id:'em1',name:'Welcome to Nova Store',subject:'A little welcome gift for you',type:'Welcome',status:'Active',sent:984,openRate:51,clickRate:15},
  {id:'em2',name:'Your cart is waiting',subject:'Still thinking it over?',type:'Cart recovery',status:'Active',sent:342,openRate:44,clickRate:17},
  {id:'em3',name:'Order on its way',subject:'Good things are on their way',type:'Transactional',status:'Active',sent:1250,openRate:72,clickRate:9},
  {id:'em4',name:'December gifting guide',subject:'Find something they will love',type:'Campaign',status:'Draft',sent:0,openRate:0,clickRate:0}
 ],
 userRoles:[
  {id:'u1',name:'Sang Nguyen',email:'sangnht3005@yahoo.com',role:'Admin',team:'Leadership',status:'Active',lastActive:'Now'},
  {id:'u2',name:'Bao Tran',email:'bao@novastudio.vn',role:'Store manager',team:'Operations',status:'Active',lastActive:'12 min ago'},
  {id:'u3',name:'Khoa Le',email:'khoa@novastudio.vn',role:'Sales manager',team:'Sales',status:'Active',lastActive:'1 hour ago'},
  {id:'u4',name:'Mai Phuong',email:'phuong@novastudio.vn',role:'Marketing',team:'Marketing',status:'Active',lastActive:'Yesterday'},
  {id:'u5',name:'An Tran',email:'an@novastudio.vn',role:'Support agent',team:'Support',status:'Invited',lastActive:'Never'}
 ],
 aiHistory:[
  {id:'ai1',title:'December campaign subject lines',type:'Email copy',time:'Today, 10:42 AM',preview:'A little something for the ones you love…'},
  {id:'ai2',title:'Q1 returning customer summary',type:'Customer insights',time:'Yesterday',preview:'Repeat purchasers are most active on weekends.'},
  {id:'ai3',title:'Product description · Everyday Polo',type:'Product content',time:'Dec 13',preview:'Meet the easy layer you will reach for on repeat.'}
 ],
 activities:[
  {id:'a1',type:'call',contactId:'c4',text:'asked about wholesale pricing for the autumn tea sets',time:'18 min ago',color:'#e8f5e9'},
  {id:'a2',type:'deal',contactId:'c13',text:'paid for 120 corporate gift boxes',time:'1 hour ago',color:'#fff4dd'},
  {id:'a3',type:'email',contactId:'c1',text:'approved the packaging sample for Tết hampers',time:'2 hours ago',color:'#f1edff'},
  {id:'a4',type:'meeting',contactId:'c2',text:'scheduled a restock visit to the HCMC warehouse',time:'4 hours ago',color:'#eaf3fc'},
  {id:'a5',type:'note',contactId:'c8',text:'requested recyclable wrapping for store orders',time:'Yesterday',color:'#fff0e8'}
 ],
 revenue:[24,31,28,43,39,52,48,63,57,75,69,88],
 settings:{dark:false,stages:['Lead In','Contact Made','Proposal Sent','Negotiation','Closed Won']}
};
function today(){return new Date().toISOString().slice(0,10)}
const legacyKey = 'sprout-crm-v1';
const primaryWorkspace = {id:'nova',name:'Nova Studio',slug:'nova-studio',active:true};
function readStorage(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
const legacyData = readStorage(legacyKey);
const legacyWorkspaces = legacyData?.catalogAdmin?.workspaces;
const savedDirectory = readStorage('sprout-workspace-directory');
const workspaces = savedDirectory?.length ? savedDirectory : legacyWorkspaces?.length ? legacyWorkspaces : [primaryWorkspace];
if (!savedDirectory && workspaces.length === 1) {
  workspaces.push({id:'lotus',name:'Lotus Retail',slug:'lotus-retail',active:true});
}
// The first workspace owns the original data. Other workspaces use independent snapshots.
const originalId = readStorage('sprout-original-workspace') ?? workspaces[0].id;
const preferredId = readStorage('sprout-active-workspace');
const activeWorkspace = workspaces.find(item => item.id === preferredId && item.active) ??
  workspaces.find(item => item.active) ?? workspaces[0];
const storeKey = activeWorkspace.id === originalId ? legacyKey : `sprout-crm-workspace:${activeWorkspace.id}`;
const saved = readStorage(storeKey);
const db = {...structuredClone(seed), ...(saved?.contacts ? saved : {})};
addDemoScenarios(db,today,activeWorkspace.id);
expandWorkspace(db,today,activeWorkspace.id);
if(!db.visualSamples){
  const kinds=['shirt','shirt','bag','cup','tea','audio','bottle','gift'];
  const specs={shirt:['Cotton knit',230],bag:['Canvas',550],cup:['Glazed ceramic',380],tea:['Sealed pouch',250],audio:['Polymer',62],bottle:['Stainless steel',310],gift:['Paperboard box',1100],lamp:['Powder-coated steel',960],board:['Solid wood',780],candle:['Glass and wax',350]};
  const colors=['#427d9a','#dc7857','#378574','#ad7444','#6652ac','#d35970','#bd814d','#6382c6'];
  for(const [i,p] of db.products.filter(p=>!p.variantOf).entries()){
    if(!db.media.some(m=>m.sample&&m.id==='catalog-art-'+p.id))continue;
    const n=Number(p.id.slice(1))-1;
    const shape=p.modelType||kinds[n]||Object.keys(specs).find(k=>p.sku.toLowerCase().includes(k));
    if(!shape)continue;
    p.modelType=shape;
    p.previewColor=colors[(kinds[n]?n:i-6+80)%8];
    p.material??=specs[shape][0];p.weight??=specs[shape][1];
  }
  db.visualSamples=true;
}
seedGallery(db);
applyPhotos(db);
// Seed the rewards collection only once so edits, redemptions and removals survive reloads.
if(!db.rewardSamples){
  const packs={
    coupons:[['BLOOM15',15],['OCEAN25',25],['SUNRISE30',30]],
    'gift-cards':[['ORCHID-250',250000],['LAGOON-500',500000],['SOLAR-1000',1000000]]
  };
  for(const [key,items] of Object.entries(packs)){
    const list=db.catalogAdmin[key];
    const fresh=items.map(([name,value],styleIndex)=>({
      id:uid(key),name,value,styleIndex,active:true,
      expires:new Date(Date.now()+(120+styleIndex*45)*86400000).toISOString().slice(0,10)
    })).filter(r=>!list.some(v=>v.name.toUpperCase()===r.name));
    list.unshift(...fresh);
  }
  db.rewardSamples=true;
}
// Move the owner's demo address in data saved before it changed.
for(const entry of [db.profile,db.brand,db.settings,...db.userRoles,...db.contacts]){
  if(entry?.email?.toLowerCase()==='sang@novastudio.vn')entry.email='sangnht3005@yahoo.com';
}
// Repair older workspace snapshots even if they already ran the original rename.
if(db.identityVersion!==2){
  const legacyName=value=>typeof value==='string'&&/^linh\s+nguy[eễ]n$/i.test(value.trim());
  for(const entry of [db.profile,...db.userRoles,...db.contacts]){
    if(!entry)continue;
    if(legacyName(entry.name))entry.name='Sang Nguyen';
    if(entry.email?.toLowerCase()==='linh@novastudio.vn')entry.email='sangnht3005@yahoo.com';
  }
  for(const rows of [db.contacts,db.deals,db.tasks,db.tickets,db.articles,db.warehouses,db.activities,db.accessAudit]){
    for(const row of rows||[])for(const key of ['owner','author','assignee','manager','actor']){
      if(legacyName(row[key]))row[key]='Sang Nguyen';
    }
  }
  db.identityVersion=2;
}
function saveData(event) {
  const audit=prepareAudit(db,event);
  try {
    localStorage.setItem('sprout-workspace-directory',JSON.stringify(workspaces));
    localStorage.setItem('sprout-original-workspace',JSON.stringify(originalId));
    localStorage.setItem(storeKey,JSON.stringify(db));
    audit?.commit();
    return true;
  } catch {audit?.rollback();return false}
}
function selectWorkspace(id) {
  const target = workspaces.find(item => item.id === id && item.active);
  if (!target || target.id === activeWorkspace.id) return;
  saveData({action:'Switched',area:'Workspaces',target:target.name});
  localStorage.setItem('sprout-active-workspace',JSON.stringify(target.id));
  location.reload();
}
function uid(prefix='id'){return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`}
function companyFor(contact){return db.companies.find(c=>c.id===contact?.companyId)}
function contactFor(id){return db.contacts.find(c=>c.id===id)}
function dealCompany(deal){return companyFor(contactFor(deal.contactId))||db.companies.find(c=>c.id===deal.companyId)}
// Records are stored in VND (the ledger); everything on screen and in forms is USD.
const VND_PER_USD=25500;
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
export const toUsd=value=>Math.round(value/VND_PER_USD*100)/100;
// Keep the stored amount when the field still shows it, so editing never drifts by rounding.
export const fromUsd=(input,previous)=>previous!=null&&Number(input)===toUsd(previous)?previous:Math.round(Number(input)*VND_PER_USD);
export function formatUsd(value,compact=false){if(compact&&value>=1e9)return `$${(value/1e9).toFixed(1)}B`;if(compact&&value>=1e6)return `$${(value/1e6).toFixed(1)}M`;if(compact&&value>=1e3)return `$${(value/1e3).toFixed(1)}K`;return usd.format(value)}
export const money=value=>usd.format(value/VND_PER_USD);
function formatMoney(value,compact=false){return formatUsd(value/VND_PER_USD,compact)}
function initials(name='?'){return name.split(/\s+/).slice(-2).map(part=>part[0]).join('').toUpperCase()}
// Seeded and previously saved copy may still quote amounts such as "₫5M".
(function relabel(node){
  if(!node||typeof node!=='object')return;
  for(const [key,value] of Object.entries(node)){
    if(typeof value==='string')node[key]=value.replace(/₫(\d+(?:\.\d+)?)M\b/g,(_,n)=>money(n*1e6));
    else relabel(value);
  }
})(db);
saveData();
export {workspaces,activeWorkspace,selectWorkspace,db,saveData,uid,companyFor,contactFor,dealCompany,formatMoney,initials,today};
