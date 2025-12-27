const fs = require('fs');
const path = "c:\\Users\\thorz\\Downloads\\GameRetro LP\\_next\\static\\chunks\\789.e093cb1e99431e11.js";
let c = fs.readFileSync(path, 'utf8');

// 1. Update font-size and add gradient
// Search for the paragraph we added in the previous step
const oldPriceText = 'className: "text-[#38ff14] text-xl font-bold", children: "Por apenas mais R$ 3,90"';
const newPriceText = 'className: "text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent [text-shadow:0_0_10px_hsl(var(--primary)/0.5)] text-2xl font-bold", children: "Por apenas mais R$ 3,90"';
c = c.replace(oldPriceText, newPriceText);

// 2. Reduce spacing between subtitle and buttons
// From 'space-y-3' to 'space-y-2' in the container div
c = c.replace('className: "pt-4 space-y-3", children', 'className: "pt-4 space-y-2", children');

// 3. Add Close (X) button
// Strategy: The dialog content is inside `(0, t.jsxs)(g, { className: "max-w-md text-center", children: [`
// We want to add the X button as the first child of `g` (Content), but absolutely positioned.
// Currently: `children: [(0, t.jsxs)(j, { children: [` (Header)
// We will prepend the X button before the Header.

const closeButtonCode = '(0, t.jsx)("button", { onClick: () => s(!1), className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground", children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" }) }), ';
const searchContentStart = '(0, t.jsxs)(g, { className: "max-w-md text-center", children: [';

if (c.includes(searchContentStart)) {
    c = c.replace(searchContentStart, searchContentStart + closeButtonCode);
}

// Ensure 'c' (Lucide icon X/Close) is imported properly? 
// Looking at file: `c = s(73)` is likely Lucide icons (it's used for checkmarks). 
// `c.A` is used in "Economize R$..." checkmark icon. 
// We should check if `c.A` is a generic icon component or specific icon.
// The file has `c = s(73)`. Later `(0, t.jsx)(c.A, { className: "w-4 h-4" })` is checkmark.
// Wait, `s(73)` might be checkmark specific. `s(286)` is another icon (user icon).
// We need an "X" icon.
// Let's check `p.X` or similar? No.
// Inspect imports: 
// m = s(1802) => Dialog components (Content, Header, etc)
// o = s(285) => Button
// i = s(286) => User icon?
// d = s(8127) => Checkmark in list?
// c = s(73) => Checkmark in "Economize"?

// If we don't have an X icon imported, we can use an SVG literal to be safe.
const svgX = '(0, t.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", className: "h-4 w-4 text-white", children: [(0, t.jsx)("path", { d: "M18 6 6 18" }), (0, t.jsx)("path", { d: "m6 6 12 12" })] })';
const closeButtonCodeWithSvg = '(0, t.jsx)("button", { onClick: () => s(!1), className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground", children: ' + svgX + ' }), ';

// Re-do replacement with SVG
if (c.includes(searchContentStart) && !c.includes("absolute right-4 top-4")) {
    c = c.replace(searchContentStart, searchContentStart + closeButtonCodeWithSvg);
}

fs.writeFileSync(path, c);
console.log("Upsell tweaks complete");
