/**
 * Illustrative Indian farm-to-retail price reference ranges for the demo.
 * These are synthetic inputs for UI and rule-engine testing, not observed APMC
 * transactions, live market quotations, or verified historical price statistics.
 * Price units are explicit because comparing per-kg prices with packs/trays is invalid.
 */
const season = (values = {}) => ({
  Jan: 1, Feb: 1, Mar: 1, Apr: 1, May: 1, Jun: 1,
  Jul: 1, Aug: 1, Sep: 1, Oct: 1, Nov: 1, Dec: 1, ...values
});
const make = (id, name, keywords, category, region, unit, farmer, retail, aggregator, retailer, seasonalIndex, notes) => ({
  id, name, keywords, category, region, unit,
  historicalFarmerPrice: {
    min: farmer.min, max: farmer.max, avg: farmer.avg, median: farmer.avg,
    stdDev: Number(((farmer.max - farmer.min) / 4).toFixed(1))
  },
  historicalRetailPrice: { min: retail.min, max: retail.max, avg: retail.avg },
  typicalAggregatorMargin: aggregator,
  typicalRetailerMargin: retailer,
  typicalFarmerSharePct: Number((farmer.avg / retail.avg * 100).toFixed(1)),
  seasonalIndex,
  historicalObservationsCount: 0,
  lastUpdatedSeason: 'Synthetic demo reference · Dec 2026',
  dataBasis: 'synthetic-demo',
  notes: notes + ' Illustrative values only; not a live market quote.'
});

module.exports = [
  make('DEMO-APPLE-HP', 'Shimla Royal Delicious Apples', ['apple', 'apples', 'royal delicious', 'fuji'], 'plant', 'Theog, Shimla, Himachal Pradesh', 'kg',
    { min: 48, max: 75, avg: 60 }, { min: 85, max: 125, avg: 100 }, 16, 24,
    season({ Jan: 1.05, Feb: 1.06, Mar: 1.08, Apr: 1.1, May: 1.12, Jun: 1.1, Jul: 1.08, Aug: 1.05, Sep: 1.02, Oct: 1, Nov: 1.02, Dec: 1.04 }),
    'Cool-storage orchard produce reference for the Shimla belt.'),
  make('DEMO-EGGS-MH', 'Baramati Table Eggs · 30-count Tray', ['egg', 'eggs', 'chicken', 'poultry', 'tray'], 'animal', 'Baramati, Pune, Maharashtra', '30-egg tray',
    { min: 125, max: 165, avg: 145 }, { min: 185, max: 245, avg: 220 }, 28, 47,
    season({ Jan: 1.02, Feb: 1.02, Mar: 1, Apr: 0.99, May: 0.98, Jun: 0.99, Jul: 1, Aug: 1.01, Sep: 1.01, Oct: 1.02, Nov: 1.03, Dec: 1.04 }),
    'Farm-gate tray reference; unit is 30 eggs, not an individual egg.'),
  make('DEMO-TOMATO-MH', 'Nashik Market Tomatoes', ['tomato', 'tomatoes', 'nashik'], 'plant', 'Pimpalgaon Baswant, Nashik, Maharashtra', 'kg',
    { min: 15, max: 28, avg: 21 }, { min: 28, max: 52, avg: 38 }, 5, 12,
    season({ Jan: 1.02, Feb: 1, Mar: 0.96, Apr: 0.95, May: 1.1, Jun: 1.16, Jul: 1.12, Aug: 1.05, Sep: 0.94, Oct: 0.97, Nov: 1, Dec: 1.03 }),
    'Perishable open-market tomato reference; daily prices can vary considerably.'),
  make('DEMO-MANGO-MH', 'Ratnagiri Alphonso Mango Pulp · Frozen', ['mango', 'mangoes', 'alphonso', 'hapus', 'pulp'], 'plant', 'Devgad, Sindhudurg, Maharashtra', 'kg',
    { min: 90, max: 125, avg: 105 }, { min: 155, max: 225, avg: 190 }, 32, 53,
    season({ Jan: 1.08, Feb: 1.08, Mar: 1.04, Apr: 1, May: 0.98, Jun: 0.98, Jul: 1.01, Aug: 1.03, Sep: 1.04, Oct: 1.05, Nov: 1.06, Dec: 1.07 }),
    'Processed frozen pulp reference, distinct from fresh mango pricing.'),
  make('DEMO-MILK-HR', 'Karnal Chilled Cow Milk', ['milk', 'dairy', 'cow', 'litre', 'liter'], 'animal', 'Karnal, Haryana', 'litre',
    { min: 30, max: 38, avg: 34 }, { min: 46, max: 62, avg: 52 }, 8, 10,
    season({ Jan: 1.02, Feb: 1.02, Mar: 1.01, Apr: 1, May: 0.99, Jun: 0.99, Jul: 1, Aug: 1, Sep: 1, Oct: 1.01, Nov: 1.02, Dec: 1.03 }),
    'Chilled liquid milk reference; excludes premium speciality milk claims.'),
  make('DEMO-HONEY-WB', 'Sundarbans Raw Forest Honey · 500 g Jar', ['honey', 'raw honey', 'wild honey', 'comb'], 'animal', 'Gosaba, South 24 Parganas, West Bengal', '500 g jar',
    { min: 220, max: 300, avg: 260 }, { min: 350, max: 510, avg: 430 }, 60, 110,
    season({ Jan: 1, Feb: 1, Mar: 1.04, Apr: 1.08, May: 1.08, Jun: 1.03, Jul: 1, Aug: 1, Sep: 1, Oct: 1, Nov: 1, Dec: 1 }),
    'Jar-level reference for packaged honey; not a per-kilogram price.'),
  make('DEMO-STRAWBERRY-MH', 'Mahabaleshwar Fresh Strawberries · 500 g Punnet', ['strawberry', 'strawberries', 'berry', 'berries'], 'plant', 'Mahabaleshwar, Satara, Maharashtra', '500 g punnet',
    { min: 115, max: 160, avg: 135 }, { min: 205, max: 300, avg: 250 }, 40, 75,
    season({ Jan: 0.98, Feb: 1, Mar: 1.08, Apr: 1.18, May: 1.25, Jun: 1.3, Jul: 1.25, Aug: 1.15, Sep: 1.08, Oct: 1.02, Nov: 0.98, Dec: 0.96 }),
    'Punnet-level reference for a highly perishable seasonal crop.'),
  make('DEMO-CHEESE-TN', 'Nilgiri Goat Cheese · 250 g Wheel', ['cheese', 'chevre', 'goat cheese', 'fromage'], 'animal', 'Coonoor, Nilgiris, Tamil Nadu', '250 g wheel',
    { min: 300, max: 410, avg: 350 }, { min: 480, max: 740, avg: 600 }, 90, 160,
    season({ Jan: 1, Feb: 1, Mar: 1, Apr: 1.01, May: 1.01, Jun: 1, Jul: 1, Aug: 1, Sep: 1, Oct: 1, Nov: 1, Dec: 1 }),
    'Artisan packaged cheese reference; pack size is part of the unit.'),
  make('DEMO-ORANGE-MH', 'Nagpur Sweet Oranges', ['orange', 'oranges', 'mandarin', 'citrus', 'santra'], 'plant', 'Katol, Nagpur, Maharashtra', 'kg',
    { min: 19, max: 29, avg: 24 }, { min: 34, max: 62, avg: 46 }, 8, 14,
    season({ Jan: 0.98, Feb: 0.96, Mar: 0.98, Apr: 1.02, May: 1.06, Jun: 1.08, Jul: 1.05, Aug: 1.02, Sep: 1, Oct: 0.98, Nov: 0.97, Dec: 0.96 }),
    'Vidarbha citrus reference for sorted fresh fruit sold by kilogram.'),
  make('DEMO-RICE-WB', 'Bengal Gobindobhog Rice', ['rice', 'gobindobhog', 'paddy', 'grain'], 'plant', 'Burdwan, Purba Bardhaman, West Bengal', 'kg',
    { min: 38, max: 52, avg: 44 }, { min: 58, max: 88, avg: 72 }, 10, 18,
    season({ Jan: 1.02, Feb: 1.02, Mar: 1.01, Apr: 1, May: 1, Jun: 1.02, Jul: 1.03, Aug: 1.04, Sep: 1.05, Oct: 1.06, Nov: 1.04, Dec: 1.02 }),
    'Regional fine-aromatic rice reference; use a matched local grade when available.')
];
