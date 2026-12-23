// One story per page. Purely decorative: the scenes never read or change records.
import {makeKit} from './sceneKit.js';
import sales from './scenesSales.js';
import catalog from './scenesCatalog.js';
import office from './scenesWorkspace.js';
const flow=(label,note,steps,color)=>({label,note,steps,color});
const families={
  orders:['Order pipeline','From basket to receipt',['Add to cart','Pay','Confirmed'],'#4a3fd0'],
  'order-statuses':['Status journey','Every order moves through clear stages',['New','Packed','Done'],'#5741bf'],
  'shipping-addresses':['Delivery map','The right door for every parcel',['Locate','Route','Arrive'],'#c2415a'],
  fulfillment:['Packing bench','Pick, seal and send',['Pick','Seal','Ship'],'#b45116'],
  distribution:['Sales channels','One hub supplies every channel',['Stock','Route','Sell'],'#1d6fb8'],
  customers:['Customer journey','People visit, buy and return',['Visit','Buy','Return'],'#b83280'],
  accounts:['New teammate','Invite, badge and desk',['Invite','Badge','Start'],'#4a3fd0'],
  roles:['Role assignment','Every seat has its responsibility',['Admin','Manager','Staff'],'#087e72'],
  permissions:['Access gate','The barrier opens only for the right key',['Request','Verify','Allow'],'#995209'],
  profile:['Your profile','Show who you are',['Identity','Badges','Complete'],'#5741bf'],
  products:['Product studio','Photograph, check and shelve',['Prepare','Photograph','Shelve'],'#b45116'],
  variants:['Colours and sizes','One product, many options',['Colour','Size','Stock'],'#b83280'],
  'custom-fields':['Spec sheet','Add the facts buyers need',['Define','Fill','Tag'],'#087e72'],
  'product-types':['Type sorter','Each shape finds its bin',['Feed','Sort','Collect'],'#5741bf'],
  'product-categories':['Aisle stocking','Every item on the right shelf',['Pick up','Carry','Shelve'],'#1d6fb8'],
  suppliers:['Supplier delivery','New goods from local makers',['Make','Deliver','Agree'],'#995209'],
  payments:['Card payment','From card tap to the bank',['Tap','Approve','Settle'],'#087e72'],
  transactions:['Reconciliation','Ledger and receipts must balance',['Record','Weigh','Match'],'#4a3fd0'],
  refunds:['Return and refund','Goods come back, money goes back',['Return','Inspect','Refund'],'#c2415a'],
  'payment-providers':['Gateway hookup','Providers plug into the store',['Connect','Test','Process'],'#1d6fb8'],
  currencies:['Currency exchange','Rates turn one amount into another',['Quote','Convert','Update'],'#995209'],
  warehouses:['Site network','Stock moves between cities',['Ho Chi Minh','Da Nang','Ha Noi'],'#1d6fb8'],
  'warehouse-statuses':['Bay status','Open, busy or closed at a glance',['Morning','Midday','Evening'],'#b45116'],
  campaigns:['Campaign launch','Messages fly to your audience',['Compose','Send','Engage'],'#b83280'],
  offers:['Price drop','Slash the price and spread the news',['Drop','Discount','Celebrate'],'#c2415a'],
  coupons:['Coupon clipping','Print, clip and save',['Print','Clip','Redeem'],'#b45116'],
  'gift-cards':['Gift unboxing','A card that makes someone happy',['Wrap','Open','Enjoy'],'#5741bf'],
  articles:['Publishing desk','Drafts roll off the press',['Write','Print','Publish'],'#1d6fb8'],
  'article-types':['Layout studio','Each format has its own shape',['News','Guide','Video'],'#5741bf'],
  'article-categories':['Topic drawers','Stories filed by subject',['Style','Recipes','Travel'],'#087e72'],
  media:['Photo shoot','Shots become library assets',['Shoot','Develop','Collect'],'#b83280'],
  analytics:['Live dashboard','Signals turn into trends',['Trend','Convert','Share'],'#4a3fd0'],
  reports:['Report builder','Pages bound and signed off',['Print','Bind','Approve'],'#087e72'],
  tracking:['Click tracking','Every visit leaves a mark',['Visit','Click','Count'],'#b45116'],
  'split-tests':['A/B race','Two versions compete',['Split','Race','Winner'],'#b83280'],
  workspaces:['Store switcher','Each store runs on its own',['Nova','Lotus','New'],'#4a3fd0'],
  'workspace-settings':['Store makeover','Colour, name and features',['Studio','Market','Outlet'],'#087e72'],
  'audit-log':['Activity trail','Stamped, timed and archived',['Change','Stamp','Archive'],'#995209'],
  settings:['Control console','Tune things the way you like',['Adjust','Calibrate','Apply'],'#1d6fb8']
};
export const pageFlows=Object.fromEntries(Object.entries(families).map(([route,args])=>[route,flow(...args)]));

const scenes={...sales,...catalog,...office};

export function pageScene(route,base){
  const kit=makeKit(base);
  const {add,loop,slab,batch,moving,stage}=kit;
  const steps=stage.parentElement.querySelectorAll('.yard-steps li');
  let period=9,previous=-1;
  // The highlighted step follows the same clock as the scene's main action.
  const cycle=(seconds,draw)=>{period=seconds;add(t=>draw(loop(t,seconds,.02),t))};
  scenes[route](kit,cycle);
  batch(slab);
  return t=>{
    for(const move of moving)move(t);
    const index=Math.floor(loop(t,period,.02)*steps.length);
    if(index===previous)return;
    previous=index;
    steps.forEach((item,i)=>item.classList.toggle('current',index===i));
  };
}
