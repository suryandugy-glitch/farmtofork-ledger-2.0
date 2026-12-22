/**
 * FarmToFork Ledger demo catalogue.
 * Every record below is synthetic and illustrative. It is not a live mandi feed,
 * independently verified supplier data, or a claim of real-world certification.
 */
const v = (actor, note, timestamp) => ({ actor, note, timestamp });
const log = (id, actor, action, note, timestamp) => ({ id, actor, action, note, timestamp });

module.exports = [
  {
    id: 'FTF-DEMO-001', name: 'Shimla Royal Delicious Apples', emoji: '🍎', category: 'plant',
    farm: 'Kothi Orchard Growers Collective', location: 'Theog, Shimla, Himachal Pradesh',
    harvestDate: '2026-12-03', batchId: 'KOG-APL-261203-A', qrCode: 'FTF-001-APPLE-20261203',
    farmerPrice: 62, aggregatorMargin: 16, retailerMargin: 22, retailPrice: 100, unit: 'kg', quantity: 480,
    certifications: ['Farmer-declared', 'Grade and weight check logged'],
    blockchainHash: '0x7f2a91d4c85e6b1034af',
    productImage: '/assets/apple.jpg', status: 'in-transit', nextVerifier: 'retailer',
    verifications: [
      v('Meena Thakur · Orchard operator', 'Harvest lot weighed at 480 kg. Grade mix: 70% A, 30% B. Crate count and orchard origin entered.', '2026-12-03T07:20:00+05:30'),
      v('Himalayan Produce Link · Aggregator', '480 kg received against dispatch note. Ventilated crates transferred to a 2–4°C vehicle for the Delhi distribution hub.', '2026-12-04T10:35:00+05:30'),
      v('Food-safety reviewer · Demo', 'Supplier declaration and lot records reviewed for this simulation. No independent government approval is implied.', '2026-12-04T13:10:00+05:30')
    ],
    auditLog: [
      log('D001', 'Farmer', 'Harvest lot created', 'Orchard, harvest date, grade and quantity recorded.', '2026-12-03T06:55:00+05:30'),
      log('D002', 'Food-safety reviewer (demo)', 'Document check passed', 'Illustrative document review completed; source documents are not independently authenticated.', '2026-12-04T13:10:00+05:30'),
      log('D003', 'Aggregator', 'Dispatch confirmed', '480 kg dispatched in ventilated crates. Retailer receipt is pending.', '2026-12-04T15:00:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-002', name: 'Baramati Table Eggs · 30-count Tray', emoji: '🥚', category: 'animal',
    farm: 'Bhima Valley Layer Farm', location: 'Baramati, Pune, Maharashtra',
    harvestDate: '2026-12-20', batchId: 'BVL-EGG-261220-B', qrCode: 'FTF-002-EGGS-20261220',
    farmerPrice: 150, aggregatorMargin: 28, retailerMargin: 42, retailPrice: 220, unit: '30-egg tray', quantity: 360,
    certifications: ['Farm-declared handling record', 'Packing-date check logged'],
    blockchainHash: '0x1d83b6a40e92c75f31ab',
    productImage: '/assets/eggs.jpg', status: 'fully-verified', nextVerifier: null,
    verifications: [
      v('Bhima Valley Layer Farm', '360 trays packed. Collection date, pack date and tray count recorded for the demonstration lot.', '2026-12-20T06:10:00+05:30'),
      v('Pune FreshLink Hub', 'Tray count reconciled on receipt. No cracked trays noted in the simulated intake check.', '2026-12-20T09:25:00+05:30'),
      v('City Basket Retail · Demo', 'Retail intake recorded. Best-before and storage fields checked against the sample packing record.', '2026-12-21T07:50:00+05:30')
    ],
    auditLog: [
      log('D101', 'Farmer', 'Packing lot recorded', '360 trays entered against the collection and packing record.', '2026-12-20T06:10:00+05:30'),
      log('D102', 'Food-safety reviewer (demo)', 'Document check passed', 'Illustrative farm and packing declaration reviewed.', '2026-12-20T10:00:00+05:30'),
      log('D103', 'Retailer', 'Receipt confirmed', 'Retail intake recorded; batch marked fully verified in the demo ledger.', '2026-12-21T07:50:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-003', name: 'Nashik Market Tomatoes', emoji: '🍅', category: 'plant',
    farm: 'Pimpalgaon Fresh Growers Group', location: 'Pimpalgaon Baswant, Nashik, Maharashtra',
    harvestDate: '2026-12-19', batchId: 'PFG-TOM-261219-C', qrCode: 'FTF-003-TOMATO-20261219',
    farmerPrice: 22, aggregatorMargin: 5, retailerMargin: 9, retailPrice: 36, unit: 'kg', quantity: 1250,
    certifications: ['Farmer-declared', 'Sorting and weight check logged'],
    blockchainHash: '0x24a6c91e50d37b8f12cd',
    productImage: '/assets/tomato.jpg', status: 'awaiting-usda', nextVerifier: 'usda',
    verifications: [
      v('Pimpalgaon Fresh Growers Group', '1,250 kg field-picked tomatoes entered. Lot split and crate weights are recorded in the simulated dispatch sheet.', '2026-12-19T05:50:00+05:30')
    ],
    auditLog: [
      log('D201', 'Farmer', 'Harvest lot created', 'Field-picked quantity and farmgate price recorded.', '2026-12-19T05:50:00+05:30'),
      log('D202', 'Farmer', 'Submitted for food-safety review', 'Sample record and handling declaration queued for the demo reviewer.', '2026-12-19T07:05:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-004', name: 'Ratnagiri Alphonso Mango Pulp · Frozen', emoji: '🥭', category: 'plant',
    farm: 'Konkan Harvest Processing Cooperative', location: 'Devgad, Sindhudurg, Maharashtra',
    harvestDate: '2026-06-14', batchId: 'KHP-MGP-260614-FZ', qrCode: 'FTF-004-MANGO-20260614',
    farmerPrice: 105, aggregatorMargin: 32, retailerMargin: 53, retailPrice: 190, unit: 'kg', quantity: 600,
    certifications: ['Processor-declared', 'Frozen storage log attached'],
    blockchainHash: '0x4ac81d6f3092e75b1fa3',
    productImage: '/assets/mango.jpg', status: 'fully-verified', nextVerifier: null,
    verifications: [
      v('Konkan Harvest Cooperative', 'June harvest processed into pulp. Batch yield, processing date and sealed-pack count recorded.', '2026-06-14T08:40:00+05:30'),
      v('Konkan Cold Chain Logistics', '600 kg received into frozen storage. Dispatch temperature recorded at -18°C in this sample workflow.', '2026-06-15T11:15:00+05:30'),
      v('Eastern Foodservice Supply · Demo', 'Frozen consignment and pack count reconciled at receiving point.', '2026-12-10T09:30:00+05:30')
    ],
    auditLog: [
      log('D301', 'Farmer / processor', 'Processing lot recorded', 'Harvest and pulp conversion details added to the batch.', '2026-06-14T08:40:00+05:30'),
      log('D302', 'Food-safety reviewer (demo)', 'Document check passed', 'Illustrative processing and handling records reviewed.', '2026-06-15T12:00:00+05:30'),
      log('D303', 'Retailer', 'Cold-store receipt confirmed', 'Frozen stock receipt logged. Sample data is not a live cold-chain sensor reading.', '2026-12-10T09:30:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-005', name: 'Karnal Chilled Cow Milk', emoji: '🥛', category: 'animal',
    farm: 'Saraswati Dairy Producers Group', location: 'Karnal, Haryana',
    harvestDate: '2026-12-21', batchId: 'SDP-MLK-261221-M', qrCode: 'FTF-005-MILK-20261221',
    farmerPrice: 34, aggregatorMargin: 8, retailerMargin: 10, retailPrice: 52, unit: 'litre', quantity: 1200,
    certifications: ['Producer-declared', 'Chilling log attached'],
    blockchainHash: '0x6be21a9c40d837f5a12e',
    productImage: '/assets/milk.jpg', status: 'in-transit', nextVerifier: 'aggregator',
    verifications: [
      v('Saraswati Dairy Producers Group', 'Morning collection recorded: 1,200 litres. Sample fat and SNF fields entered from the producer declaration.', '2026-12-21T05:15:00+05:30'),
      v('Karnal Milk Collection Centre', 'Can count and volume reconciled. Chilling record entered; dispatch to the processing unit is pending final receipt.', '2026-12-21T07:05:00+05:30')
    ],
    auditLog: [
      log('D401', 'Farmer', 'Milk collection recorded', '1,200 litres entered for the morning collection round.', '2026-12-21T05:15:00+05:30'),
      log('D402', 'Food-safety reviewer (demo)', 'Producer declaration checked', 'Illustrative producer and chilling declarations reviewed.', '2026-12-21T06:35:00+05:30'),
      log('D403', 'Aggregator', 'Collection acknowledged', 'Processing-unit receipt remains pending.', '2026-12-21T07:05:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-006', name: 'Sundarbans Raw Forest Honey · 500 g Jar', emoji: '🍯', category: 'animal',
    farm: 'Gosaba Small Beekeepers Cooperative', location: 'Gosaba, South 24 Parganas, West Bengal',
    harvestDate: '2026-05-12', batchId: 'GSB-HNY-260512-H', qrCode: 'FTF-006-HONEY-20260512',
    farmerPrice: 260, aggregatorMargin: 60, retailerMargin: 110, retailPrice: 430, unit: '500 g jar', quantity: 840,
    certifications: ['Cooperative-declared origin', 'Moisture test report referenced'],
    blockchainHash: '0x8f2d1c7a54b390e6a12f',
    productImage: '/assets/honey.jpg', status: 'fully-verified', nextVerifier: null,
    verifications: [
      v('Gosaba Beekeepers Cooperative', 'Seasonal collection lot entered. Jar count, declared source area and packing batch recorded.', '2026-05-12T09:10:00+05:30'),
      v('Delta Foods Aggregation Centre', '840 jars received. Sample moisture-test reference and seal count reconciled.', '2026-05-14T14:20:00+05:30'),
      v('Kolkata Pantry Retail · Demo', 'Shelf-stable consignment and jar labels checked at intake.', '2026-05-18T10:45:00+05:30')
    ],
    auditLog: [
      log('D501', 'Farmer cooperative', 'Collection lot recorded', 'Seasonal collection and packing batch entered.', '2026-05-12T09:10:00+05:30'),
      log('D502', 'Food-safety reviewer (demo)', 'Document check passed', 'Illustrative moisture report reference and packing declaration reviewed.', '2026-05-14T15:00:00+05:30'),
      log('D503', 'Retailer', 'Receipt confirmed', '840 jars checked into the demo retail inventory.', '2026-05-18T10:45:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-007', name: 'Mahabaleshwar Fresh Strawberries · 500 g Punnet', emoji: '🍓', category: 'plant',
    farm: 'Panchgani Hill Berry Collective', location: 'Mahabaleshwar, Satara, Maharashtra',
    harvestDate: '2026-12-18', batchId: 'PHB-STR-261218-S', qrCode: 'FTF-007-STRAWBERRY-20261218',
    farmerPrice: 135, aggregatorMargin: 40, retailerMargin: 75, retailPrice: 250, unit: '500 g punnet', quantity: 520,
    certifications: ['Grower-declared', 'Pre-cooling log attached'],
    blockchainHash: '0x9c62f4a81b0d73e5c129',
    productImage: '/assets/strawberry.jpg', status: 'in-transit', nextVerifier: 'retailer',
    verifications: [
      v('Panchgani Hill Berry Collective', '520 punnets sorted and packed. Harvest date, grade and pack weight recorded.', '2026-12-18T06:20:00+05:30'),
      v('Western Ghats Fresh Hub', 'Pre-cooling and crate count recorded. Refrigerated dispatch to Pune is in transit.', '2026-12-18T10:40:00+05:30'),
      v('Food-safety reviewer · Demo', 'Grower declaration and sample handling record reviewed for this simulation.', '2026-12-18T12:15:00+05:30')
    ],
    auditLog: [
      log('D601', 'Farmer', 'Harvest lot created', '520 punnets entered in the collection register.', '2026-12-18T06:20:00+05:30'),
      log('D602', 'Aggregator', 'Cold-chain dispatch logged', 'Refrigerated vehicle dispatch recorded; final retailer scan pending.', '2026-12-18T10:40:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-008', name: 'Nilgiri Goat Cheese · 250 g Wheel', emoji: '🧀', category: 'animal',
    farm: 'Blue Hills Small Dairy Collective', location: 'Coonoor, Nilgiris, Tamil Nadu',
    harvestDate: '2026-11-18', batchId: 'BHSD-CHS-261118-C', qrCode: 'FTF-008-CHEESE-20261118',
    farmerPrice: 350, aggregatorMargin: 90, retailerMargin: 160, retailPrice: 600, unit: '250 g wheel', quantity: 240,
    certifications: ['Producer-declared', 'Refrigerated storage log attached'],
    blockchainHash: '0xa12f6d93c80e457b21fa',
    productImage: '/assets/cheese.jpg', status: 'usda-approved', nextVerifier: 'aggregator',
    verifications: [
      v('Blue Hills Small Dairy Collective', '240 wheels packed. Production date, batch code and declared maturation period entered.', '2026-11-18T11:30:00+05:30'),
      v('Food-safety reviewer · Demo', 'Sample production and cold-storage declarations reviewed; no statutory certification is asserted.', '2026-12-01T10:00:00+05:30')
    ],
    auditLog: [
      log('D701', 'Producer', 'Production lot recorded', 'Batch and maturation record created.', '2026-11-18T11:30:00+05:30'),
      log('D702', 'Food-safety reviewer (demo)', 'Document check passed', 'Illustrative producer declaration reviewed.', '2026-12-01T10:00:00+05:30'),
      log('D703', 'Aggregator', 'Handoff pending', 'Awaiting aggregator receipt confirmation.', '2026-12-01T10:10:00+05:30')
    ],
    dataWarnings: []
  },
  {
    id: 'FTF-DEMO-009', name: 'Nagpur Sweet Oranges', emoji: '🍊', category: 'plant',
    farm: 'Katol Citrus Growers Association', location: 'Katol, Nagpur, Maharashtra',
    harvestDate: '2026-12-18', batchId: 'KCGA-ORG-261218-N', qrCode: 'FTF-009-ORANGE-20261218',
    farmerPrice: 24, aggregatorMargin: 8, retailerMargin: 14, retailPrice: 46, unit: 'kg', quantity: 900,
    certifications: ['Grower-declared', 'Grade and crate count logged'],
    blockchainHash: '0xb73a1e8d4c9026f5a137',
    productImage: '/assets/orange.jpg', status: 'fully-verified', nextVerifier: null,
    verifications: [
      v('Katol Citrus Growers Association', '900 kg of sorted oranges entered. Grade mix and crate count recorded.', '2026-12-18T06:45:00+05:30'),
      v('Vidarbha Produce Link', 'Crate count reconciled at aggregation point; ventilated dispatch record added.', '2026-12-18T10:25:00+05:30'),
      v('Central Market Retail · Demo', 'Retail arrival and lot labels checked. Consumer trace page is available for this demo batch.', '2026-12-19T08:05:00+05:30')
    ],
    auditLog: [
      log('D801', 'Farmer association', 'Harvest lot recorded', 'Sorted quantity and grower declaration entered.', '2026-12-18T06:45:00+05:30'),
      log('D802', 'Food-safety reviewer (demo)', 'Document check passed', 'Illustrative lot and handling records reviewed.', '2026-12-18T11:00:00+05:30'),
      log('D803', 'Retailer', 'Receipt confirmed', '900 kg sample shipment received and reconciled.', '2026-12-19T08:05:00+05:30')
    ],
    dataWarnings: []
  }
];
