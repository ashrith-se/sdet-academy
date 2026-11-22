export interface Product {
  id: number;
  name: string;
  category: 'books' | 'gadgets' | 'toys' | 'garden';
  price: number;
  stock: number;
}

const names: Array<[string, Product['category'], number]> = [
  ['Test Pyramid Poster', 'gadgets', 12.5], ['Locator Cookbook', 'books', 29.0], ['Flaky Test Plush', 'toys', 15.0],
  ['Selector Seeds', 'garden', 4.75], ['Assertion Mug', 'gadgets', 9.99], ['Mock Server Kit', 'gadgets', 54.0],
  ['Async Hourglass', 'gadgets', 21.0], ['Fixture Planter', 'garden', 18.25], ['Page Object Puzzle', 'toys', 13.0],
  ['Trace Viewer Handbook', 'books', 34.5], ['Retry Rubber Duck', 'toys', 6.0], ['Headless Lamp', 'gadgets', 27.0],
  ['Waiting Game Cards', 'toys', 8.5], ['Regression Herbs', 'garden', 5.5], ['Coverage Compass', 'gadgets', 19.0],
  ['Boundary Value Blocks', 'toys', 22.0], ['API Contract Novel', 'books', 16.0], ['Mutation Testing Guide', 'books', 31.0],
  ['Smoke Detector Mini', 'gadgets', 24.0], ['Sandbox Garden Gnome', 'garden', 11.0], ['Shift Left Sneakers Toy', 'toys', 14.0],
  ['CI Pipeline Pipes', 'garden', 17.0], ['Exploratory Magnifier', 'gadgets', 7.25], ['Bug Report Notebook', 'books', 10.0],
];

export const PRODUCTS: readonly Product[] = names.map(([name, category, price], i) => ({
  id: i + 1,
  name,
  category,
  price,
  stock: ((i * 7) % 11) + 1,
}));
