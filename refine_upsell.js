const fs = require('fs');
const path = "c:\\Users\\thorz\\Downloads\\GameRetro LP\\_next\\static\\chunks\\789.e093cb1e99431e11.js";
let c = fs.readFileSync(path, 'utf8');

// 1. Update font-size in the gradient text
// Current: ... text-2xl font-bold ...
// New: ... text-[1.35rem] font-bold ...
c = c.replace('text-2xl font-bold", children: "Por apenas mais R$ 3,90"', 'text-[1.35rem] font-bold", children: "Por apenas mais R$ 3,90"');

// 2. Update Button Container Padding 
// Current: className: "flex-col gap-3 w-full pt-6"
// New: className: "flex-col gap-3 w-full pt-4"
c = c.replace('className: "flex-col gap-3 w-full pt-6"', 'className: "flex-col gap-3 w-full pt-4"');

// 3. Replace Close Icon
// I previously added a button with class "absolute right-4 top-4 ..."
// The icon inside was likely `(0, t.jsx)(c.A, { ... })` or similar.
// I will replace the inner content of the button or the whole button string if needed.

// We need a real X icon SVG.
const realXIcon = '(0, t.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "h-4 w-4 text-white", children: [(0, t.jsx)("path", { d: "M18 6 6 18" }), (0, t.jsx)("path", { d: "m6 6 12 12" })] })';

// Find the button wrapper pattern.
// It starts with `(0, t.jsx)("button", { onClick: () => s(!1), className: "absolute right-4 top-4`
// and ends with `children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" }) })` (based on my previous injection attempt using c.A)
// OR it might have the SVG I tried to inject if it worked?
// Visual confirmation implies it's using the wrong icon (c.A).

const wrongIconPattern = 'children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" })';
const wrongIconPattern2 = 'children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" })';

if (c.includes(wrongIconPattern)) {
    c = c.replace(wrongIconPattern, `children: ${realXIcon}`);
} else {
    // If exact match fails, try regex for the button's children
    const btnRegex = /(className: "absolute right-4 top-4 [^"]*", children: )((?:\(0, t\.jsx\)\([^)]+\)[^)]+\)|[^}]+))(\s*}\),)/;
    // This regex is risky on minified code. Let's try to match the known previous injection string specifically.

    // My previous script injected exactly:
    // `... className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground", children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" }) }), `

    const oldBtnFull = 'children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" })';
    if (c.includes(oldBtnFull)) {
        c = c.replace(oldBtnFull, `children: ${realXIcon}`);
    } else {
        // Maybe it successfully injected the SVG last time but the user didn't like THAT X?
        // User said "looks like % or offer". `c.A` is definitely the suspect.
        // Let's try to find based on the button class.
        const btnClass = "absolute right-4 top-4";
        const btnIdx = c.indexOf(btnClass);
        if (btnIdx !== -1) {
            console.log("Found close button, attempting surgical replace...");
            // Find the children prop after this class
            const childrenSearch = 'children: ';
            const childrenIdx = c.indexOf(childrenSearch, btnIdx);
            if (childrenIdx !== -1) {
                // Replace from `children: ` to the closing `})` of the button
                // The button closes with `}), (0, t.jsxs)(j,` (Next sibling is Header)
                // or `}), `
                // Let's just replace the content of children: ... })

                // Safer: Just replace the icon call if we can find generic signature
                // Looking for `(0, t.jsx)(Something, { className: "h-4 w-4 text-white" })`

                // Let's try replacing the known `c.A` again, maybe whitespace diff?
                // No, let's just use the `text-[#38ff14]` anchor we know is there to verify file integrity
                if (!c.includes('text-[#38ff14]')) console.log("Warning: Can't find green text anchor");
            }
        }
    }
}

// Fallback: If I can't find the exact wrong icon string, I will forcefully look for the button and swap its child.
// The button is uniquely identified by `onClick: () => s(!1), className: "absolute right-4 top-4`
const btnStart = 'onClick: () => s(!1), className: "absolute right-4 top-4';
const split = c.split(btnStart);
if (split.length > 1) {
    const afterBtnStart = split[1];
    // We want to replace everything after `children: ` until the closing paren of the child component.
    // ... text-muted-foreground", children: (0, t.jsx)(c.A, { className: "h-4 w-4 text-white" }) }),

    const childMarker = 'children: ';
    const childIdx = afterBtnStart.indexOf(childMarker);
    if (childIdx !== -1) {
        const afterChild = afterBtnStart.substring(childIdx + childMarker.length);
        // We know the button ends with `}), (0, t.jsxs)` or `}), `
        // The child component ends with `)` usually.
        // Let's rely on replacing `(0, t.jsx)(c.A, { className: "h-4 w-4 text-white" })` directly if possible
        // If not, we construct the whole button again.
    }
}

// Force replace the specific bad icon call if it exists anywhere near the close button context
// The bad icon is likely `(0, t.jsx)(c.A, { className: "h-4 w-4 text-white" })`
// I will just replace any instance of this specific string with the SVG X, 
// because `c.A` with `h-4 w-4 text-white` is almost certainly the close button I added.
const badIcon = '(0, t.jsx)(c.A, { className: "h-4 w-4 text-white" })';
if (c.includes(badIcon)) {
    c = c.replace(badIcon, realXIcon);
}

fs.writeFileSync(path, c);
console.log("Refinement complete");
