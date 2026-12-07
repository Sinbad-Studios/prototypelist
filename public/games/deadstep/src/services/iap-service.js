import { createId } from '../id.js';

export const PRODUCTS = [
  { id: 'starter_pack', name: 'Starter Pack', price: '$2.99', gold: 1000, gems: 200, entitlement: 'starterPack', icon: 'chest' },
  { id: 'gems_small', name: 'Small Gem Pack', price: '$0.99', gems: 100, icon: 'gem' },
  { id: 'gems_medium', name: 'Medium Gem Pack', price: '$4.99', gems: 550, icon: 'gem' },
  { id: 'gems_large', name: 'Large Gem Pack', price: '$9.99', gems: 1200, icon: 'gem' },
  { id: 'gems_huge', name: 'Huge Gem Pack', price: '$19.99', gems: 2600, icon: 'gem' },
  { id: 'gold_small', name: 'Small Gold Pack', price: '$0.99', gold: 500, icon: 'coin' },
  { id: 'gold_medium', name: 'Medium Gold Pack', price: '$4.99', gold: 3000, icon: 'coin' },
  { id: 'gold_large', name: 'Large Gold Pack', price: '$9.99', gold: 7000, icon: 'coin' },
  { id: 'remove_ads', name: 'Remove Ads', price: '$4.99', entitlement: 'removeAds', icon: 'shield' },
];

const catalog = new Map(PRODUCTS.map(product => [product.id, product]));

export class IAPService {
  constructor(store, {
    wait = () => new Promise(resolve => setTimeout(resolve, 650)),
    outcome = () => 'success',
    newId = createId,
  } = {}) {
    this.store = store;
    this.wait = wait;
    this.outcome = outcome;
    this.newId = newId;
    this.busy = false;
  }

  getProducts() {
    return PRODUCTS;
  }

  isProductOwned(productId) {
    const entitlement = catalog.get(productId)?.entitlement;
    return Boolean(entitlement && this.store.profile.purchases[entitlement]);
  }

  async purchase(productId, { canceled = false } = {}) {
    if (this.busy) return { status: 'unavailable', productId };
    this.busy = true;
    try {
      if (!canceled) await this.wait();
      const status = canceled ? 'canceled' : catalog.has(productId) ? this.outcome(productId) : 'unavailable';
      return await this.process({
        transactionId: this.newId(), productId, status, date: new Date().toISOString(),
      });
    } finally {
      this.busy = false;
    }
  }

  process(transaction) {
    const { productId, transactionId, date } = transaction;
    const product = catalog.get(productId);
    return this.store.update(profile => {
      const purchase = profile.purchases;
      if (purchase.processedIds.includes(transactionId)) {
        const original = purchase.history.find(entry => entry.transactionId === transactionId);
        return { status: original?.status ?? 'failed', productId: original?.productId ?? productId, transactionId, duplicate: true };
      }

      let { status } = transaction;
      if (!['success', 'failed', 'canceled', 'owned', 'unavailable'].includes(status)) status = 'failed';
      if (!product) status = 'unavailable';
      if (status === 'success' && product.entitlement && purchase[product.entitlement]) status = 'owned';
      const granted = status === 'success';
      if (granted) {
        profile.gold += product.gold ?? 0;
        profile.gems += product.gems ?? 0;
        if (product.entitlement) purchase[product.entitlement] = true;
      }

      purchase.processedIds.push(transactionId);
      purchase.history.push({ transactionId, productId, status, date, granted });
      return { status, productId, transactionId };
    });
  }

  restorePurchases() {
    return this.store.update(profile => {
      const restored = new Set();
      for (const record of profile.purchases.history) {
        const entitlement = catalog.get(record.productId)?.entitlement;
        if (entitlement && record.status === 'success' && record.granted) {
          profile.purchases[entitlement] = true;
          restored.add(record.productId);
        }
      }
      return [...restored];
    });
  }
}
