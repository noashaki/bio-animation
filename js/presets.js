/**
 * BioAnim Studio — Starter Biology Animation Templates
 */
(function (global) {
  "use strict";

  const TEMPLATES = [
    {
      id: "tpl-photosynthesis",
      title: "Photosynthesis in a Chloroplast",
      description: "Shows sunlight, CO₂, and water entering a chloroplast to produce glucose sugar and oxygen gas.",
      duration: 8,
      backdrop: "chloroplast",
      captions: [
        {
          id: "cap-1",
          start: 0,
          end: 2.6,
          text: "1. Sunlight, carbon dioxide (CO₂), and water (H₂O) arrive at the plant's chloroplast."
        },
        {
          id: "cap-2",
          start: 2.7,
          end: 5.2,
          text: "2. Inside the chloroplast, chlorophyll captures light energy to rearrange these molecules."
        },
        {
          id: "cap-3",
          start: 5.3,
          end: 8.0,
          text: "3. Glucose (C₆H₁₂O₆) is created for plant food, and Oxygen (O₂) is released into the air!"
        }
      ],
      objects: [
        {
          id: "obj-sun",
          spriteId: "sun",
          name: "Sunlight",
          label: "Light Energy",
          color: "#facc15",
          motion: "spin",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 140, y: 105, scale: 1.0, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 3.5, x: 160, y: 115, scale: 1.15, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 8, x: 140, y: 105, scale: 1.0, rotation: 0, opacity: 1, easing: "easeInOut" }
          ]
        },
        {
          id: "obj-chloro",
          spriteId: "chloroplast",
          name: "Chloroplast",
          label: "Chloroplast",
          color: "#15803d",
          motion: "pulse",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 480, y: 255, scale: 2.15, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 4, x: 480, y: 255, scale: 2.35, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 8, x: 480, y: 255, scale: 2.15, rotation: 0, opacity: 1, easing: "easeInOut" }
          ]
        },
        {
          id: "obj-co2",
          spriteId: "co2",
          name: "CO₂ Input",
          label: "CO₂",
          color: "#64748b",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 145, y: 235, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 3.2, x: 435, y: 235, scale: 0.75, rotation: 15, opacity: 1, easing: "easeInOut" },
            { t: 4.0, x: 480, y: 255, scale: 0.3, rotation: 30, opacity: 0, easing: "easeOut" }
          ]
        },
        {
          id: "obj-h2o",
          spriteId: "water",
          name: "Water Input",
          label: "H₂O",
          color: "#0ea5e9",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 170, y: 395, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 3.2, x: 440, y: 295, scale: 0.75, rotation: -15, opacity: 1, easing: "easeInOut" },
            { t: 4.0, x: 480, y: 255, scale: 0.3, rotation: -20, opacity: 0, easing: "easeOut" }
          ]
        },
        {
          id: "obj-arrow-light",
          spriteId: "arrow-straight",
          name: "Light Ray",
          label: "",
          color: "#f59e0b",
          motion: "none",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 255, y: 155, scale: 0.85, rotation: 28, opacity: 0.25, easing: "easeInOut" },
            { t: 2.2, x: 315, y: 185, scale: 0.95, rotation: 28, opacity: 1, easing: "easeInOut" },
            { t: 4.4, x: 345, y: 200, scale: 0.85, rotation: 28, opacity: 0.2, easing: "easeInOut" }
          ]
        },
        {
          id: "obj-glucose",
          spriteId: "glucose",
          name: "Glucose Output",
          label: "Glucose",
          color: "#f97316",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 480, y: 255, scale: 0.3, rotation: 0, opacity: 0, easing: "step" },
            { t: 4.4, x: 495, y: 255, scale: 0.4, rotation: 0, opacity: 0, easing: "easeOut" },
            { t: 6.5, x: 770, y: 315, scale: 1.15, rotation: 15, opacity: 1, easing: "bounce" },
            { t: 8.0, x: 800, y: 315, scale: 1.15, rotation: 0, opacity: 1, easing: "easeInOut" }
          ]
        },
        {
          id: "obj-o2",
          spriteId: "oxygen",
          name: "Oxygen Output",
          label: "O₂ Gas",
          color: "#38bdf8",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 480, y: 240, scale: 0.3, rotation: 0, opacity: 0, easing: "step" },
            { t: 4.4, x: 500, y: 240, scale: 0.4, rotation: 0, opacity: 0, easing: "easeOut" },
            { t: 6.8, x: 785, y: 150, scale: 1.05, rotation: -12, opacity: 1, easing: "easeOut" },
            { t: 8.0, x: 825, y: 120, scale: 1.05, rotation: -5, opacity: 1, easing: "easeInOut" }
          ]
        }
      ]
    },
    {
      id: "tpl-immune-defense",
      title: "Immune Response: Antibodies & Macrophage",
      description: "Antibodies tag an invading virus in the bloodstream so a macrophage can engulf and destroy it.",
      duration: 8,
      backdrop: "bloodstream",
      captions: [
        {
          id: "cap-imm-1",
          start: 0,
          end: 2.4,
          text: "1. A virus enters the bloodstream alongside healthy red blood cells."
        },
        {
          id: "cap-imm-2",
          start: 2.5,
          end: 5.0,
          text: "2. Y-shaped antibodies recognize and lock onto the virus's surface spikes."
        },
        {
          id: "cap-imm-3",
          start: 5.1,
          end: 8.0,
          text: "3. A macrophage white blood cell detects the tagged virus and engulfs it (phagocytosis)!"
        }
      ],
      objects: [
        {
          id: "imm-rbc-1",
          spriteId: "red-blood-cell",
          name: "Red Blood Cell 1",
          label: "",
          color: "#dc2626",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 140, y: 130, scale: 0.8, rotation: -10, opacity: 0.8, easing: "linear" },
            { t: 8, x: 860, y: 150, scale: 0.8, rotation: 25, opacity: 0.8, easing: "linear" }
          ]
        },
        {
          id: "imm-rbc-2",
          spriteId: "red-blood-cell",
          name: "Red Blood Cell 2",
          label: "",
          color: "#dc2626",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 320, y: 400, scale: 0.72, rotation: 15, opacity: 0.75, easing: "linear" },
            { t: 8, x: 920, y: 380, scale: 0.72, rotation: -15, opacity: 0.75, easing: "linear" }
          ]
        },
        {
          id: "imm-virus",
          spriteId: "virus",
          name: "Invading Virus",
          label: "Virus",
          color: "#ef4444",
          motion: "wiggle",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 140, y: 260, scale: 1.05, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 2.4, x: 470, y: 255, scale: 1.05, rotation: 40, opacity: 1, easing: "easeInOut" },
            { t: 5.5, x: 470, y: 255, scale: 1.0, rotation: 40, opacity: 1, easing: "easeInOut" },
            { t: 7.0, x: 540, y: 255, scale: 0.25, rotation: 90, opacity: 0, easing: "easeIn" }
          ]
        },
        {
          id: "imm-ab1",
          spriteId: "antibody",
          name: "Antibody 1",
          label: "Antibody",
          color: "#06b6d4",
          motion: "none",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 470, y: 80, scale: 0.8, rotation: 180, opacity: 0, easing: "easeOut" },
            { t: 2.3, x: 470, y: 105, scale: 0.85, rotation: 180, opacity: 1, easing: "easeOut" },
            { t: 4.0, x: 470, y: 205, scale: 0.85, rotation: 180, opacity: 1, easing: "bounce" },
            { t: 6.8, x: 530, y: 245, scale: 0.3, rotation: 180, opacity: 0, easing: "easeIn" }
          ]
        },
        {
          id: "imm-ab2",
          spriteId: "antibody",
          name: "Antibody 2",
          label: "",
          color: "#06b6d4",
          motion: "none",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 470, y: 420, scale: 0.8, rotation: 0, opacity: 0, easing: "easeOut" },
            { t: 2.6, x: 470, y: 400, scale: 0.85, rotation: 0, opacity: 1, easing: "easeOut" },
            { t: 4.2, x: 470, y: 308, scale: 0.85, rotation: 0, opacity: 1, easing: "bounce" },
            { t: 6.8, x: 530, y: 265, scale: 0.3, rotation: 0, opacity: 0, easing: "easeIn" }
          ]
        },
        {
          id: "imm-wbc",
          spriteId: "macrophage",
          name: "Macrophage",
          label: "Macrophage",
          color: "#3b82f6",
          motion: "pulse",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 840, y: 255, scale: 1.5, rotation: 0, opacity: 0.9, easing: "easeInOut" },
            { t: 4.6, x: 775, y: 255, scale: 1.55, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 6.8, x: 525, y: 255, scale: 1.85, rotation: -8, opacity: 1, easing: "easeInOut" },
            { t: 8.0, x: 525, y: 255, scale: 1.65, rotation: 0, opacity: 1, easing: "easeInOut" }
          ]
        }
      ]
    },
    {
      id: "tpl-enzyme",
      title: "Enzyme–Substrate Lock & Key",
      description: "Demonstrates how a specific substrate binds an enzyme's active site to catalyze a reaction.",
      duration: 7,
      backdrop: "lab",
      captions: [
        {
          id: "cap-enz-1",
          start: 0,
          end: 2.2,
          text: "1. A substrate molecule approaches the matching active site of an enzyme."
        },
        {
          id: "cap-enz-2",
          start: 2.3,
          end: 4.5,
          text: "2. They bind tightly to form an Enzyme–Substrate Complex (Lock & Key model)."
        },
        {
          id: "cap-enz-3",
          start: 4.6,
          end: 7.0,
          text: "3. The reaction completes, releasing a new product while the enzyme stays unchanged!"
        }
      ],
      objects: [
        {
          id: "enz-main",
          spriteId: "enzyme",
          name: "Enzyme",
          label: "Enzyme",
          color: "#8b5cf6",
          motion: "pulse",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 375, y: 255, scale: 1.75, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 3.4, x: 375, y: 255, scale: 1.85, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 7.0, x: 375, y: 255, scale: 1.75, rotation: 0, opacity: 1, easing: "easeInOut" }
          ]
        },
        {
          id: "enz-sub",
          spriteId: "substrate",
          name: "Substrate",
          label: "Substrate",
          color: "#f59e0b",
          motion: "none",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 740, y: 255, scale: 1.45, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 2.5, x: 432, y: 255, scale: 1.45, rotation: 0, opacity: 1, easing: "bounce" },
            { t: 4.3, x: 432, y: 255, scale: 1.45, rotation: 0, opacity: 1, easing: "easeOut" },
            { t: 4.8, x: 445, y: 255, scale: 1.0, rotation: 0, opacity: 0, easing: "easeOut" }
          ]
        },
        {
          id: "enz-ring",
          spriteId: "highlight-ring",
          name: "Active Site Focus",
          label: "Active Site",
          color: "#10b981",
          motion: "spin",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 435, y: 255, scale: 1.1, rotation: 0, opacity: 0, easing: "easeInOut" },
            { t: 2.5, x: 435, y: 255, scale: 1.25, rotation: 0, opacity: 0.9, easing: "easeInOut" },
            { t: 4.4, x: 435, y: 255, scale: 1.35, rotation: 0, opacity: 0.9, easing: "easeInOut" },
            { t: 5.2, x: 435, y: 255, scale: 1.5, rotation: 0, opacity: 0, easing: "easeOut" }
          ]
        },
        {
          id: "enz-prod",
          spriteId: "protein",
          name: "Reaction Product",
          label: "New Product",
          color: "#10b981",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 460, y: 255, scale: 0.4, rotation: 0, opacity: 0, easing: "step" },
            { t: 4.5, x: 460, y: 255, scale: 0.5, rotation: 0, opacity: 0, easing: "easeOut" },
            { t: 6.5, x: 745, y: 245, scale: 1.25, rotation: 12, opacity: 1, easing: "bounce" }
          ]
        }
      ]
    },
    {
      id: "tpl-respiration",
      title: "Cellular Respiration & ATP",
      description: "Glucose and oxygen enter a mitochondrion to generate bursts of ATP cellular energy.",
      duration: 8,
      backdrop: "cytoplasm",
      captions: [
        {
          id: "cap-resp-1",
          start: 0,
          end: 2.8,
          text: "1. Glucose and Oxygen (O₂) travel from the cytoplasm into the mitochondrion."
        },
        {
          id: "cap-resp-2",
          start: 2.9,
          end: 5.5,
          text: "2. Cellular respiration breaks down glucose along the folded cristae membranes."
        },
        {
          id: "cap-resp-3",
          start: 5.6,
          end: 8.0,
          text: "3. Huge bursts of ATP energy are produced, releasing CO₂ and water as byproducts."
        }
      ],
      objects: [
        {
          id: "resp-mito",
          spriteId: "mitochondrion",
          name: "Mitochondrion",
          label: "Mitochondrion",
          color: "#ea580c",
          motion: "pulse",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 480, y: 255, scale: 2.2, rotation: -6, opacity: 1, easing: "easeInOut" },
            { t: 4.5, x: 480, y: 255, scale: 2.4, rotation: -6, opacity: 1, easing: "easeInOut" },
            { t: 8.0, x: 480, y: 255, scale: 2.2, rotation: -6, opacity: 1, easing: "easeInOut" }
          ]
        },
        {
          id: "resp-gluc",
          spriteId: "glucose",
          name: "Glucose",
          label: "Glucose",
          color: "#f97316",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 150, y: 195, scale: 1.05, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 3.0, x: 455, y: 245, scale: 0.7, rotation: 25, opacity: 1, easing: "easeInOut" },
            { t: 3.8, x: 480, y: 255, scale: 0.25, rotation: 45, opacity: 0, easing: "easeIn" }
          ]
        },
        {
          id: "resp-o2",
          spriteId: "oxygen",
          name: "Oxygen",
          label: "O₂",
          color: "#38bdf8",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 155, y: 335, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: 3.0, x: 455, y: 270, scale: 0.7, rotation: -20, opacity: 1, easing: "easeInOut" },
            { t: 3.8, x: 480, y: 255, scale: 0.25, rotation: -35, opacity: 0, easing: "easeIn" }
          ]
        },
        {
          id: "resp-atp1",
          spriteId: "atp",
          name: "ATP Burst 1",
          label: "Energy!",
          color: "#eab308",
          motion: "pulse",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 490, y: 240, scale: 0.2, rotation: 0, opacity: 0, easing: "step" },
            { t: 4.5, x: 490, y: 240, scale: 0.3, rotation: 0, opacity: 0, easing: "bounce" },
            { t: 6.4, x: 755, y: 150, scale: 1.2, rotation: 15, opacity: 1, easing: "bounce" }
          ]
        },
        {
          id: "resp-atp2",
          spriteId: "atp",
          name: "ATP Burst 2",
          label: "",
          color: "#eab308",
          motion: "pulse",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 495, y: 265, scale: 0.2, rotation: 0, opacity: 0, easing: "step" },
            { t: 4.8, x: 495, y: 265, scale: 0.3, rotation: 0, opacity: 0, easing: "bounce" },
            { t: 6.8, x: 815, y: 265, scale: 1.05, rotation: -12, opacity: 1, easing: "bounce" }
          ]
        },
        {
          id: "resp-co2",
          spriteId: "co2",
          name: "CO₂ Waste",
          label: "CO₂",
          color: "#64748b",
          motion: "float",
          flipX: false,
          hidden: false,
          locked: false,
          keyframes: [
            { t: 0, x: 490, y: 270, scale: 0.2, rotation: 0, opacity: 0, easing: "step" },
            { t: 5.0, x: 495, y: 275, scale: 0.35, rotation: 0, opacity: 0, easing: "easeOut" },
            { t: 7.4, x: 765, y: 380, scale: 0.95, rotation: 8, opacity: 1, easing: "easeOut" }
          ]
        }
      ]
    }
  ];

  function cloneProject(proj) {
    return JSON.parse(JSON.stringify(proj));
  }

  function createBlankProject() {
    return {
      id: "anim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      title: "Untitled Biology Animation",
      description: "",
      duration: 8,
      backdrop: "lab",
      updatedAt: Date.now(),
      captions: [],
      objects: []
    };
  }

  global.BioPresets = {
    TEMPLATES: TEMPLATES,
    cloneProject: cloneProject,
    createBlankProject: createBlankProject
  };
})(window);
