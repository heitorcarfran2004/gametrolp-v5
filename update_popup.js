const fs = require('fs');
const path = "c:\\Users\\thorz\\Downloads\\GameRetro LP\\_next\\static\\chunks\\789.e093cb1e99431e11.js";
let c = fs.readFileSync(path, 'utf8');

// Title - Handling ellipse 
// Trying both literal and unicode just in case
c = c.replace('children: "Espere um segundo…"', 'children: "Espere um segundo!"');

// Body Text
// We try the literal string as seen in the file view (escaped)
const oldBodyEscaped = '(0, t.jsx)(w, { className: "text-base text-foreground/80 pt-2", children: "Por apenas mais R$3,90, voc\\xea libera os 2 b\\xf4nus extras e continua recebendo atualiza\\xe7\\xf5es de jogos todos os meses. Aproveite essa oferta \\xfanica para ter a experi\\xeancia completa." })';
const newBody = '(0, t.jsxs)("div", { className: "pt-4 space-y-3", children: [(0, t.jsx)("p", { className: "text-[#38ff14] text-xl font-bold", children: "Por apenas mais R$ 3,90" }), (0, t.jsx)("p", { className: "text-white text-base leading-relaxed", children: "Libere 2 b\\xf4nus extras e receba atualiza\\xe7\\xf5es de novos jogos todos os meses! Aproveite AGORA" })] })';

if (c.includes(oldBodyEscaped)) {
    c = c.replace(oldBodyEscaped, newBody);
} else {
    // Fallback: search for start and replace loosely if exact match fails
    // This handles potential read discrepancies
    const searchStart = '(0, t.jsx)(w, { className: "text-base text-foreground/80 pt-2", children: "Por apenas mais R$3,90,';
    const splitC = c.split(searchStart);
    if (splitC.length > 1) {
        // We found the start. Now find the end of this component "})"
        const rest = splitC[1];
        const endMarker = '})';
        const endIdx = rest.indexOf(endMarker);
        if (endIdx !== -1) {
            const before = splitC[0];
            const after = rest.substring(endIdx + endMarker.length);
            // Verify this is the right place
            // Original ends with: completa." })
            // We just replace.
            c = before + newBody + after;
        }
    }
}

// Layout
c = c.replace('className: "flex-col-reverse sm:flex-col-reverse gap-2 w-full pt-4"', 'className: "flex-col gap-3 w-full pt-6"');

// Primary Btn
c = c.replace('className: "w-full hover:bg-[#38ff14]/90 text-black font-bold"', 'className: "w-full hover:bg-[#38ff14]/90 text-black font-bold h-12 text-lg"');

// Secondary Btn
c = c.replace('(0, t.jsx)(v, { asChild: !0, className: "w-full mt-0", children', '(0, t.jsx)(v, { asChild: !0, className: "w-full mt-0 border-white/20 hover:bg-white/10 text-white", children');

fs.writeFileSync(path, c);
console.log("Update complete");
