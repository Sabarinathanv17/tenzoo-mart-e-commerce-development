import { Product } from '../types';
import productsData from './products.json';
import categoriesData from './categories.json';

export const products: Product[] = productsData as Product[];

export const categories: string[] = categoriesData.map(c => c.name);

export const categoryEmojis: Record<string, string> = categoriesData.reduce(
  (acc, c) => ({ ...acc, [c.name]: c.emoji }),
  {} as Record<string, string>
);
