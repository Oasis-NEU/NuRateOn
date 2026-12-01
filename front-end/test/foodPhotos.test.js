import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOOD_CREDITS, photoKeyFor } from '../src/data/foodPhotos.js';
import { existsSync } from 'node:fs';

const cases = {
  'Pepperoni Pizza': 'pizza', 'Huli Huli Chicken': 'chicken', 'Grilled Chicken': 'chicken', 'Tomato Basil Bisque': 'soup',
  'Chocolate Chip Cookies': 'cookies', 'Brownie': 'brownie', 'Chicken Tikka Masala Pasta': 'pasta', 'Vegetable Lo Mein': 'noodles',
  'Beef Tacos': 'taco', 'Cheeseburger': 'burger', 'BrunchTurkey Burger': 'burger', 'Vegetable Fried Rice': 'rice',
  'Roasted Vegetables': 'veg', 'Garden Salad': 'salad', 'French Fries': 'fries', 'Baked Salmon': 'fish',
};

test('dish names map to the photo their words describe', () => {
  for (const [name, key] of Object.entries(cases)) assert.equal(photoKeyFor(name), key, name);
});

test('a name that says nothing clear gets no photo', () => {
  for (const name of ['Chef’s Special', 'Cilantro Lime Dressing', 'Ketchup', '',
    // Look-alikes that would show the wrong plate.
    'Cheese Pizza', 'Buffalo Alfredo Chicken Pizza', 'Hamburger Patty', 'Beef Hot Dog', 'Tomato Pepper & Onion Beef Taco Meat',
    'White Rice', 'Brown Rice', 'Coconut Rice', 'Tofu Jambalaya', 'Red Beans and Rice', 'Chicken Noodle Soup', 'Macaroni and Cheese',
    'Grilled Chicken Sandwich', 'Scrambled Eggs', 'Braised Jerk Tofu', 'Jamaican Boiled Corn', 'Blackened Roasted Portabella Mushrooms']) {
    assert.equal(photoKeyFor(name), null, name);
  }
});

test('every photo exists, at both sizes, with a credit', () => {
  for (const key of Object.keys(FOOD_CREDITS)) {
    assert.ok(existsSync(new URL(`../public/food/${key}.jpg`, import.meta.url)), key);
    assert.ok(existsSync(new URL(`../public/food/t/${key}.jpg`, import.meta.url)), key);
  }
});
