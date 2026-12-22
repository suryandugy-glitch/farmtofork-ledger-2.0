// Fictional, illustrative Indian supply-chain lots. Prices are INR per stated unit.
// Existing QR identifiers and image paths are retained for compatibility with printed demo labels.
const lots = [
 ['Organic Fuji Apples','🍎','plant','Upper Valley Orchard','Shimla, Himachal Pradesh','GVF-APPLE-016','FTF-001-APPLE-20260919','apple.jpg',105,25,40,'kg','2026-09-16','in-transit',['Orchard lot record']],
 ['Free-range Chicken Eggs','🥚','animal','Meadow Poultry Farm','Pune, Maharashtra','MPF-EGGS-044','FTF-002-EGGS-20260919','eggs.jpg',96,18,30,'dozen','2026-09-18','in-transit',['Free-range declaration']],
 ['Heirloom Tomato Mix','🍅','plant','Nashik Heritage Farm','Nashik, Maharashtra','NHF-TOMATO-027','FTF-003-TOMATO-20260919','tomato.jpg',32,8,15,'kg','2026-09-17','fully-verified',['Farm practice record']],
 ['Ratnagiri Alphonso Mangoes','🥭','plant','Konkan Orchard','Ratnagiri, Maharashtra','KO-MANGO-088','FTF-004-MANGO-20260920','mango.jpg',180,35,65,'kg','2026-05-19','fully-verified',['Origin declaration']],
 ['Fresh Cow Milk','🥛','animal','Karnal Dairy Cooperative','Karnal, Haryana','KDC-MILK-102','FTF-005-MILK-20260920','milk.jpg',42,6,12,'litre','2026-09-20','in-transit',['Chilling record']],
 ['Sundarbans Raw Honey','🍯','animal','Sundarbans Beekeepers Cooperative','South 24 Parganas, West Bengal','SBC-HONEY-019','FTF-006-HONEY-20260920','honey.jpg',320,60,100,'kg','2026-09-15','fully-verified',['Collection record']],
 ['Fresh Strawberries','🍓','plant','Highland Berry Farm','Mahabaleshwar, Maharashtra','HBF-BERRY-063','FTF-007-STRAWBERRY-20260920','strawberry.jpg',160,30,50,'kg','2026-02-19','in-transit',['Cold-chain record']],
 ['Artisanal Goat Cheese','🧀','animal','Blue Mountain Creamery','Ooty, Tamil Nadu','BMC-CHEESE-011','FTF-008-CHEESE-20260920','cheese.jpg',450,75,125,'kg','2026-09-14','fully-verified',['Production lot record']],
 ['Nagpur Sweet Oranges','🍊','plant','Vidarbha Citrus Farm','Nagpur, Maharashtra','VCF-ORANGE-095','FTF-009-ORANGE-20260920','orange.jpg',38,9,18,'kg','2026-09-18','in-transit',['Origin declaration']]
];
module.exports = lots.map(([name,emoji,category,farm,location,batchId,qrCode,image,farmerPrice,aggregatorMargin,retailerMargin,unit,harvestDate,status,certifications], i) => {
 const id = String(i+1), time = hour => harvestDate+'T'+hour+':00+05:30';
 const done = status === 'fully-verified';
 const verifications = [
  {actor: farm, note:'Producer lot declaration recorded; illustrative demo data.', timestamp:time('08:00')},
  {actor:'Regional aggregation hub', note:'Quantity and dispatch details checked (simulated).', timestamp:time('12:00')}
 ];
 if(done) verifications.push({actor:'Retail receiving desk',note:'Receipt recorded (simulated).',timestamp:time('16:00')});
 const auditLog = [
  {id:id+'01',actor:'Farmer',action:'Draft created',note:'Illustrative lot registered.',timestamp:time('07:00')},
  {id:id+'02',actor:'Farmer',action:'Submitted to USDA',note:'Simulated review; no government endorsement.',timestamp:time('08:00')},
  {id:id+'03',actor:'USDA Food Safety Desk (demo)',action:'Approved',note:'Simulated review completed.',timestamp:time('09:00')},
  {id:id+'04',actor:'Aggregator',action:'Handoff verified',note:'Simulated dispatch recorded.',timestamp:time('12:00')}
 ];
 if(done) auditLog.push({id:id+'05',actor:'Retailer',action:'Handoff verified',note:'Simulated receipt recorded.',timestamp:time('16:00')});
 return {id,name,emoji,category,farm,location,batchId,qrCode,farmerPrice,aggregatorMargin,retailerMargin,retailPrice:farmerPrice+aggregatorMargin+retailerMargin,unit,harvestDate,status,certifications,productImage:'/assets/'+image,blockchainHash:'demo-lot-'+id,verifications,auditLog,nextVerifier:done?null:'retailer',dataWarnings:[]};
});
