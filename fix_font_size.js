const fs = require('fs');
const path = "c:\\Users\\thorz\\Downloads\\GameRetro LP\\_next\\static\\chunks\\789.e093cb1e99431e11.js";
let c = fs.readFileSync(path, 'utf8');

// Identify the broken class usage from previous step
const brokenString = 'className: "text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent [text-shadow:0_0_10px_hsl(var(--primary)/0.5)] text-[1.35rem] font-bold", children: "Por apenas mais R$ 3,90"';

// We replace it with inline style to ensure the custom size works without TAILWIND compilation
const fixedString = 'className: "text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent [text-shadow:0_0_10px_hsl(var(--primary)/0.5)] font-bold", style: { fontSize: "1.35rem" }, children: "Por apenas mais R$ 3,90"';

if (c.includes(brokenString)) {
    c = c.replace(brokenString, fixedString);
    console.log("Fixed font size using inline style.");
} else {
    // Fallback: search loosely in case previous replace didn't match exactly text-[1.35rem]
    // Maybe I left text-2xl or something else?
    // Let's search for the children text anchor
    const anchor = 'children: "Por apenas mais R$ 3,90"';
    const split = c.split(anchor);
    if (split.length > 1) {
        // Look at the segment before the anchor to fix the className object content
        let before = split[0];
        // We want to replace the last occurrence of { className: "..."
        const classMarker = 'className: "';
        const lastClassIdx = before.lastIndexOf(classMarker);

        if (lastClassIdx !== -1) {
            const prefix = before.substring(0, lastClassIdx);
            // We construct the new element start
            const newElementStart = 'className: "text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent [text-shadow:0_0_10px_hsl(var(--primary)/0.5)] font-bold", style: { fontSize: "1.35rem" }, ';
            c = prefix + newElementStart + anchor + split[1];
            console.log("Fixed font size via fallback reconstruction.");
        }
    } else {
        console.log("Could not find the target text to fix size.");
    }
}

fs.writeFileSync(path, c);
