# TVSD Power — Complete Web Development Learning Guide
### Based on your own project code. Zero prior knowledge assumed.

---

## TABLE OF CONTENTS

1. How the Whole Project is Structured
2. The Technology Stack — What Each Tool Does
3. How a Web Page Loads — The Full Flow
4. HTML — The Skeleton of Every Page
5. CSS — Making Things Look Good
6. JavaScript & TypeScript — Making Things Work
7. Angular — The Frontend Framework
8. The Backend — Node.js & Express
9. The Database — MongoDB & Mongoose
10. How the Frontend Talks to the Backend (HTTP & APIs)
11. Every Function in the Project — Explained Line by Line
12. Every Operator Used — Explained
13. Complete Data Flow Diagrams
14. Key Concepts Glossary

---

## 1. HOW THE WHOLE PROJECT IS STRUCTURED

Your project has two separate programs that work together:

```
plc-inverter/
├── backend/          ← The SERVER (Node.js) — runs on your computer, port 5000
│   ├── server.js         Main server file — handles all incoming requests
│   ├── config/db.js      Connects to the database
│   ├── models/Product.js Defines what a "Product" looks like in the database
│   └── seed.js           Fills the database with sample products
│
└── frontend/         ← The WEBSITE (Angular) — runs in the browser, port 4200
    └── src/
        ├── index.html        The single HTML page that loads everything
        ├── main.ts           The starting point — boots Angular
        ├── styles.css        Global styles used by every page
        ├── environments/     Config values (API URL, contact info)
        └── app/
            ├── app.component.*      Root component — the container for all others
            ├── app.config.ts        Registers global services
            ├── app.routes.ts        URL routing (currently empty)
            ├── services/
            │   └── product.service.ts   Makes HTTP calls to the backend
            ├── pages/
            │   └── catalog/             The product listing page
            └── components/
                ├── header/              Top navigation bar
                ├── footer/              Bottom info bar
                └── product-detail-modal/ Popup when you click a product
```

**Simple mental model:**
- The BACKEND is a waiter. You ask it for products, it goes to the kitchen (database) and brings them back.
- The FRONTEND is the restaurant itself — what customers see and interact with.
- They talk to each other over HTTP (like sending notes back and forth).


---

## 2. THE TECHNOLOGY STACK — WHAT EACH TOOL DOES

| Technology | What it is | Your project uses it for |
|---|---|---|
| **HTML** | Markup language — defines page structure | Every `.html` file |
| **CSS** | Styling language — colors, layout, fonts | Every `.css` file |
| **TypeScript** | JavaScript with strict types | All `.ts` files in Angular |
| **JavaScript** | Programming language browsers understand | Backend (`server.js`, etc.) |
| **Angular 17** | Frontend framework by Google | Building the entire UI |
| **Node.js** | JavaScript runtime — runs JS outside the browser | The backend server |
| **Express** | Web framework for Node.js | Handling HTTP routes |
| **MongoDB** | Database — stores data as JSON-like documents | Storing products |
| **Mongoose** | Library that makes MongoDB easier to use | Product model, queries |
| **RxJS** | Reactive programming library | Debounced search, HTTP calls |
| **helmet** | Security library for Express | Adding security headers |
| **cors** | Cross-Origin Resource Sharing middleware | Letting the frontend talk to the backend |
| **dotenv** | Loads `.env` files | Reading PORT and MONGO_URI |
| **express-rate-limit** | Limits how many requests one IP can make | Preventing abuse |

---

## 3. HOW A WEB PAGE LOADS — THE FULL FLOW

This is the complete journey from "user opens browser" to "products appear on screen":

```
STEP 1: Browser opens http://localhost:4200
         ↓
STEP 2: Angular serves index.html
         ↓
         index.html contains only: <app-root></app-root>
         Angular replaces that tag with the real app
         ↓
STEP 3: main.ts runs — bootstrapApplication(AppComponent, appConfig)
         This is like turning the ignition key. Angular starts up.
         ↓
STEP 4: AppComponent loads (app.component.html)
         It renders: Header + Catalog + Footer
         ↓
STEP 5: CatalogComponent initialises (ngOnInit runs)
         It calls productService.getCategories() and productService.getProducts()
         ↓
STEP 6: HTTP GET request flies to http://localhost:5000/api/products
         ↓
STEP 7: Express server (server.js) receives the request
         It queries MongoDB for products
         ↓
STEP 8: MongoDB returns product data
         ↓
STEP 9: Express sends JSON back to Angular
         ↓
STEP 10: Angular receives the data, updates the component's `products` array
          ↓
STEP 11: Angular re-renders the HTML — product cards appear on screen
```


---

## 4. HTML — THE SKELETON OF EVERY PAGE

HTML uses **tags** — words in angle brackets — to define structure.

### Basic HTML concepts used in your project

**Tags wrap content:**
```html
<h2>This is a heading</h2>
<p>This is a paragraph</p>
<div>This is a container box</div>
<span>This is inline text</span>
<ul>          ← unordered list
  <li>Item</li>
</ul>
<a href="https://...">This is a link</a>
<img src="photo.png" alt="description" />
<button>Click me</button>
<input type="text" placeholder="Type here" />
<footer>Bottom section</footer>
<header>Top section</header>
<main>Main content</main>
<aside>Sidebar</aside>
<code>monospace text</code>
<strong>Bold text</strong>
<em>Italic text</em>
<dl>            ← definition list (used in specs table)
  <dt>Key</dt>
  <dd>Value</dd>
</dl>
```

**Attributes add extra information to tags:**
```html
<img src="image.png"        ← WHERE the image is
     alt="Product photo"    ← TEXT description (for screen readers)
     loading="lazy"         ← Don't load until user scrolls to it
     class="card-img" />    ← CSS style name to apply

<a href="tel:+1234567"      ← Makes phone dialable on mobile
   target="_blank"          ← Open in new tab
   rel="noopener noreferrer" ← Security: don't share browser info with new tab
   class="btn-orange">
  Call Us
</a>
```

**`class` — connects HTML to CSS:**
```html
<div class="product-card">
```
This tells CSS: "apply the `.product-card` styles to this div".

**`id` — unique identifier for one element:**
```html
<button id="btn-view-abc123">View Details</button>
```

### Your index.html explained:
```html
<!doctype html>                    ← Tells browser: this is HTML5
<html lang="en">                   ← The whole document. lang="en" = English
<head>                             ← Invisible setup info
  <meta charset="utf-8">           ← Support all characters (emojis, etc.)
  <title>TVSD Power – ...</title>  ← Tab title in browser
  <base href="/">                  ← Angular needs this for routing
  <meta name="viewport"            ← Makes mobile layout work correctly
        content="width=device-width, initial-scale=1">
  <meta name="description" ...>   ← Google search description
</head>
<body>                             ← Everything visible goes here
  <app-root></app-root>            ← Angular replaces this with the whole app
</body>
</html>
```


---

## 5. CSS — MAKING THINGS LOOK GOOD

CSS stands for Cascading Style Sheets. It controls how HTML elements look.

### Basic syntax:
```css
selector {
  property: value;
}

/* Example: */
.product-card {
  background: #fff;        ← White background
  border: 1px solid #e8e8e8; ← Thin grey border around the card
  border-radius: 8px;      ← Rounded corners
}
```

### CSS Variables (Custom Properties) — from your styles.css:
Variables let you define a value once and reuse it everywhere.
```css
:root {                        ← :root means "apply to the whole page"
  --orange: #ff6a00;           ← Define a variable named --orange
  --border: #e8e8e8;
}

.btn-orange {
  background: var(--orange);   ← USE the variable — reads #ff6a00
  border: 1px solid var(--border);
}
```
If you change `--orange` in `:root`, every element using `var(--orange)` updates automatically.

### The Box Model — how elements take up space:
Every HTML element is a box with:
```
┌─────────────────────────────┐  ← margin (space outside the box)
│  ┌───────────────────────┐  │  ← border (the visible edge)
│  │  ┌─────────────────┐  │  │  ← padding (space inside before content)
│  │  │    CONTENT      │  │  │
│  │  └─────────────────┘  │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```
`box-sizing: border-box` (set in your styles.css) makes width/height include padding and border — makes layout much easier.

### Flexbox — how your layout works:
Flexbox is a layout system for arranging items in a row or column.
```css
.product-card {
  display: flex;             ← Turn on flexbox
  flex-direction: row;       ← Items go left to right (default)
  gap: 0;                    ← Space between items
  align-items: center;       ← Vertically center items
  justify-content: space-between; ← Push items to opposite ends
}
```
Your product card uses this to put IMAGE | INFO | BUTTONS in a row.

### CSS Grid — used in footer:
```css
.footer-inner {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1.2fr; ← 4 columns, different widths
  gap: 32px;                                 ← Space between columns
}
```
`fr` = fraction of available space. `2fr 1fr` = first column is twice as wide.

### Position — controlling where elements sit:
```css
position: static;    ← Default. Follows normal document flow.
position: relative;  ← Stays in flow, but you can offset it with top/left/right/bottom.
position: absolute;  ← Removed from flow, positioned relative to nearest
                        positioned parent.
position: fixed;     ← Stays in same place even when you scroll.
                        Used for the modal overlay and sticky header.
position: sticky;    ← Behaves like relative until you scroll past it,
                        then sticks. Used for your header (.top-bar).
```

### CSS Animations — how your spinner and fade work:
```css
@keyframes spin {              ← Define an animation called "spin"
  to { transform: rotate(360deg); }  ← At end: rotate fully around
}

.spinner {
  animation: spin 0.8s linear infinite;
  /*         name  duration  timing  repeat */
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(8px); }  ← Start: invisible, 8px down
  to   { opacity: 1; transform: translateY(0); }    ← End: visible, normal position
}
.fade-up { animation: fadeUp 0.25s ease forwards; }
```

### Responsive Design — @media queries:
```css
@media (max-width: 640px) {
  /* These styles ONLY apply when screen is 640px wide or less (phones) */
  .product-card { flex-direction: column; }
  .sidebar { display: none; }
}
```

### Pseudo-classes — styling based on state:
```css
.btn-orange:hover  { background: #e55b00; }    ← When mouse is over it
.filter-tab:active { transform: scale(0.98); } ← When being clicked
.search-input:focus { border-color: orange; }  ← When user is typing in it
.spec-row:nth-child(even) { background: #fafafa; } ← Every second row
.spec-row:last-child { border-bottom: none; }  ← The final row only
```


---

## 6. JAVASCRIPT & TYPESCRIPT — MAKING THINGS WORK

### JavaScript vs TypeScript
JavaScript is the language. TypeScript is JavaScript with **types** added.
```typescript
// JavaScript — no types, anything goes:
let name = "Siemens";
let count = 6;

// TypeScript — strict types, catches mistakes:
let name: string = "Siemens";
let count: number = 6;
let active: boolean = true;
```
TypeScript catches bugs before the code even runs.

### Variables:
```typescript
const PORT = 5000;        ← const: value NEVER changes
let searchTerm = '';      ← let: value CAN change
var oldStyle = true;      ← var: old way, avoid using it
```

### Data Types:
```typescript
string:   "hello"  'world'  `template ${variable}`
number:   42  3.14  -7
boolean:  true  false
null:     null      ← intentionally empty
undefined: undefined ← not yet set
array:    ['PLC', 'Inverter', 'Display']
object:   { name: 'Siemens', category: 'PLC' }
```

### Interfaces — TypeScript blueprints:
From `product.service.ts`:
```typescript
export interface Product {
  _id: string;           ← Every Product MUST have an _id that is a string
  name: string;
  category: 'PLC' | 'Inverter' | 'Display';  ← Only these 3 values allowed
  brand: string;
  modelNumber: string;
  description: string;
  specs: { [key: string]: string };  ← An object with string keys & values
  imageUrl: string;
  featured: boolean;
  createdAt: string;
}
```
An interface says "anything called a Product must have ALL these fields".

### Functions:
```typescript
// Regular function:
function add(a: number, b: number): number {
  return a + b;
}

// Arrow function (shorter syntax):
const add = (a: number, b: number): number => a + b;

// Async function (used for database calls):
const connectDB = async () => {
  const conn = await mongoose.connect(uri); // wait for connection
};
```

### `async` / `await` — handling slow operations:
Network calls and database queries take time. `async/await` lets you wait for them without freezing everything.
```javascript
// Without async/await — confusing:
mongoose.connect(uri).then(conn => {
  console.log('Connected');
}).catch(err => {
  console.error(err);
});

// With async/await — reads like normal code:
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(uri);  ← WAIT here until connected
    console.log('Connected');
  } catch (error) {
    console.error(error);  ← If anything goes wrong, jump here
  }
};
```

### Operators used in your project:

**Arithmetic:**
```javascript
+  -  *  /       // add, subtract, multiply, divide
%                // remainder: 10 % 3 = 1
Math.min(a, b)   // returns the smaller number
parseInt("50")   // converts "50" (string) to 50 (number)
```

**Comparison:**
```javascript
===   // strictly equal (same value AND type): "5" === 5 is FALSE
!==   // strictly not equal
>     // greater than
<     // less than
>=    // greater than or equal
<=    // less than or equal
```

**Logical:**
```javascript
&&    // AND: true && true = true
||    // OR:  true || false = true
!     // NOT: !true = false
```

**Nullish / Optional chaining:**
```javascript
process.env.PORT || 5000
// If PORT is undefined/null/falsy → use 5000

closeBtn?.focus()
// The ?. means: if closeBtn exists, call .focus()
// If closeBtn is null, do nothing (no crash)

this.product?.modelNumber
// If product exists, get modelNumber. If product is null, return undefined.
```

**Spread operator `...`:**
```javascript
const updated = { ...product, imageUrl: newUrl };
// Creates a NEW object with all of product's properties,
// but imageUrl is replaced with newUrl.
```

**Template literals (backtick strings):**
```javascript
const url = `https://wa.me/${phoneNumber}?text=${message}`;
// The ${} inserts variable values directly into the string.
```

**Ternary operator — one-line if/else:**
```javascript
totalCount !== 1 ? 's' : ''
// If count is not 1 → return 's' (plural)
// If count IS 1    → return '' (singular)
// Reads as: condition ? valueIfTrue : valueIfFalse
```

**Destructuring:**
```javascript
const { category, search, featured } = req.query;
// Same as:
const category = req.query.category;
const search   = req.query.search;
const featured = req.query.featured;

// Array destructuring:
const [products, total] = await Promise.all([...]);
// products = first result, total = second result
```


---

## 7. ANGULAR — THE FRONTEND FRAMEWORK

Angular organises your UI into **Components**. Each component is a small, self-contained piece of the page.

### What is a Component?
A component = 3 files working together:
```
header.component.ts    ← The brains (TypeScript logic)
header.component.html  ← The face (HTML template)
header.component.css   ← The clothes (CSS styles)
```

### The `@Component` decorator — from `header.component.ts`:
```typescript
@Component({
  selector: 'app-header',         ← The HTML tag name: <app-header></app-header>
  standalone: true,               ← This component manages its own imports
  imports: [CommonModule],        ← What Angular features this component needs
  templateUrl: './header.component.html',  ← Which HTML file to use
  styleUrls: ['./header.component.css']    ← Which CSS file to use
})
export class HeaderComponent {
  // properties and methods go here
}
```

### Angular Template Syntax — special HTML powers:

**`{{ }}` — Interpolation (show a variable's value):**
```html
<span>{{ phoneNumber }}</span>
<!-- Displays the value of the phoneNumber property from the .ts file -->
```

**`[property]` — Property Binding (set HTML attributes dynamically):**
```html
<a [href]="'tel:' + phoneNumber">Call</a>
<!-- The href is calculated from TypeScript, not hardcoded -->

<img [src]="product.imageUrl" [alt]="product.name" />

[class.active]="selectedCategory === cat"
<!-- Adds the 'active' CSS class ONLY when the condition is true -->

[attr.aria-label]="'View details for ' + product.name"
<!-- Sets the aria-label HTML attribute -->
```

**`(event)` — Event Binding (respond to user actions):**
```html
<button (click)="onClose()">Close</button>
<!-- When clicked, call the onClose() method in the .ts file -->

<input (input)="onSearchChange()" />
<!-- Every time the user types, call onSearchChange() -->

(click)="$event.stopPropagation()"
<!-- $event is the actual browser event. stopPropagation() prevents
     the click from "bubbling up" to parent elements -->
```

**`[(ngModel)]` — Two-way Binding:**
```html
<input [(ngModel)]="searchTerm" />
<!-- When user types, searchTerm in TypeScript updates automatically.
     When searchTerm changes in TypeScript, the input shows the new value.
     It's a two-way street: UI ↔ TypeScript -->
```

**`@if` — Conditional rendering (Angular 17 new syntax):**
```html
@if (loading) {
  <div class="spinner"></div>
}
<!-- Only shows the spinner div when loading is true -->

@if (product.imageUrl) {
  <img [src]="product.imageUrl" />
} @else {
  <div>📦</div>
}
<!-- Shows image if it exists, placeholder emoji if not -->
```

**`@for` — Loops (Angular 17 new syntax):**
```html
@for (product of products; track product._id) {
  <li class="product-card">{{ product.name }}</li>
}
<!-- Creates one <li> for EACH product in the products array.
     track product._id tells Angular which item is which for
     efficient updates. -->

@for (cat of categories; track cat) {
  <!-- cat is each value: 'All', 'PLC', 'Inverter', 'Display' -->
}

@for (spec of product.specs | keyvalue; track spec.key; let i = $index) {
  @if (i < 4) { ... }
  <!-- i = current index (0, 1, 2, 3...)
       $index is Angular's built-in loop counter
       Only show first 4 specs -->
}
```

**`|` Pipe — transform data in templates:**
```html
product.specs | keyvalue
<!-- keyvalue is a built-in Angular pipe that converts an object
     like { "Power": "1.5kW", "Voltage": "380V" }
     into an array: [{ key: "Power", value: "1.5kW" }, ...] 
     so @for can loop over it -->
```

### Lifecycle Hooks — methods Angular calls at specific moments:

```typescript
ngOnInit(): void { }
// Called ONCE when the component is first created and ready.
// Use it to: load data, set up subscriptions.
// Your CatalogComponent uses this to fetch products.

ngAfterViewInit(): void { }
// Called ONCE after Angular has built the HTML.
// The DOM (page elements) now exist and can be accessed.
// Your modal uses this to move keyboard focus to the close button.

ngOnDestroy(): void { }
// Called ONCE just before the component is removed from the page.
// Use it to: cancel subscriptions, clean up.
// Your modal restores scroll and returns keyboard focus here.
```

### `@Input` and `@Output` — communicating between components:

**`@Input` — parent passes data DOWN to child:**
```typescript
// In product-detail-modal.component.ts:
@Input() product!: Product;
// The ! means "I promise this will always be set before use"

// In app.component.html (the parent):
<app-product-detail-modal [product]="selectedProduct">
// [product] = passes the selectedProduct variable into the modal
```

**`@Output` + `EventEmitter` — child sends events UP to parent:**
```typescript
// In catalog.component.ts:
@Output() viewProduct = new EventEmitter<Product>();

// When user clicks "View Details":
this.viewProduct.emit(product);
// This fires an event, sending the product up to the parent.

// In app.component.html (the parent):
<app-catalog (viewProduct)="selectedProduct = $event">
// When viewProduct fires, set selectedProduct to whatever was emitted ($event)
```

### `@HostListener` — listening to browser events:
```typescript
@HostListener('document:keydown.escape')
onEscape(): void {
  this.onClose();
}
// Listens to the ENTIRE document for the Escape key being pressed.
// When it detects it, calls onClose().
// This is how pressing Escape closes the modal.
```

### Services — shared logic:
```typescript
@Injectable({
  providedIn: 'root'  // ← Creates ONE instance shared across ALL components
})
export class ProductService { }
```
A service is a class that holds logic used by multiple components. Your `ProductService` handles all HTTP calls — the catalog and modal both use it.

### Dependency Injection:
```typescript
constructor(private productService: ProductService) {}
```
Angular sees `ProductService` in the constructor and **automatically provides** the service instance. You don't create it with `new ProductService()`. Angular manages it.

Modern style used in the modal:
```typescript
private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
// inject() is the newer alternative to constructor injection.
```


---

## 8. THE BACKEND — NODE.JS & EXPRESS

### What is a server?
A server is a program that waits for requests and sends back responses. Like a restaurant waiting for orders.

### `server.js` — explained section by section:

**Imports:**
```javascript
import express from 'express';
// express: web framework — makes building servers easy

import cors from 'cors';
// cors: allows the Angular app (port 4200) to call this server (port 5000)
// Browsers block this by default for security. CORS turns that restriction off.

import dotenv from 'dotenv';
// dotenv: reads a .env file and puts values into process.env
// So process.env.PORT reads from the .env file

import helmet from 'helmet';
// helmet: adds security headers to every response
// Protects against common web attacks (XSS, clickjacking, etc.)

import rateLimit from 'express-rate-limit';
// Limits each IP to 100 requests per 15 minutes
// Prevents bots from hammering your server

import mongoose from 'mongoose';
// mongoose: the library for talking to MongoDB

import path from 'path';
import { fileURLToPath } from 'url';
// These two work together to find the current file's directory
// Needed for serving images as static files
```

**Setting up the app:**
```javascript
dotenv.config();   // Load .env file values into process.env
connectDB();       // Connect to MongoDB (defined in config/db.js)
const app = express();   // Create the Express application
```

**Middleware — code that runs on EVERY request:**
```javascript
app.use(helmet(...));           // Add security headers
app.use(cors({ origin: ... })); // Allow frontend to connect
app.use(express.json({ limit: '10kb' })); // Parse JSON body, max 10KB
app.use('/api/', apiLimiter);   // Apply rate limiting to all /api/ routes
app.use('/images', express.static(...)); // Serve image files
```
`app.use()` registers middleware. It runs IN ORDER for every incoming request.

**Routes — defining what happens at each URL:**
```javascript
app.get('/api/products', async (req, res) => { ... });
//      ↑ URL pattern     ↑ async function called when this URL is hit
//  req = the incoming request (has query params, body, headers)
//  res = the outgoing response (you use it to send data back)
```

**HTTP methods:**
```
GET    → Read data    (your API only uses GET)
POST   → Create data
PUT    → Update data
DELETE → Delete data
```

**Sending responses:**
```javascript
res.json({ status: 'ok' });          // Send JSON data, status 200 (OK)
res.status(404).json({ message: 'Not found' });  // Send 404 error
res.status(500).json({ message: 'Server error' }); // Send 500 error
```

**Starting the server:**
```javascript
const PORT = process.env.PORT || 5000;
// Read PORT from environment, or default to 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
// app.listen() starts the server and waits for connections
```

### Route handlers explained:

**Health check — `GET /api/health`:**
```javascript
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// _req: underscore means "I don't use this parameter"
// new Date().toISOString(): current time as a standard string
// Returns: { "status": "ok", "timestamp": "2025-06-23T..." }
```

**Categories — `GET /api/categories`:**
```javascript
app.get('/api/categories', async (_req, res) => {
  try {
    const categories = await Product.distinct('category');
    // distinct() finds all unique values for 'category' in the database
    // Returns: ['Display', 'Inverter', 'PLC']

    res.json(['All', ...categories.sort()]);
    // ...categories spreads the array items
    // .sort() alphabetically sorts them
    // Result: ['All', 'Display', 'Inverter', 'PLC']
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});
```

**Products list — `GET /api/products`:**
```javascript
const { category, search, featured, limit, skip } = req.query;
// req.query holds URL parameters: /api/products?category=PLC&search=siemens
// Destructuring pulls out the values in one line

const query = {};
// Start with an empty MongoDB query (will match everything)

if (category && category !== 'All') {
  query.category = category;
  // Add category filter: { category: 'PLC' }
}

const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Regular expression that escapes special characters in the search term
// Why? If user types "C++" the + would break the regex search
// '\\$&' means: replace the special char with a backslash + the char itself

query.$or = [
  { name: { $regex: escapedSearch, $options: 'i' } },
  { brand: { $regex: escapedSearch, $options: 'i' } },
  ...
];
// $or: match if ANY of these conditions is true
// $regex: search using a pattern
// $options: 'i' means case-insensitive (finds "Siemens" when you type "siemens")

const [products, total] = await Promise.all([
  Product.find(query).sort({ featured: -1, createdAt: -1 }).limit(50).skip(0),
  Product.countDocuments(query)
]);
// Promise.all() runs BOTH database queries at the SAME TIME (faster)
// .sort({ featured: -1 }) → featured items first (-1 = descending)
// .limit(50) → return at most 50 products
// .skip(0) → start from the beginning (for pagination)
// countDocuments → count how many total match (for "6 products found")
```


---

## 9. THE DATABASE — MONGODB & MONGOOSE

### What is MongoDB?
MongoDB stores data as **documents** (like JSON objects), not as rows in a table. A collection of documents is like a table.

```
SQL (traditional):            MongoDB:
TABLE: products               COLLECTION: products
| id | name   | category |    { _id: "...", name: "Siemens PLC", category: "PLC" }
|----|--------|---------|    { _id: "...", name: "ABB Drive",   category: "Inverter" }
| 1  | Siemens| PLC     |
```

### The Product Model — `models/Product.js`:
```javascript
const productSchema = new mongoose.Schema({
  name: {
    type: String,      ← Must be text
    required: true,    ← Cannot save without this field
    trim: true         ← Automatically removes leading/trailing spaces
  },
  category: {
    type: String,
    required: true,
    enum: ['PLC', 'Inverter', 'Display'],  ← Only these 3 values are valid
  },
  modelNumber: {
    type: String,
    required: true,
    unique: true,      ← No two products can have the same model number
  },
  specs: {
    type: Map,         ← A flexible key-value store
    of: String         ← Each value is a string
    // Stores: { "Power": "1.5kW", "Voltage": "380V", ... }
  },
  featured: {
    type: Boolean,
    default: false     ← If not specified, defaults to false
  },
  createdAt: {
    type: Date,
    default: Date.now  ← Automatically set to the current time when created
  }
});

const Product = mongoose.model('Product', productSchema);
// Creates a model class. Product.find(), Product.findById(), etc. all come from this.
export default Product;
```

### Common Mongoose operations:
```javascript
Product.find({})               // Find ALL products
Product.find({ category: 'PLC' })  // Find products where category = 'PLC'
Product.findById('abc123')     // Find by MongoDB _id
Product.distinct('category')   // Find all unique category values
Product.countDocuments({})     // Count how many products exist
Product.deleteMany({})         // Delete ALL products (used in seed.js)
Product.insertMany([...])      // Insert multiple products at once
```

### The seed script — `seed.js`:
This script fills your database with sample products for testing.
```javascript
const seedDB = async () => {
  await connectDB();            // Connect to database first
  await Product.deleteMany({}); // Wipe existing data
  await Product.insertMany(seedProducts);  // Insert 6 sample products
  process.exit(0);              // Exit the script successfully (0 = success)
  // process.exit(1) = exit with an error
};
seedDB();  // Run it immediately when you execute: node seed.js
```

---

## 10. HOW THE FRONTEND TALKS TO THE BACKEND (HTTP & APIs)

### What is an API?
API = Application Programming Interface. It's a set of URLs your backend exposes so others (your Angular app) can request data.

Your API endpoints:
```
GET http://localhost:5000/api/health           → Check if server is running
GET http://localhost:5000/api/categories       → Get ['All', 'PLC', 'Inverter', 'Display']
GET http://localhost:5000/api/products         → Get all products
GET http://localhost:5000/api/products?category=PLC        → Filter by category
GET http://localhost:5000/api/products?search=siemens      → Search
GET http://localhost:5000/api/products/abc123  → Get one specific product
```

### The ProductService — `product.service.ts`:
```typescript
private apiUrl = `${environment.apiUrl}/api/products`;
// environment.apiUrl = 'http://localhost:5000'
// So apiUrl = 'http://localhost:5000/api/products'

constructor(private http: HttpClient) {}
// HttpClient is Angular's built-in HTTP tool, injected automatically

getProducts(filters: ProductFilters = {}): Observable<ProductsResponse> {
  let params = new HttpParams();
  // HttpParams builds the query string: ?category=PLC&search=siemens

  if (filters.category && filters.category !== 'All') {
    params = params.set('category', filters.category);
    // Note: HttpParams is IMMUTABLE — .set() returns a NEW params object
    // That's why we do: params = params.set(...) not just params.set(...)
  }

  return this.http.get<ProductsResponse>(this.apiUrl, { params });
  // Makes an HTTP GET request
  // <ProductsResponse> tells TypeScript what shape the response will have
  // Returns an Observable (explained below)
}
```

### What is an Observable? (RxJS)
An Observable is like a stream. It doesn't fetch data immediately — it's a "recipe" for fetching data. When you **subscribe** to it, the fetch actually happens.

```
Observable = a promise that can emit multiple values over time
```

```typescript
// The Observable is like a pizza order form.
// Filling out the form doesn't make the pizza yet.
const order = pizzaService.orderPizza('Margherita');

// Subscribing is like SUBMITTING the order.
order.subscribe({
  next: (pizza) => { /* Pizza arrived! Do something with it */ },
  error: (err)  => { /* Something went wrong */ },
  complete: ()  => { /* Order is done */ }
});
```

### RxJS Operators used in the search — from `catalog.component.ts`:

```typescript
private searchSubject = new Subject<void>();
// Subject: an Observable you can manually "push" values into
// void means it emits nothing (just a signal: "go fetch!")

this.searchSubject.pipe(
  debounceTime(300),
  // Wait 300ms after the LAST emission before doing anything.
  // If user types "Siemens" (7 keystrokes), only fires ONCE
  // 300ms after the last letter. Without this, you'd make 7 API calls.

  distinctUntilChanged(),
  // Only emit if the value is DIFFERENT from last time.
  // Prevents re-fetching if the search term didn't actually change.

  switchMap((): ReturnType<...> => {
    // For EACH emission from the subject, make a new HTTP call.
    // "switch" means: if a new request comes in before the old one finishes,
    // CANCEL the old one and start fresh. Prevents stale results.
    return this.productService.getProducts({ ... });
  })
)
.subscribe({
  next: (response) => { this.products = response.products; },
  error: (err) => { this.error = 'Could not load products.'; }
});
```

**Flow of search:**
```
User types "S" → triggerFetch() → searchSubject.next()
                                         ↓
                              debounceTime(300) starts timer
User types "Si" → searchSubject.next() → timer restarts
User types "Sie" → searchSubject.next() → timer restarts
...300ms passes with no new typing...
                                         ↓
                           distinctUntilChanged() checks: new value?
                                         ↓
                                   switchMap() fires
                                         ↓
                       productService.getProducts({ search: 'Sie' })
                                         ↓
                               HTTP GET /api/products?search=Sie
                                         ↓
                              subscribe next() updates this.products
                                         ↓
                              Angular re-renders the product list
```

### Subscription management:
```typescript
private subscriptions = new Subscription();
// A "bag" to hold subscriptions

this.subscriptions.add(searchSub);
// Add the subscription to the bag

ngOnDestroy(): void {
  this.subscriptions.unsubscribe();
  // When the component is destroyed, cancel ALL subscriptions.
  // Without this: memory leak. The subscription keeps running even
  // after the component is gone.
}
```

### resolveImageUrl:
```typescript
resolveImageUrl(imageUrl: string): string {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http')) return imageUrl;
  return `${environment.apiUrl}${imageUrl}`;
}
// Database stores: '/images/plc_siemens.png'
// Frontend needs: 'http://localhost:5000/images/plc_siemens.png'
// This function adds the server prefix to relative paths.
```


---

## 11. EVERY FUNCTION IN THE PROJECT — EXPLAINED

### `config/db.js` — connectDB()
```javascript
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/industrial_db'
    );
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);  // Exit with error code 1 = failure
  }
};
```
**What it does:** Connects to MongoDB. If the connection fails, the entire server shuts down (no point running without a database).
**When it runs:** Once, at the top of `server.js`.

---

### `server.js` — isValidObjectId(id)
```javascript
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}
```
**What it does:** Checks if a string is a valid MongoDB ID format (24 hex characters like `507f1f77bcf86cd799439011`).
**Why it exists:** If someone calls `/api/products/not-an-id`, it would crash. This returns `false` so we can send a 400 error instead.

---

### `seed.js` — seedDB()
```javascript
const seedDB = async () => {
  await connectDB();
  await Product.deleteMany({});       // Clear old data
  await Product.insertMany(seedProducts);  // Add fresh data
  process.exit(0);
};
```
**What it does:** Resets the database to 6 sample products.
**When to run:** Once manually: `npm run seed`.

---

### `product.service.ts` — getProducts(filters)
**What it does:** Builds a URL with query parameters and makes an HTTP GET request to the backend.
**Returns:** Observable — subscribe to get the actual data.

---

### `product.service.ts` — getCategories()
```typescript
getCategories(): Observable<string[]> {
  return this.http.get<string[]>(`${environment.apiUrl}/api/categories`);
}
```
**What it does:** Fetches `['All', 'Display', 'Inverter', 'PLC']` from the backend.
**Used by:** CatalogComponent to populate the category tabs.

---

### `product.service.ts` — getProductById(id)
**What it does:** Fetches a single product by its ID.
**Note:** Currently defined but not called — the modal receives the full product object passed from the catalog via `@Input`.

---

### `product.service.ts` — resolveImageUrl(imageUrl)
**What it does:** Converts `/images/plc.png` → `http://localhost:5000/images/plc.png`.

---

### `catalog.component.ts` — ngOnInit()
```
1. Calls getCategories() → populates the category filter tabs
2. Sets up the debounced search subscription (the pipe chain)
3. Calls triggerFetch() → loads all products immediately
```

---

### `catalog.component.ts` — triggerFetch()
```typescript
triggerFetch(): void { this.searchSubject.next(); }
```
**What it does:** Pushes a signal into the Subject. This triggers the debounce → HTTP call chain.
**Called by:** Every method that changes filters (onSearchChange, selectCategory, etc.)

---

### `catalog.component.ts` — onSearchChange()
**What it does:** Called every time the user types in the search box. Triggers a fetch (with debounce so it waits for typing to stop).

---

### `catalog.component.ts` — clearSearch()
```typescript
clearSearch(): void { this.searchTerm = ''; this.triggerFetch(); }
```
**What it does:** Clears the search box and immediately reloads all products.

---

### `catalog.component.ts` — selectCategory(category)
```typescript
selectCategory(category: string): void {
  this.selectedCategory = category;
  this.triggerFetch();
}
```
**What it does:** Changes the active category filter and refetches.

---

### `catalog.component.ts` — resetFilters()
**What it does:** Resets both category to 'All' and search to empty, then refetches.

---

### `catalog.component.ts` — openProductDetail(product)
```typescript
openProductDetail(product: Product): void {
  this.viewProduct.emit(product);
}
```
**What it does:** Fires the `viewProduct` event, passing the clicked product to the parent (AppComponent), which stores it in `selectedProduct`. This causes the modal to appear.

---

### `catalog.component.ts` — getWhatsappUrl(product)
**What it does:** Builds a WhatsApp link pre-filled with the product's details. When clicked, opens WhatsApp with a message ready to send.

---

### `product-detail-modal.component.ts` — ngOnInit()
```typescript
document.body.style.overflow = 'hidden';
// Prevents the page behind the modal from scrolling while modal is open.
this.previousFocus = document.activeElement as HTMLElement;
// Remembers which button was focused BEFORE the modal opened.
```

---

### `product-detail-modal.component.ts` — ngAfterViewInit()
```typescript
const closeBtn = this.el.nativeElement.querySelector<HTMLElement>('.close-btn');
closeBtn?.focus();
// el.nativeElement = the actual DOM element of this component
// querySelector finds the first element matching '.close-btn'
// .focus() moves keyboard focus to it
// This makes the modal accessible for keyboard/screen reader users
```

---

### `product-detail-modal.component.ts` — ngOnDestroy()
```typescript
document.body.style.overflow = '';   // Restore page scrolling
this.previousFocus?.focus();          // Return focus to where it was before modal
```

---

### `product-detail-modal.component.ts` — onEscape() / @HostListener
```typescript
@HostListener('document:keydown.escape')
onEscape(): void { this.onClose(); }
// Listens to the document (entire page) for Escape key
// When Escape is pressed, closes the modal
```

---

### `product-detail-modal.component.ts` — get whatsappUrl()
`get` makes this a **computed property** (getter). It's called like a property (`this.whatsappUrl`) but runs like a function every time it's accessed.
Builds a pre-filled WhatsApp message with the product name, brand and model number.

---

### `product-detail-modal.component.ts` — get emailUrl()
Builds a `mailto:` link with pre-filled subject and body. When clicked, opens the user's email client.

---

### `product-detail-modal.component.ts` — onClose()
```typescript
onClose(): void { this.close.emit(); }
// Emits the 'close' event to the parent (AppComponent).
// Parent responds by setting selectedProduct = null,
// which causes the modal to disappear.
```

---

### `product-detail-modal.component.ts` — copyModelNumber()
```typescript
navigator.clipboard.writeText(this.product.modelNumber)
  .then(() => { /* success — CSS handles visual feedback */ })
  .catch(() => { /* clipboard not available — silently ignore */ });
// navigator.clipboard is a browser API for accessing the clipboard
// .writeText() copies text
// .then()/.catch() handle success/failure
```

---

### `footer.component.ts` — constructor properties
```typescript
readonly currentYear = new Date().getFullYear();
// new Date() = current date and time
// .getFullYear() = just the year number (e.g. 2025)
// readonly = can never be changed after set
```


---

## 12. COMPLETE DATA FLOW DIAGRAMS

### Flow 1: Page first opens
```
Browser opens localhost:4200
        ↓
  Angular loads index.html
        ↓
  main.ts: bootstrapApplication(AppComponent, appConfig)
        ↓
  AppComponent renders:
    ├── <app-header>   → HeaderComponent loads, reads environment.ts for phone/WhatsApp
    ├── <app-catalog>  → CatalogComponent ngOnInit() fires
    │       ↓
    │   productService.getCategories()
    │       ↓ HTTP GET localhost:5000/api/categories
    │       ↓ MongoDB: Product.distinct('category')
    │       ↓ Returns ['All', 'Display', 'Inverter', 'PLC']
    │       ↓ categories array updated → Angular re-renders filter tabs
    │
    │   triggerFetch() → searchSubject.next()
    │       ↓ debounceTime(300ms)
    │       ↓ switchMap → productService.getProducts({})
    │       ↓ HTTP GET localhost:5000/api/products
    │       ↓ MongoDB: Product.find({}).sort({featured:-1, createdAt:-1})
    │       ↓ Returns { total: 6, products: [...] }
    │       ↓ this.products updated → Angular re-renders product cards
    │
    └── <app-footer>   → FooterComponent loads, reads environment.ts
```

### Flow 2: User searches for "siemens"
```
User types "s"     → onSearchChange() → searchSubject.next() → debounce starts
User types "si"    → onSearchChange() → searchSubject.next() → debounce resets
User types "sie"   → onSearchChange() → searchSubject.next() → debounce resets
User types "sieme" → debounce resets
...300ms of silence...
        ↓
distinctUntilChanged() checks: is "sieme" different from last search? YES
        ↓
switchMap fires → productService.getProducts({ search: 'sieme' })
        ↓
HTTP GET localhost:5000/api/products?search=sieme
        ↓
server.js: escape special chars in search term
        ↓
MongoDB query: { $or: [
  { name: { $regex: 'sieme', $options: 'i' } },
  { brand: { $regex: 'sieme', $options: 'i' } },
  { modelNumber: { $regex: 'sieme', $options: 'i' } },
  { description: { $regex: 'sieme', $options: 'i' } }
]}
        ↓
Finds: SIMATIC S7-1200, SIMATIC HMI KTP700 (both have "Siemens" as brand)
        ↓
Returns { total: 2, products: [...] }
        ↓
this.products = 2 products, this.totalCount = 2
        ↓
Angular re-renders: shows 2 cards, "2 products found for sieme"
```

### Flow 3: User clicks "View Details"
```
User clicks "View Details" button on a product card
        ↓
(click)="openProductDetail(product)"
        ↓
openProductDetail(product: Product) runs
        ↓
this.viewProduct.emit(product)
        ↓
Event travels UP to AppComponent (the parent)
        ↓
(viewProduct)="selectedProduct = $event"
        ↓
selectedProduct is now the product object (was null before)
        ↓
@if (selectedProduct) { <app-product-detail-modal ... /> }
        ↓
Angular now renders the modal component
        ↓
ProductDetailModalComponent is created:
  → ngOnInit(): body scroll locked, previous focus saved
  → ngAfterViewInit(): focus moved to close button
  → [product]="selectedProduct" passes product data in
  → Modal HTML renders with product name, specs, contact buttons
```

### Flow 4: User closes modal
```
User presses Escape key (OR clicks X button OR clicks backdrop)
        ↓
[Escape key]:  @HostListener fires onEscape() → onClose()
[X button]:    (click)="onClose()"
[Backdrop]:    (click)="onClose()" on .modal-overlay div
               BUT (click)="$event.stopPropagation()" on .dialog
               prevents clicks INSIDE from closing it
        ↓
onClose(): this.close.emit()
        ↓
Event travels UP to AppComponent
        ↓
(close)="selectedProduct = null"
        ↓
selectedProduct = null
        ↓
@if (selectedProduct) → false → Angular removes modal from DOM
        ↓
ngOnDestroy() runs:
  → document.body.style.overflow = '' (scrolling restored)
  → previousFocus?.focus() (keyboard focus returned to the "View Details" button)
```

### Flow 5: User filters by category "PLC"
```
User clicks "PLCs" tab
        ↓
(click)="selectCategory('PLC')"
        ↓
selectCategory('PLC'):
  this.selectedCategory = 'PLC'
  this.triggerFetch()
        ↓
searchSubject.next()
        ↓
debounceTime(300ms) — but since category click is intentional,
it's fine to wait 300ms
        ↓
productService.getProducts({ category: 'PLC', search: '' })
        ↓
HTTP GET localhost:5000/api/products?category=PLC
        ↓
server.js validates: 'PLC' is in ['PLC', 'Inverter', 'Display'] ✓
        ↓
MongoDB: Product.find({ category: 'PLC' })
        ↓
Returns 2 PLC products
        ↓
Angular re-renders with 2 cards, "PLCs" tab shows active orange underline
```

---

## 13. ENVIRONMENT & CONFIGURATION

### `environment.ts` — centralised config:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000',    ← All services use this, not hardcoded URLs
  contact: {
    phone: '+49 89 1234 5678',
    whatsappNumber: '498912345678',
    email: 'sales@nexuspower.de',
    officeAddress: 'Gewerbepark Nord 14, 80333 Munich, Germany',
    businessHours: 'Mon - Fri: 8:00 – 17:00 CET'
  }
};
```
**Why this is good:** Change the phone number in ONE place and it updates in the header, footer, and modal. No hunting through every file.

**For production:** `environment.prod.ts` replaces `environment.ts` automatically when you run `ng build` (configured in `angular.json`).

### `app.config.ts` — registering global services:
```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),    ← Enables URL routing
    provideHttpClient()       ← Enables HTTP calls (required for ProductService)
  ]
};
```
`provideHttpClient()` makes `HttpClient` available throughout the app via injection.


---

## 14. KEY CONCEPTS GLOSSARY

| Term | Plain English Explanation |
|---|---|
| **API** | A set of URLs your server exposes so apps can request data |
| **async/await** | Tools for waiting on slow operations (database, network) without freezing |
| **Bootstrap** (Angular) | The startup process — booting up the Angular app |
| **Component** | A reusable piece of UI with its own HTML, CSS, and TypeScript |
| **CORS** | Browser security rule that blocks cross-origin requests; your server uses CORS middleware to allow Angular to connect |
| **CSS Custom Property** | A variable in CSS: `--orange: #ff6a00`, used with `var(--orange)` |
| **Decorator** | The `@Component`, `@Input`, `@Output`, etc. annotations that configure classes |
| **Dependency Injection** | Angular automatically provides services to components — you don't create them manually |
| **Destructuring** | Pulling multiple values out of an object in one line: `const { a, b } = obj` |
| **Emit** | Sending an event from a child component up to a parent |
| **encodeURIComponent** | Converts text to URL-safe format: spaces become `%20`, `&` becomes `%26` |
| **EventEmitter** | Angular tool for child→parent communication via `@Output()` |
| **Flexbox** | CSS layout system for arranging items in rows or columns |
| **GET request** | HTTP request to READ data from a server |
| **Grid** | CSS layout system for 2-dimensional row+column layouts |
| **HttpClient** | Angular's built-in tool for making HTTP requests |
| **HttpParams** | Builds URL query strings: `?category=PLC&search=siemens` |
| **inject()** | Modern Angular function to get a service without constructor |
| **Interface** | TypeScript blueprint: defines what properties an object must have |
| **JSON** | JavaScript Object Notation: the format used to exchange data between frontend and backend |
| **Lifecycle Hook** | Method Angular calls at specific moments: `ngOnInit`, `ngOnDestroy`, etc. |
| **Middleware** | Express function that runs on every request before it reaches a route handler |
| **Model** (Mongoose) | A class that represents a database collection and its data shape |
| **MongoDB** | Database that stores JSON-like documents instead of tables |
| **Observable** | An RxJS stream of values over time. Subscribe to receive them. |
| **Operator** (RxJS) | A function that transforms an Observable: `debounceTime`, `switchMap`, etc. |
| **Optional chaining (?.)** | Safely access properties: `obj?.prop` returns `undefined` if obj is null |
| **pipe()** | Chains RxJS operators together |
| **Promise** | A JavaScript object representing an eventual result of an async operation |
| **readonly** | TypeScript modifier: value is set once and never changes |
| **regex** | Regular Expression — a pattern for matching text |
| **REST** | Representational State Transfer — a style for designing APIs using HTTP methods |
| **RxJS** | Reactive Extensions for JavaScript — library for handling async data streams |
| **Schema** | Mongoose definition of what fields a document must have and their types |
| **Service** | Angular class that holds shared logic and data, injected into components |
| **Spread operator (...)** | Copies all properties of an object or items of an array: `{ ...obj, newProp: 1 }` |
| **Standalone component** | Angular component that manages its own imports, no NgModule needed |
| **Subject** | An Observable you can manually trigger: `subject.next()` |
| **Subscribe** | Starting to listen to an Observable's values |
| **Template literal** | String using backticks that can embed variables: `` `Hello ${name}` `` |
| **Ternary operator** | Short if/else: `condition ? valueIfTrue : valueIfFalse` |
| **TypeScript** | JavaScript with added type safety. Compiled to JS before running in browser. |
| **Two-way binding** | `[(ngModel)]` — UI and TypeScript variable stay in sync with each other |
| **`_req`** | Underscore prefix means "I receive this parameter but don't use it" |

---

## 15. QUICK REFERENCE: WHAT EACH FILE DOES

| File | Purpose |
|---|---|
| `backend/server.js` | Express server — defines all API routes, security, middleware |
| `backend/config/db.js` | Connects to MongoDB |
| `backend/models/Product.js` | Defines the Product schema and creates the Mongoose model |
| `backend/seed.js` | Populates the database with 6 test products |
| `frontend/src/index.html` | The single HTML page. Contains `<app-root>` which Angular replaces. |
| `frontend/src/main.ts` | Entry point. Boots Angular. |
| `frontend/src/styles.css` | Global CSS: variables, fonts, button styles, animations |
| `frontend/src/environments/environment.ts` | Config: API URL, contact info |
| `frontend/src/app/app.component.*` | Root component. Holds header, catalog, footer, modal. |
| `frontend/src/app/app.config.ts` | Registers router and HttpClient globally |
| `frontend/src/app/app.routes.ts` | URL routing (currently empty — single page) |
| `frontend/src/app/services/product.service.ts` | All HTTP calls to the backend |
| `frontend/src/app/pages/catalog/*` | The product listing page with search and filters |
| `frontend/src/app/components/header/*` | Top navigation bar |
| `frontend/src/app/components/footer/*` | Bottom info section |
| `frontend/src/app/components/product-detail-modal/*` | Product popup dialog |

---

*Document generated from the TVSD Power project source code.*
*Technologies covered: HTML, CSS, TypeScript, Angular 17, Node.js, Express, MongoDB, Mongoose, RxJS.*
