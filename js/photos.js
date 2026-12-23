// Sample products show real photographs; uploads made by the user are never touched.
const available=new Set(`everyday-tee everyday-polo travel-backpack ceramic-pour-over-set organic-coffee-beans-500g wireless-earbuds-pro reusable-water-bottle gift-box-vietnamese-harvest linen-overshirt saigon-canvas-tote bat-trang-stoneware-mug da-lat-cold-brew bamboo-desk-lamp mekong-tea-selection acacia-serving-board citrus-travel-candle weekend-duffel jasmine-oolong-150g trail-flask-750ml indigo-cotton-shirt matcha-ceremony-box coconut-wax-candle hue-breakfast-blend market-shopper lotus-bedside-light copper-travel-mug ginger-honey-syrup olive-picnic-board family-brunch-box cloud-cotton-tee hoi-an-lantern cacao-nibs-250g`.split(' '));
const slug=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Đđ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export function applyPhotos(db){
  db.media??=[];
  for(const product of db.products){
    if(product.variantOf)continue;
    const file=slug(product.name);
    const art=db.media.find(m=>m.sample&&m.id==='catalog-art-'+product.id);
    if(!art||!available.has(file))continue;
    art.src='assets/photos/'+file+'.jpg';
    art.name=product.sku+'.jpg';
    // The drawn "detail" view would sit oddly next to a photograph.
    const detail='catalog-detail-'+product.id;
    db.media=db.media.filter(m=>!(m.sample&&m.id===detail));
    if(product.gallery)product.gallery=product.gallery.filter(id=>id!==detail);
  }
}
