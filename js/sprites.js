/**
 * BioAnim Studio — Biology Sprite & Character Library
 * All sprites render centered at (0, 0) in SVG coordinate space.
 */
(function (global) {
  "use strict";

  function escapeXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const BACKDROPS = {
    lab: {
      name: "Lab Paper",
      fill: "#f8fafc",
      gridStroke: "rgba(148,163,184,0.26)",
      labelColor: "#0f172a",
      captionBg: "rgba(15,23,42,0.88)",
      captionText: "#f8fafc"
    },
    cytoplasm: {
      name: "Cytoplasm Cream",
      fill: "#fef9ef",
      gridStroke: "rgba(217,119,6,0.14)",
      labelColor: "#451a03",
      captionBg: "rgba(69,26,3,0.86)",
      captionText: "#fef3c7"
    },
    chloroplast: {
      name: "Plant Mint",
      fill: "#ecfdf5",
      gridStroke: "rgba(16,185,129,0.18)",
      labelColor: "#064e3b",
      captionBg: "rgba(6,78,59,0.9)",
      captionText: "#ecfdf5"
    },
    bloodstream: {
      name: "Bloodstream Rose",
      fill: "#fff1f2",
      gridStroke: "rgba(225,29,72,0.14)",
      labelColor: "#4c0519",
      captionBg: "rgba(76,5,25,0.88)",
      captionText: "#ffe4e6"
    },
    ocean: {
      name: "Aquatic Blue",
      fill: "#eff6ff",
      gridStroke: "rgba(37,99,235,0.14)",
      labelColor: "#1e3a8a",
      captionBg: "rgba(30,58,138,0.88)",
      captionText: "#eff6ff"
    },
    microscope: {
      name: "Microscope Darkfield",
      fill: "#0b1220",
      gridStroke: "rgba(56,189,248,0.15)",
      labelColor: "#e2e8f0",
      captionBg: "rgba(15,23,42,0.92)",
      captionText: "#38bdf8"
    }
  };

  const SPRITES = [
    // ==================== 1. CELLS & ORGANELLES ====================
    {
      id: "animal-cell",
      name: "Animal Cell",
      category: "cells",
      keywords: "cell membrane cytoplasm eukaryotic",
      defaultColor: "#f59e0b",
      defaultScale: 1.35,
      radius: 56,
      render: function (c) {
        return `
          <ellipse cx="0" cy="0" rx="58" ry="48" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-width="4" />
          <ellipse cx="0" cy="0" rx="52" ry="42" fill="none" stroke="${c}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="5 4" />
          <circle cx="-8" cy="-4" r="16" fill="#8b5cf6" fill-opacity="0.3" stroke="#7c3aed" stroke-width="2.2"/>
          <circle cx="-11" cy="-6" r="6" fill="#6d28d9" fill-opacity="0.65"/>
          <ellipse cx="24" cy="14" rx="11" ry="6" transform="rotate(-25 24 14)" fill="#ef4444" fill-opacity="0.7" stroke="#991b1b" stroke-width="1.2"/>
          <ellipse cx="22" cy="-18" rx="9" ry="5" transform="rotate(20 22 -18)" fill="#ef4444" fill-opacity="0.65" stroke="#991b1b" stroke-width="1.2"/>
          <circle cx="-30" cy="18" r="3" fill="#0ea5e9"/>
          <circle cx="-20" cy="24" r="2.2" fill="#0ea5e9"/>
          <circle cx="8" cy="24" r="2.6" fill="#10b981"/>
        `;
      }
    },
    {
      id: "plant-cell",
      name: "Plant Cell",
      category: "cells",
      keywords: "cell wall vacuole chloroplast eukaryotic",
      defaultColor: "#16a34a",
      defaultScale: 1.35,
      radius: 58,
      render: function (c) {
        return `
          <rect x="-58" y="-44" width="116" height="88" rx="16" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-width="6"/>
          <rect x="-50" y="-36" width="100" height="72" rx="11" fill="#ecfdf5" fill-opacity="0.7" stroke="#4ade80" stroke-width="1.8"/>
          <ellipse cx="10" cy="4" rx="28" ry="20" fill="#38bdf8" fill-opacity="0.32" stroke="#0284c7" stroke-width="1.8"/>
          <circle cx="-28" cy="-12" r="13" fill="#8b5cf6" fill-opacity="0.45" stroke="#6d28d9" stroke-width="2"/>
          <circle cx="-30" cy="-13" r="4.5" fill="#5b21b6"/>
          <ellipse cx="-26" cy="20" rx="10" ry="5.5" fill="#15803d"/>
          <ellipse cx="32" cy="-22" rx="10" ry="5.5" transform="rotate(15 32 -22)" fill="#15803d"/>
          <ellipse cx="34" cy="22" rx="9" ry="5" transform="rotate(-12 34 22)" fill="#15803d"/>
        `;
      }
    },
    {
      id: "nucleus",
      name: "Nucleus",
      category: "cells",
      keywords: "nucleolus chromatin nuclear envelope dna organelle",
      defaultColor: "#7c3aed",
      defaultScale: 1,
      radius: 44,
      render: function (c) {
        return `
          <circle cx="0" cy="0" r="40" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="4" stroke-dasharray="11 3.5"/>
          <circle cx="0" cy="0" r="34" fill="${c}" fill-opacity="0.16" stroke="${c}" stroke-width="1.5"/>
          <path d="M-20,-10 C-10,-25 14,-22 18,-8 C22,6 -2,24 -16,14 C-26,6 -24,-2 -12,-4" fill="none" stroke="${c}" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>
          <circle cx="6" cy="-4" r="12" fill="${c}" fill-opacity="0.82"/>
          <circle cx="3" cy="-7" r="4" fill="#ddd6fe" fill-opacity="0.55"/>
        `;
      }
    },
    {
      id: "mitochondrion",
      name: "Mitochondrion",
      category: "cells",
      keywords: "powerhouse atp respiration cristae organelle",
      defaultColor: "#ea580c",
      defaultScale: 1,
      radius: 46,
      render: function (c) {
        return `
          <rect x="-48" y="-25" width="96" height="50" rx="25" fill="${c}" fill-opacity="0.24" stroke="${c}" stroke-width="3.5"/>
          <path d="M-36,0 C-36,-15 -22,-16 -20,-4 C-18,10 -10,10 -8,-4 C-6,-16 4,-16 6,-2 C8,12 18,12 20,-4 C22,-16 36,-15 36,0 C36,15 24,16 14,14 C6,13 0,16 -12,14 C-24,13 -36,15 -36,0 Z"
            fill="#fb923c" fill-opacity="0.52" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="-14" cy="4" r="2.2" fill="#9a3412"/>
          <circle cx="12" cy="-5" r="2.2" fill="#9a3412"/>
          <circle cx="26" cy="5" r="2" fill="#9a3412"/>
        `;
      }
    },
    {
      id: "chloroplast",
      name: "Chloroplast",
      category: "cells",
      keywords: "photosynthesis thylakoid grana plant organelle",
      defaultColor: "#15803d",
      defaultScale: 1,
      radius: 46,
      render: function (c) {
        return `
          <ellipse cx="0" cy="0" rx="48" ry="27" fill="${c}" fill-opacity="0.24" stroke="${c}" stroke-width="3.5"/>
          <ellipse cx="0" cy="0" rx="42" ry="21" fill="#86efac" fill-opacity="0.4" stroke="${c}" stroke-width="1.4"/>
          <line x1="-26" y1="0" x2="26" y2="0" stroke="${c}" stroke-width="2"/>
          <g fill="${c}">
            <rect x="-32" y="-11" width="16" height="5" rx="2.5"/>
            <rect x="-32" y="-4" width="16" height="5" rx="2.5"/>
            <rect x="-32" y="3" width="16" height="5" rx="2.5"/>
            <rect x="-8" y="-14" width="16" height="5" rx="2.5"/>
            <rect x="-8" y="-7" width="16" height="5" rx="2.5"/>
            <rect x="-8" y="0" width="16" height="5" rx="2.5"/>
            <rect x="-8" y="7" width="16" height="5" rx="2.5"/>
            <rect x="16" y="-10" width="16" height="5" rx="2.5"/>
            <rect x="16" y="-3" width="16" height="5" rx="2.5"/>
            <rect x="16" y="4" width="16" height="5" rx="2.5"/>
          </g>
        `;
      }
    },
    {
      id: "ribosome",
      name: "Ribosome",
      category: "cells",
      keywords: "translation protein synthesis mrna organelle",
      defaultColor: "#0284c7",
      defaultScale: 0.9,
      radius: 34,
      render: function (c) {
        return `
          <ellipse cx="0" cy="-10" rx="28" ry="20" fill="${c}" stroke="#0c4a6e" stroke-width="2.5"/>
          <ellipse cx="-6" cy="-14" rx="10" ry="5" fill="#bae6fd" fill-opacity="0.45"/>
          <ellipse cx="0" cy="14" rx="20" ry="12" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2.5"/>
          <line x1="-30" y1="3" x2="30" y2="3" stroke="#0f172a" stroke-width="2" stroke-dasharray="4 3"/>
        `;
      }
    },
    {
      id: "golgi",
      name: "Golgi Apparatus",
      category: "cells",
      keywords: "vesicles packaging organelle secretion",
      defaultColor: "#db2777",
      defaultScale: 1,
      radius: 44,
      render: function (c) {
        return `
          <g fill="${c}" fill-opacity="0.28" stroke="${c}" stroke-width="2.6" stroke-linecap="round">
            <path d="M-32,-22 C-12,-14 12,-14 32,-22 C38,-24 40,-14 32,-12 C12,-5 -12,-5 -32,-12 C-40,-14 -38,-24 -32,-22 Z"/>
            <path d="M-36,-4 C-12,4 12,4 36,-4 C42,-6 44,4 36,6 C12,13 -12,13 -36,6 C-44,4 -42,-6 -36,-4 Z"/>
            <path d="M-28,14 C-10,20 10,20 28,14 C34,12 36,22 28,24 C10,30 -10,30 -28,24 C-36,22 -34,12 -28,14 Z"/>
          </g>
          <circle cx="44" cy="-6" r="6" fill="#f472b6" stroke="${c}" stroke-width="2"/>
          <circle cx="40" cy="18" r="5" fill="#f472b6" stroke="${c}" stroke-width="2"/>
          <circle cx="-42" cy="10" r="4.5" fill="#f472b6" stroke="${c}" stroke-width="2"/>
        `;
      }
    },
    {
      id: "membrane",
      name: "Cell Membrane",
      category: "cells",
      keywords: "phospholipid bilayer osmosis transport",
      defaultColor: "#0ea5e9",
      defaultScale: 1.1,
      radius: 56,
      render: function (c) {
        var heads = [];
        for (var x = -48; x <= 48; x += 12) {
          heads.push(`<line x1="${x - 2}" y1="-12" x2="${x - 3}" y2="-1" stroke="#f59e0b" stroke-width="1.8"/>`);
          heads.push(`<line x1="${x + 2}" y1="-12" x2="${x + 3}" y2="-1" stroke="#f59e0b" stroke-width="1.8"/>`);
          heads.push(`<line x1="${x - 2}" y1="12" x2="${x - 3}" y2="1" stroke="#f59e0b" stroke-width="1.8"/>`);
          heads.push(`<line x1="${x + 2}" y1="12" x2="${x + 3}" y2="1" stroke="#f59e0b" stroke-width="1.8"/>`);
          heads.push(`<circle cx="${x}" cy="-17" r="5" fill="${c}" stroke="#0369a1" stroke-width="1.2"/>`);
          heads.push(`<circle cx="${x}" cy="17" r="5" fill="${c}" stroke="#0369a1" stroke-width="1.2"/>`);
        }
        return heads.join("");
      }
    },

    // ==================== 2. MOLECULAR BIOLOGY ====================
    {
      id: "dna",
      name: "DNA Double Helix",
      category: "molecules",
      keywords: "genetics gene chromosome base pair helix",
      defaultColor: "#2563eb",
      defaultScale: 1,
      radius: 48,
      render: function (c) {
        return `
          <g stroke-linecap="round">
            <line x1="-15" y1="-34" x2="15" y2="-34" stroke="#ef4444" stroke-width="3.2"/>
            <line x1="-11" y1="-22" x2="11" y2="-22" stroke="#10b981" stroke-width="3.2"/>
            <line x1="-11" y1="0" x2="11" y2="0" stroke="#f59e0b" stroke-width="3.2"/>
            <line x1="-15" y1="12" x2="15" y2="12" stroke="#8b5cf6" stroke-width="3.2"/>
            <line x1="-11" y1="24" x2="11" y2="24" stroke="#10b981" stroke-width="3.2"/>
            <line x1="-15" y1="36" x2="15" y2="36" stroke="#ef4444" stroke-width="3.2"/>
            <path d="M-18,-44 C-18,-22 18,-18 18,4 C18,26 -18,30 -18,46" fill="none" stroke="${c}" stroke-width="5"/>
            <path d="M18,-44 C18,-22 -18,-18 -18,4 C-18,26 18,30 18,46" fill="none" stroke="#06b6d4" stroke-width="5"/>
          </g>
        `;
      }
    },
    {
      id: "mrna",
      name: "mRNA Strand",
      category: "molecules",
      keywords: "rna transcription translation codon",
      defaultColor: "#ec4899",
      defaultScale: 1,
      radius: 46,
      render: function (c) {
        return `
          <path d="M-46,4 Q-24,-10 0,4 T46,4" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
          <g stroke-width="3.5" stroke-linecap="round">
            <line x1="-34" y1="0" x2="-34" y2="-13" stroke="#f59e0b"/>
            <line x1="-22" y1="-3" x2="-22" y2="-16" stroke="#10b981"/>
            <line x1="-10" y1="0" x2="-10" y2="-13" stroke="#3b82f6"/>
            <line x1="6" y1="6" x2="6" y2="-7" stroke="#8b5cf6"/>
            <line x1="18" y1="9" x2="18" y2="-4" stroke="#f59e0b"/>
            <line x1="32" y1="7" x2="32" y2="-6" stroke="#10b981"/>
          </g>
        `;
      }
    },
    {
      id: "enzyme",
      name: "Enzyme",
      category: "molecules",
      keywords: "catalyst active site lock key protein reaction",
      defaultColor: "#8b5cf6",
      defaultScale: 1,
      radius: 42,
      render: function (c) {
        return `
          <path d="M32,-20 A38,38 0 1,0 32,20 L10,12 L10,-12 Z" fill="${c}" fill-opacity="0.88" stroke="#4c1d95" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="-8" cy="-16" r="5" fill="#ede9fe" fill-opacity="0.5"/>
          <text x="-12" y="5" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff" font-family="sans-serif">E</text>
        `;
      }
    },
    {
      id: "substrate",
      name: "Substrate",
      category: "molecules",
      keywords: "enzyme active site lock key molecule reactant",
      defaultColor: "#f59e0b",
      defaultScale: 0.85,
      radius: 28,
      render: function (c) {
        return `
          <path d="M-24,-12 L6,-12 L24,-20 L24,20 L6,12 L-24,12 Z" fill="${c}" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/>
          <text x="2" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fffbeb" font-family="sans-serif">S</text>
        `;
      }
    },
    {
      id: "protein",
      name: "Protein",
      category: "molecules",
      keywords: "polypeptide amino acid folded ribbon",
      defaultColor: "#14b8a6",
      defaultScale: 0.95,
      radius: 38,
      render: function (c) {
        return `
          <path d="M-30,10 C-36,-18 -6,-32 6,-12 C18,8 -8,28 8,24 C26,20 36,-14 16,-22 C2,-28 -12,6 -24,14"
            fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M-30,10 C-36,-18 -6,-32 6,-12 C18,8 -8,28 8,24 C26,20 36,-14 16,-22 C2,-28 -12,6 -24,14"
            fill="none" stroke="#ccfbf1" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>
        `;
      }
    },
    {
      id: "atp",
      name: "ATP Energy",
      category: "molecules",
      keywords: "energy adenosine triphosphate respiration starburst",
      defaultColor: "#eab308",
      defaultScale: 0.9,
      radius: 36,
      render: function (c) {
        return `
          <polygon points="0,-36 9,-14 33,-20 18,-2 36,14 12,13 10,36 -4,17 -28,26 -16,4 -36,-10 -12,-12"
            fill="${c}" stroke="#a16207" stroke-width="2.4" stroke-linejoin="round"/>
          <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#422006" font-family="sans-serif">ATP</text>
        `;
      }
    },
    {
      id: "glucose",
      name: "Glucose",
      category: "molecules",
      keywords: "sugar carbohydrate photosynthesis respiration c6h12o6",
      defaultColor: "#f97316",
      defaultScale: 0.85,
      radius: 32,
      render: function (c) {
        return `
          <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15"
            fill="${c}" fill-opacity="0.88" stroke="#9a3412" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="0,-21 18,-10 18,10 0,21 -18,10 -18,-10"
            fill="none" stroke="#ffedd5" stroke-opacity="0.65" stroke-width="1.5"/>
          <text x="0" y="5" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff" font-family="sans-serif">C6H12O6</text>
        `;
      }
    },
    {
      id: "oxygen",
      name: "Oxygen (O₂)",
      category: "molecules",
      keywords: "o2 gas breathing photosynthesis respiration",
      defaultColor: "#38bdf8",
      defaultScale: 0.78,
      radius: 28,
      render: function (c) {
        return `
          <line x1="-12" y1="-3" x2="12" y2="-3" stroke="#0369a1" stroke-width="3"/>
          <line x1="-12" y1="3" x2="12" y2="3" stroke="#0369a1" stroke-width="3"/>
          <circle cx="-15" cy="0" r="14" fill="${c}" stroke="#0369a1" stroke-width="2.2"/>
          <circle cx="15" cy="0" r="14" fill="${c}" stroke="#0369a1" stroke-width="2.2"/>
          <text x="-15" y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#082f49" font-family="sans-serif">O</text>
          <text x="15" y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#082f49" font-family="sans-serif">O</text>
        `;
      }
    },
    {
      id: "co2",
      name: "CO₂ Molecule",
      category: "molecules",
      keywords: "carbon dioxide gas photosynthesis respiration",
      defaultColor: "#64748b",
      defaultScale: 0.78,
      radius: 34,
      render: function (c) {
        return `
          <line x1="-22" y1="0" x2="22" y2="0" stroke="#334155" stroke-width="4"/>
          <circle cx="-24" cy="0" r="11" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <circle cx="24" cy="0" r="11" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <circle cx="0" cy="0" r="13" fill="${c}" stroke="#1e293b" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff" font-family="sans-serif">C</text>
          <text x="-24" y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff" font-family="sans-serif">O</text>
          <text x="24" y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff" font-family="sans-serif">O</text>
        `;
      }
    },
    {
      id: "water",
      name: "Water (H₂O)",
      category: "molecules",
      keywords: "h2o osmosis hydration photosynthesis",
      defaultColor: "#0ea5e9",
      defaultScale: 0.78,
      radius: 28,
      render: function (c) {
        return `
          <line x1="0" y1="-4" x2="-18" y2="14" stroke="#0369a1" stroke-width="3.5"/>
          <line x1="0" y1="-4" x2="18" y2="14" stroke="#0369a1" stroke-width="3.5"/>
          <circle cx="0" cy="-6" r="14" fill="${c}" stroke="#0369a1" stroke-width="2.2"/>
          <circle cx="-19" cy="15" r="9" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>
          <circle cx="19" cy="15" r="9" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>
          <text x="0" y="-2" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff" font-family="sans-serif">O</text>
          <text x="-19" y="18.5" text-anchor="middle" font-size="9" font-weight="800" fill="#0369a1" font-family="sans-serif">H</text>
          <text x="19" y="18.5" text-anchor="middle" font-size="9" font-weight="800" fill="#0369a1" font-family="sans-serif">H</text>
        `;
      }
    },

    // ==================== 3. MICROBES & IMMUNITY ====================
    {
      id: "bacterium",
      name: "Bacterium",
      category: "microbes",
      keywords: "bacteria prokaryote pathogen flagellum germ",
      defaultColor: "#22c55e",
      defaultScale: 0.95,
      radius: 44,
      render: function (c) {
        return `
          <path d="M-32,0 C-44,-10 -50,10 -62,2" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
          <path d="M-32,5 C-42,16 -50,4 -58,15" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="-32" y="-17" width="64" height="34" rx="17" fill="${c}" stroke="#14532d" stroke-width="2.8"/>
          <rect x="-25" y="-11" width="50" height="22" rx="11" fill="#bbf7d0" fill-opacity="0.45"/>
          <path d="M-14,0 Q-6,-7 2,0 T18,0" fill="none" stroke="#15803d" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="14" cy="-5" r="3" fill="#0f172a"/>
          <circle cx="15" cy="-6" r="1" fill="#ffffff"/>
        `;
      }
    },
    {
      id: "virus",
      name: "Virus",
      category: "microbes",
      keywords: "pathogen spike coronavirus infection immunity",
      defaultColor: "#ef4444",
      defaultScale: 0.9,
      radius: 38,
      render: function (c) {
        var spikes = [];
        for (var i = 0; i < 10; i++) {
          var ang = (i * Math.PI * 2) / 10;
          var x1 = Math.cos(ang) * 24;
          var y1 = Math.sin(ang) * 24;
          var x2 = Math.cos(ang) * 35;
          var y2 = Math.sin(ang) * 35;
          spikes.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="3.2"/>`);
          spikes.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.5" fill="${c}" stroke="#7f1d1d" stroke-width="1.4"/>`);
        }
        return `
          ${spikes.join("")}
          <circle cx="0" cy="0" r="24" fill="${c}" stroke="#7f1d1d" stroke-width="2.6"/>
          <circle cx="-6" cy="-5" r="4" fill="#fecaca" fill-opacity="0.5"/>
          <circle cx="8" cy="6" r="5" fill="#991b1b" fill-opacity="0.45"/>
          <circle cx="-7" cy="9" r="3" fill="#991b1b" fill-opacity="0.45"/>
        `;
      }
    },
    {
      id: "phage",
      name: "Bacteriophage",
      category: "microbes",
      keywords: "virus phage dna injection microbe",
      defaultColor: "#6366f1",
      defaultScale: 0.95,
      radius: 46,
      render: function (c) {
        return `
          <polygon points="0,-42 20,-30 20,-8 0,4 -20,-8 -20,-30" fill="${c}" stroke="#312e81" stroke-width="2.6" stroke-linejoin="round"/>
          <rect x="-5" y="4" width="10" height="22" fill="#818cf8" stroke="#312e81" stroke-width="2"/>
          <line x1="-5" y1="10" x2="5" y2="10" stroke="#312e81" stroke-width="1.5"/>
          <line x1="-5" y1="16" x2="5" y2="16" stroke="#312e81" stroke-width="1.5"/>
          <g fill="none" stroke="#312e81" stroke-width="2.4" stroke-linecap="round">
            <polyline points="-5,24 -22,28 -30,42"/>
            <polyline points="-3,26 -14,34 -18,44"/>
            <polyline points="5,24 22,28 30,42"/>
            <polyline points="3,26 14,34 18,44"/>
          </g>
        `;
      }
    },
    {
      id: "macrophage",
      name: "Macrophage (WBC)",
      category: "microbes",
      keywords: "white blood cell immune phagocyte defense",
      defaultColor: "#60a5fa",
      defaultScale: 1.15,
      radius: 48,
      render: function (c) {
        return `
          <path d="M-36,-12 C-42,-30 -16,-44 4,-36 C20,-42 42,-28 38,-6 C46,12 30,38 10,34 C-4,44 -34,36 -36,16 C-48,6 -44,-4 -36,-12 Z"
            fill="${c}" fill-opacity="0.32" stroke="${c}" stroke-width="3.2"/>
          <path d="M-12,-6 C-18,-18 -2,-22 4,-12 C14,-20 22,-4 12,6 C20,16 4,24 -6,12 C-16,18 -22,2 -12,-6 Z"
            fill="#3b82f6" fill-opacity="0.72" stroke="#1d4ed8" stroke-width="2"/>
          <circle cx="-24" cy="14" r="3" fill="#93c5fd"/>
          <circle cx="24" cy="-12" r="2.5" fill="#93c5fd"/>
        `;
      }
    },
    {
      id: "antibody",
      name: "Antibody (IgG)",
      category: "microbes",
      keywords: "immune defense y-shape antigen protein",
      defaultColor: "#06b6d4",
      defaultScale: 0.85,
      radius: 34,
      render: function (c) {
        return `
          <g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">
            <line x1="0" y1="28" x2="0" y2="2" stroke-width="7"/>
            <line x1="0" y1="2" x2="-22" y2="-22" stroke-width="7"/>
            <line x1="0" y1="2" x2="22" y2="-22" stroke-width="7"/>
            <line x1="-14" y1="-26" x2="-26" y2="-14" stroke="#0e7490" stroke-width="5"/>
            <line x1="14" y1="-26" x2="26" y2="-14" stroke="#0e7490" stroke-width="5"/>
          </g>
        `;
      }
    },
    {
      id: "red-blood-cell",
      name: "Red Blood Cell",
      category: "microbes",
      keywords: "erythrocyte oxygen hemoglobin blood circulatory",
      defaultColor: "#dc2626",
      defaultScale: 0.9,
      radius: 34,
      render: function (c) {
        return `
          <ellipse cx="0" cy="0" rx="34" ry="26" fill="${c}" stroke="#7f1d1d" stroke-width="2.6"/>
          <ellipse cx="0" cy="0" rx="18" ry="12" fill="#991b1b" fill-opacity="0.55"/>
          <path d="M-20,-12 A24,16 0 0,1 14,-14" fill="none" stroke="#fca5a5" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
        `;
      }
    },

    // ==================== 4. ANATOMY, PLANTS & DIAGRAMS ====================
    {
      id: "neuron",
      name: "Neuron",
      category: "anatomy",
      keywords: "nerve brain axon dendrite synapse impulse",
      defaultColor: "#f59e0b",
      defaultScale: 1.15,
      radius: 56,
      render: function (c) {
        return `
          <g stroke="${c}" stroke-linecap="round" fill="none">
            <line x1="-28" y1="0" x2="36" y2="0" stroke-width="4"/>
            <path d="M-36,0 L-54,-18 M-36,0 L-56,0 M-36,0 L-52,18 M-32,-8 L-44,-24 M-32,8 L-44,24" stroke-width="2.5"/>
            <path d="M36,0 L52,-14 M36,0 L56,0 M36,0 L52,14" stroke-width="2.5"/>
          </g>
          <rect x="-12" y="-7" width="14" height="14" rx="5" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>
          <rect x="6" y="-7" width="14" height="14" rx="5" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>
          <rect x="24" y="-7" width="12" height="14" rx="5" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>
          <circle cx="-32" cy="0" r="14" fill="${c}" stroke="#92400e" stroke-width="2.4"/>
          <circle cx="-32" cy="0" r="5.5" fill="#78350f"/>
        `;
      }
    },
    {
      id: "heart",
      name: "Heart",
      category: "anatomy",
      keywords: "circulatory organ blood pump",
      defaultColor: "#e11d48",
      defaultScale: 0.95,
      radius: 40,
      render: function (c) {
        return `
          <path d="M-8,-22 L-8,-36 L2,-36 L2,-20" fill="#2563eb" stroke="#1e3a8a" stroke-width="2"/>
          <path d="M6,-20 C6,-36 22,-36 22,-22" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
          <path d="M0,34 C-32,14 -38,-14 -20,-24 C-10,-30 0,-20 0,-12 C0,-20 10,-30 20,-24 C38,-14 32,14 0,34 Z"
            fill="${c}" stroke="#881337" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M-16,-12 C-20,-4 -18,6 -10,14" fill="none" stroke="#fda4af" stroke-opacity="0.6" stroke-width="3" stroke-linecap="round"/>
        `;
      }
    },
    {
      id: "lungs",
      name: "Lungs",
      category: "anatomy",
      keywords: "respiratory breathing oxygen co2 trachea",
      defaultColor: "#fb7185",
      defaultScale: 1,
      radius: 44,
      render: function (c) {
        return `
          <path d="M0,-38 L0,-10 M0,-14 L-16,-2 M0,-14 L16,-2" fill="none" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
          <path d="M-8,-20 C-26,-20 -40,2 -36,24 C-34,34 -14,34 -8,22 Z" fill="${c}" stroke="#be123c" stroke-width="2.4"/>
          <path d="M8,-20 C26,-20 40,2 36,24 C34,34 14,34 8,22 Z" fill="${c}" stroke="#be123c" stroke-width="2.4"/>
        `;
      }
    },
    {
      id: "leaf",
      name: "Plant Leaf",
      category: "anatomy",
      keywords: "photosynthesis plant chlorophyll botany",
      defaultColor: "#22c55e",
      defaultScale: 1.05,
      radius: 44,
      render: function (c) {
        return `
          <path d="M-40,20 C-36,-18 2,-36 42,-28 C38,14 4,36 -40,20 Z" fill="${c}" stroke="#15803d" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M-46,24 C-16,8 10,-6 34,-22" fill="none" stroke="#14532d" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M-14,8 L-18,-8 M2,-2 L-2,-16 M16,-10 L14,-20 M-6,4 L10,10 M10,-5 L24,0" fill="none" stroke="#14532d" stroke-opacity="0.7" stroke-width="1.8" stroke-linecap="round"/>
        `;
      }
    },
    {
      id: "sun",
      name: "Sunlight Energy",
      category: "anatomy",
      keywords: "light photon photosynthesis energy ecology",
      defaultColor: "#facc15",
      defaultScale: 0.9,
      radius: 40,
      render: function (c) {
        var rays = [];
        for (var i = 0; i < 8; i++) {
          var a = (i * Math.PI) / 4;
          rays.push(
            `<line x1="${(Math.cos(a) * 26).toFixed(1)}" y1="${(Math.sin(a) * 26).toFixed(1)}" x2="${(Math.cos(a) * 38).toFixed(1)}" y2="${(Math.sin(a) * 38).toFixed(1)}" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`
          );
        }
        return `
          ${rays.join("")}
          <circle cx="0" cy="0" r="20" fill="${c}" stroke="#d97706" stroke-width="2.8"/>
        `;
      }
    },
    {
      id: "arrow-straight",
      name: "Process Arrow",
      category: "anatomy",
      keywords: "diagram flow direction reaction pathway pointer",
      defaultColor: "#10b981",
      defaultScale: 1,
      radius: 46,
      render: function (c) {
        return `
          <line x1="-44" y1="0" x2="26" y2="0" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
          <polygon points="44,0 20,-15 20,15" fill="${c}"/>
        `;
      }
    },
    {
      id: "arrow-curved",
      name: "Curved Arrow",
      category: "anatomy",
      keywords: "cycle diagram pathway feedback loop",
      defaultColor: "#06b6d4",
      defaultScale: 1,
      radius: 44,
      render: function (c) {
        return `
          <path d="M-36,16 C-26,-22 18,-26 32,0" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>
          <polygon points="40,12 18,3 35,-10" fill="${c}"/>
        `;
      }
    },
    {
      id: "label-box",
      name: "Text Callout",
      category: "anatomy",
      keywords: "text label annotation diagram explain note",
      defaultColor: "#0f172a",
      defaultScale: 1,
      radius: 56,
      isTextSprite: true,
      render: function (c, label) {
        var text = escapeXml(label || "Concept Label");
        var width = Math.max(110, Math.min(280, text.length * 8.2 + 28));
        var half = width / 2;
        return `
          <rect x="${-half}" y="-20" width="${width}" height="40" rx="10" fill="${c}" fill-opacity="0.92" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="600" fill="#ffffff" font-family="Inter, sans-serif">${text}</text>
        `;
      }
    },
    {
      id: "speech-bubble",
      name: "Speech Bubble",
      category: "anatomy",
      keywords: "character talk dialogue explain comic",
      defaultColor: "#ffffff",
      defaultScale: 1,
      radius: 56,
      isTextSprite: true,
      render: function (c, label) {
        var text = escapeXml(label || "Hi! I'm a cell!");
        var width = Math.max(120, Math.min(280, text.length * 8 + 30));
        var half = width / 2;
        return `
          <path d="M${-half + 12},-22 L${half - 12},-22 Q${half},-22 ${half},-10 L${half},10 Q${half},22 ${half - 12},22 L-6,22 L-18,34 L-16,22 L${-half + 12},22 Q${-half},22 ${-half},10 L${-half},-10 Q${-half},-22 ${-half + 12},-22 Z"
            fill="${c}" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
          <text x="0" y="4" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a" font-family="Inter, sans-serif">${text}</text>
        `;
      }
    },
    {
      id: "highlight-ring",
      name: "Focus Ring",
      category: "anatomy",
      keywords: "highlight circle spotlight emphasis",
      defaultColor: "#f59e0b",
      defaultScale: 1.1,
      radius: 44,
      render: function (c) {
        return `
          <circle cx="0" cy="0" r="40" fill="${c}" fill-opacity="0.08" stroke="${c}" stroke-width="4" stroke-dasharray="10 6"/>
        `;
      }
    }
  ];

  const SPRITE_MAP = {};
  SPRITES.forEach(function (s) {
    SPRITE_MAP[s.id] = s;
  });

  function getSpriteDef(id) {
    return SPRITE_MAP[id] || SPRITES[0];
  }

  function renderSpriteMarkup(spriteId, color, label, labelColor, includeLabel) {
    var def = getSpriteDef(spriteId);
    var fill = color || def.defaultColor;
    var inner = def.render(fill, label);
    var labelSvg = "";
    if (includeLabel !== false && !def.isTextSprite && label && label.trim()) {
      var safe = escapeXml(label.trim());
      var yPos = (def.radius || 42) + 18;
      var col = labelColor || "#0f172a";
      labelSvg = `<text x="0" y="${yPos}" text-anchor="middle" font-size="13" font-weight="700" fill="${col}" font-family="Inter, -apple-system, sans-serif">${safe}</text>`;
    }
    return inner + labelSvg;
  }

  global.BioSprites = {
    BACKDROPS: BACKDROPS,
    SPRITES: SPRITES,
    getSpriteDef: getSpriteDef,
    renderSpriteMarkup: renderSpriteMarkup,
    escapeXml: escapeXml
  };
})(window);
