// Apply the scenario pack once per workspace. Existing records are left as entered.
export function addDemoScenarios(db, today, workspaceId) {
  if (db.demoScenarioVersion >= 1) return;
  const date = today();
  const expiry = new Date(`${date}T12:00:00Z`);
  expiry.setUTCFullYear(expiry.getUTCFullYear() + 1);
  const expires = expiry.toISOString().slice(0,10);
  const prefix = workspaceId === 'lotus' ? 'LOT' : 'DEMO';
  db.catalogAdmin ??= {};
  const collections = {
    suppliers: [
      {id:'demo-supplier-1',name:'Xưởng Gốm An Nhiên',email:'gom@example.com',phone:'0900000201',leadTime:7},
      {id:'demo-supplier-2',name:'Dệt May Bình Minh',email:'detmay@example.com',phone:'0900000202',leadTime:5},
      {id:'demo-supplier-3',name:'Bao Bì Mekong',email:'baobi@example.com',phone:'0900000203',leadTime:3}
    ],
    coupons:[{id:'demo-coupon-1',name:`${prefix}-WELCOME15`,value:15,expires},{id:'demo-coupon-2',name:`${prefix}-ARCHIVE`,value:20,expires,active:false}],
    'gift-cards':[
      {id:'demo-card-fresh',name:`${prefix}-GIFT-300`,value:300000,expires},
      {id:'demo-card-used',name:`${prefix}-GIFT-USED`,value:150000,expires},
      {id:'demo-card-empty',name:`${prefix}-GIFT-EMPTY`,value:0,expires}
    ],
    'product-types':[
      {id:'demo-type-physical',name:'Physical product'},
      {id:'demo-type-digital',name:'Digital product'},
      {id:'demo-type-bundle',name:'Bundle'}
    ],
    'product-categories':[...new Set(db.products.map(p => p.category).filter(Boolean))].map((name,i)=>({id:`demo-product-category-${i}`,name})),
    'article-categories':[...new Set(db.articles.map(a => a.category).filter(Boolean))].map((name,i)=>({id:`demo-article-category-${i}`,name}))
  };
  for (const [key,rows] of Object.entries(collections)) {
    const list = db.catalogAdmin[key] ??= [];
    for (const item of rows) {
      if (!list.some(row => row.id === item.id || row.name.toLowerCase() === item.name.toLowerCase())) list.push({active:true,...item});
    }
  }
  if (!db.catalogAdmin['gift-cards'].some(row => row.name === 'DEMO-GIFT-500')) {
    db.catalogAdmin['gift-cards'].push({id:'demo-card-500',name:'DEMO-GIFT-500',value:500000,expires,active:true});
  }
  const sampleProduct = db.products.find(item => item.id === 'p1');
  if (sampleProduct) {
    sampleProduct.type ||= 'Physical product';
    sampleProduct.supplier ||= 'Dệt May Bình Minh';
  }
  db.stockMovements ??= [];
  db.returns ??= [];
  const product = id => db.products.find(item => item.id === id);
  const location = (id,warehouse) => db.inventory.find(row => row.productId === id && row.warehouseId === warehouse);
  const contact = db.contacts.find(item => item.id === 'c5');
  const first = location('p1','wh1'), second = location('p1','wh2');
  if (product('p1') && first && second && contact &&
      first.onHand >= first.reserved + 1 && second.onHand >= second.reserved + 1) {
    const id = `ORD-${prefix}-SPLIT`;
    const price = product('p1').price;
    if (!db.orders.some(order => order.id === id) && Number.isSafeInteger(price) && price >= 0) {
      first.reserved++;
      second.reserved++;
      sampleProduct.stock = db.inventory.filter(row => row.productId === 'p1')
        .reduce((sum,row) => sum + Math.max(0,row.onHand-row.reserved),0);
      sampleProduct.status = sampleProduct.stock < 20 ? 'Low stock' : 'Active';
      db.orders.unshift({id,contactId:contact.id,items:[['p1',2]],unitPrices:{p1:price},subtotal:price*2,total:price*2,
        status:'Processing',payment:'MoMo',date,channel:'Online store',dispatch:{state:'allocated'},shipments:[
          {id:`SHP-${prefix}-HCM`,warehouse:'wh1',state:'allocated',items:[['p1',1]]},
          {id:`SHP-${prefix}-HAN`,warehouse:'wh2',state:'allocated',items:[['p1',1]]}
        ]});
      db.transactions.unshift({id:`TXN-${prefix}-SPLIT`,orderId:id,contactId:contact.id,amount:price*2,
        method:'MoMo',status:'Captured',date,reference:`MOMO-${prefix}-SPLIT`});
    }
  }

  const delivered = db.orders.find(order => order.id === 'ORD-2409' && order.status === 'Delivered');
  if (delivered && product('p8') && !db.returns.some(row => row.orderId === delivered.id && row.product === 'p8')) {
    db.returns.unshift({id:`RET-${prefix}-01`,orderId:delivered.id,product:'p8',quantity:1,
      reason:'Khách muốn đổi sang bộ quà khác. Hộp còn nguyên.',status:'Requested'});
  }

  // A completed split payment with an already inspected return and one refund.
  const gift = db.catalogAdmin['gift-cards'].find(card => card.id === 'demo-card-used');
  const exampleId = `ORD-${prefix}-GIFT`;
  if (gift && contact && product('p8') && !db.orders.some(order => order.id === exampleId)) {
    const total = product('p8').price;
    if (Number.isSafeInteger(total) && total > 200000) {
      const returnId = `RET-${prefix}-02`;
      db.orders.unshift({id:exampleId,contactId:contact.id,items:[['p8',1]],unitPrices:{p8:total},
        subtotal:total,total,amountDue:total-200000,status:'Delivered',payment:'MoMo',date,channel:'Online store',
        giftCardPayment:{id:gift.id,code:gift.name,amount:200000}});
      const payment = {orderId:exampleId,contactId:contact.id,date};
      db.transactions.unshift(
        {id:`TXN-${prefix}-CARD`,...payment,kind:'gift-redemption',method:'Gift card',amount:200000,status:'Captured',reference:gift.name},
        {id:`TXN-${prefix}-CASH`,...payment,method:'MoMo',amount:total-200000,status:'Captured',reference:`MOMO-${prefix}-GIFT`},
        {id:`TXN-${prefix}-REFUND`,...payment,kind:'refund',returnId,method:'Gift card',amount:50000,status:'Refunded',reference:returnId,reason:'Hoàn một phần vào thẻ gốc'}
      );
      db.returns.unshift({id:returnId,orderId:exampleId,product:'p8',quantity:1,reason:'Hộp quà móp khi giao',
        status:'Received · no restock',restocked:0,notes:'Bao bì hỏng, không đưa trở lại tồn khả dụng',refundedAmount:50000});
    }
  }

  const moveExamples = [
    {id:'receipt',type:'Receipt',productId:'p1',quantity:40,from:'',to:'wh1',reference:'PO-101 · Dệt May Bình Minh'},
    {id:'issue',type:'Issue',productId:'p4',quantity:2,from:'wh2',to:'',reference:'ISS-102 · Sản phẩm trưng bày'},
    {id:'transfer',type:'Transfer',productId:'p1',quantity:10,from:'wh1',to:'wh2',reference:'TRF-103 · Bổ sung kho Hà Nội'}
  ];
  // Historical documents describe movements already included in the opening balances.
  for (const movement of moveExamples) {
    if (!product(movement.productId) || [movement.from,movement.to].some(id => id && !db.warehouses.some(w=>w.id === id))) continue;
    const id = `MOV-${prefix}-${movement.id}`;
    if (!db.stockMovements.some(row => row.id === id)) db.stockMovements.push({...movement,id,date});
  }
  db.demoScenarioVersion = 1;
}
