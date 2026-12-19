#!/usr/bin/env node
/*
 * GRAIN & FORM — static site builder
 * Reads content/*.json + src/*.html templates, renders product/category cards,
 * and writes the deployable index.html / collection.html into the site root.
 * No third-party dependencies. Node 18+.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, data) => fs.writeFileSync(path.join(ROOT, p), data, 'utf8');
const loadJSON = (p) => JSON.parse(read(p));

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const productsData = loadJSON('content/products.json');
const categoriesData = loadJSON('content/categories.json');
const settingsData = loadJSON('content/settings.json');
const newsData = loadJSON('content/news.json');

const allProducts = productsData.products || [];
const categories = categoriesData.categories || [];
const settings = settingsData.settings || {};

// Only published products go to the public site. Sorted by `order`, then kept stable.
const products = allProducts
  .filter((p) => !p.status || p.status === 'published')
  .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

// News posts: published only, newest date first; `order` breaks ties.
const allNews = newsData.news || [];
const news = allNews
  .filter((n) => !n.status || n.status === 'published')
  .sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || '')) ||
    (Number(a.order) || 0) - (Number(b.order) || 0));

// ---- Card renderers (markup copied verbatim from the original static pages) ----

function categoryCard(cat, i) {
  const num = String(i + 1).padStart(2, '0');
  return [
    '          <a class="category-card reveal" href="collection.html#' + esc(cat.slug) + '">',
    '            <div class="photo"><span class="card-num">' + num + '</span><img src="' + esc(cat.image) + '" alt="' + esc(cat.imageAlt) + '" loading="lazy" width="1024" height="1024"></div>',
    '            <h3 class="card-title">' + esc(cat.name) + '</h3>',
    '            <span class="card-meta">' + esc(cat.meta) + '</span>',
    '            <span class="text-link">Explore collection <span class="arrow">→</span></span>',
    '          </a>'
  ].join('\n');
}

function featuredCard(p) {
  return [
    '          <a class="product-card reveal" href="collection.html#' + esc(p.category) + '">',
    '            <div class="photo"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt) + '" loading="lazy" width="1024" height="1024"></div>',
    '            <div class="product-top"><span class="card-meta">' + esc(p.spec) + '</span><span class="product-price">' + esc(p.priceLabel) + '</span></div>',
    '            <h3 class="card-title">' + esc(p.name) + '</h3>',
    '            <p class="product-desc">' + esc(p.description) + '</p>',
    '            <span class="text-link">View mold <span class="arrow">→</span></span>',
    '          </a>'
  ].join('\n');
}

// On collection.html the first card of each category carries the #anchor id.
function productCard(p, anchorSet) {
  const isAnchor = !anchorSet.has(p.category);
  if (isAnchor) anchorSet.add(p.category);
  const idAttr = isAnchor ? ' id="' + esc(p.category) + '"' : '';
  return [
    '          <article class="product-card reveal"' + idAttr + ' data-category="' + esc(p.category) + '">',
    '            <div class="photo"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt) + '" loading="lazy" width="1024" height="1024"></div>',
    '            <div class="product-top"><span class="card-meta">' + esc(p.spec) + '</span><span class="product-price">' + esc(p.priceLabel) + '</span></div>',
    '            <h2 class="card-title">' + esc(p.name) + '</h2>',
    '            <p class="product-desc">' + esc(p.description) + '</p>',
    '            <a class="text-link" href="contact.html">Enquire about this mold <span class="arrow">→</span></a>',
    '          </article>'
  ].join('\n');
}

// ---- Build news.html ----
function newsItem(n, i) {
  const num = String(i + 1).padStart(2, '0');
  const bodyParas = String(n.body || '')
    .split(/\r?\n\s*\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((p) => '      <p>' + esc(p) + '</p>')
    .join('\n');
  const figure = n.image
    ? [
        '      <figure class="news-figure">',
        '        <img src="' + esc(n.image) + '" alt="' + esc(n.imageAlt || n.title) + '" loading="lazy">',
        '        <figcaption>' + esc(n.imageAlt || n.title) + '</figcaption>',
        '      </figure>'
      ].join('\n')
    : '';
  const excerpt = n.excerpt ? '      <p class="news-excerpt">' + esc(n.excerpt) + '</p>\n' : '';
  return [
    '        <article class="news-item reveal" id="' + esc(n.slug || 'news-' + num) + '">',
    '          <div class="news-meta"><span class="news-num">' + num + '</span><span class="card-meta">' + esc(n.date) + '</span></div>',
    '          <h2 class="news-title">' + esc(n.title) + '</h2>',
    excerpt + '          <div class="news-body">',
    bodyParas,
    '          </div>',
    figure,
    '        </article>'
  ].join('\n');
}

function fill(template, token, content) {
  if (!template.includes(token)) {
    throw new Error('Template is missing token ' + token);
  }
  return template.replace(token, content);
}

// ---- Build index.html ----
let index = read('src/index.html');
const categoryHTML = categories.map(categoryCard).join('\n');
const featured = products.filter((p) => p.featured === true);
const featuredHTML = featured.map(featuredCard).join('\n');
index = fill(index, '<!--#CATEGORIES#-->', categoryHTML);
index = fill(index, '<!--#FEATURED#-->', featuredHTML);
write('index.html', index);

// ---- Build collection.html ----
let collection = read('src/collection.html');
const anchors = new Set();
const productsHTML = products.map((p) => productCard(p, anchors)).join('\n');
const note = 'Showing ' + products.length + (products.length === 1 ? ' mold' : ' molds') + ' / all collections';
collection = fill(collection, '<!--#PRODUCTS#-->', productsHTML);
collection = fill(collection, '<!--#RESULT_NOTE#-->', note);
write('collection.html', collection);

// ---- Build news.html ----
let newsPage = read('src/news.html');
const newsHTML = news.map(newsItem).join('\n');
newsPage = fill(newsPage, '<!--#NEWS#-->', newsHTML);
write('news.html', newsPage);

// ---- Report ----
console.log('Build complete.');
console.log('  products:  ' + products.length + ' published / ' + allProducts.length + ' total');
console.log('  featured:  ' + featured.length + ' on home page');
console.log('  categories:' + categories.length + ' rendered');
console.log('  news:      ' + news.length + ' published / ' + allNews.length + ' total');
console.log('  contact:   ' + (settings.contactEmail || '(unset)'));
