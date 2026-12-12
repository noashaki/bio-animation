/**
 * BioAnim Studio — Offline Smart AI Biology Animation Generator
 * Zero API keys required. Matches 15+ biology concept blueprints AND dynamically
 * synthesizes custom scenes from any free-text biology prompt.
 */
(function (global) {
  "use strict";

  const PROMPT_SUGGESTIONS = [
    "How mRNA carries instructions from the nucleus to a ribosome to build a protein",
    "Explain mitosis and cell division step by step",
    "Show osmosis of water molecules across a cell membrane",
    "How a bacteriophage infects a bacterium",
    "Gas exchange of oxygen and CO2 in the lungs",
    "Nerve impulse traveling along a neuron",
    "Compare a plant cell and an animal cell",
    "DNA replication inside the nucleus",
    "Golgi apparatus packaging proteins for secretion",
    "Heart pumping oxygenated red blood cells"
  ];

  // Rich synonym dictionary mapping natural words -> sprite IDs
  const ENTITY_SYNONYMS = [
    { id: "plant-cell", terms: ["plant cell", "cell wall", "vacuole", "turgor"] },
    { id: "animal-cell", terms: ["animal cell", "eukaryotic cell", "daughter cell", "mitosis", "meiosis", "cell division"] },
    { id: "chloroplast", terms: ["chloroplast", "chlorophyll", "thylakoid", "grana"] },
    { id: "mitochondrion", terms: ["mitochondrion", "mitochondria", "powerhouse", "cristae", "respiration"] },
    { id: "nucleus", terms: ["nucleus", "nucleolus", "nuclear", "chromatin"] },
    { id: "ribosome", terms: ["ribosome", "translation", "translate", "polypeptide"] },
    { id: "golgi", terms: ["golgi", "secretion", "exocytosis", "packaging", "vesicle"] },
    { id: "membrane", terms: ["membrane", "bilayer", "phospholipid", "osmosis", "diffusion", "semi-permeable", "transport"] },
    { id: "dna", terms: ["dna", "double helix", "gene", "genes", "genetic", "chromosome", "replication"] },
    { id: "mrna", terms: ["mrna", "rna", "messenger rna", "transcription", "codon"] },
    { id: "enzyme", terms: ["enzyme", "catalyst", "active site", "catalyze", "lock and key"] },
    { id: "substrate", terms: ["substrate", "reactant", "binding"] },
    { id: "protein", terms: ["protein", "amino acid", "polypeptide", "enzyme product"] },
    { id: "atp", terms: ["atp", "energy", "adenosine", "impulse", "signal", "electric"] },
    { id: "glucose", terms: ["glucose", "sugar", "carbohydrate", "starch", "c6h12o6"] },
    { id: "oxygen", terms: ["oxygen", "o2", "o₂", "aerobic", "inhale"] },
    { id: "co2", terms: ["co2", "co₂", "carbon dioxide", "exhale"] },
    { id: "water", terms: ["water", "h2o", "h₂o", "hydration", "fluid", "osmosis"] },
    { id: "phage", terms: ["bacteriophage", "phage"] },
    { id: "virus", terms: ["virus", "viral", "coronavirus", "pathogen", "spike protein", "infection"] },
    { id: "bacterium", terms: ["bacterium", "bacteria", "germ", "germs", "prokaryote", "microbe", "antibiotic"] },
    { id: "macrophage", terms: ["macrophage", "white blood cell", "wbc", "phagocyte", "phagocytosis", "immune cell"] },
    { id: "antibody", terms: ["antibody", "antibodies", "igg", "antigen", "immune"] },
    { id: "red-blood-cell", terms: ["red blood cell", "rbc", "erythrocyte", "bloodstream", "blood cell", "hemoglobin"] },
    { id: "neuron", terms: ["neuron", "nerve", "axon", "dendrite", "synapse", "brain", "reflex"] },
    { id: "heart", terms: ["heart", "cardiac", "circulatory", "pump", "artery", "vein", "heartbeat"] },
    { id: "lungs", terms: ["lungs", "lung", "respiratory", "breathing", "breathe", "alveoli", "trachea"] },
    { id: "leaf", terms: ["leaf", "leaves", "plant", "photosynthesis", "stomata"] },
    { id: "sun", terms: ["sun", "sunlight", "light energy", "solar", "photon"] },
    { id: "speech-bubble", terms: ["speech", "talk", "say", "dialogue", "conversation"] },
    { id: "label-box", terms: ["label", "callout", "title", "sign"] },
    { id: "highlight-ring", terms: ["highlight", "focus", "spotlight"] }
  ];

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function makeObj(spriteId, name, label, color, motion, keyframes, extra) {
    var def = BioSprites.getSpriteDef(spriteId);
    return Object.assign(
      {
        id: uid("obj"),
        spriteId: spriteId,
        name: name || def.name,
        label: label !== undefined ? label : def.name,
        color: color || def.defaultColor,
        motion: motion || "none",
        flipX: false,
        hidden: false,
        locked: false,
        keyframes: keyframes
      },
      extra || {}
    );
  }

  function makeCaptions(steps, duration) {
    var count = steps.length;
    if (count === 0) return [];
    var slice = duration / count;
    return steps.map(function (text, i) {
      var start = BioEngine.roundTime(i * slice);
      var end = BioEngine.roundTime(i === count - 1 ? duration : (i + 1) * slice - 0.1);
      return {
        id: uid("cap"),
        start: start,
        end: Math.max(start + 0.5, end),
        text: text
      };
    });
  }

  function scaleProjectDuration(proj, targetDuration) {
    if (!targetDuration || targetDuration === proj.duration) return proj;
    var factor = targetDuration / Math.max(1, proj.duration);
    proj.duration = targetDuration;
    (proj.objects || []).forEach(function (obj) {
      (obj.keyframes || []).forEach(function (kf) {
        kf.t = BioEngine.roundTime(kf.t * factor);
      });
    });
    (proj.captions || []).forEach(function (cap) {
      cap.start = BioEngine.roundTime(cap.start * factor);
      cap.end = BioEngine.roundTime(cap.end * factor);
    });
    return proj;
  }

  function pickLevelText(level, simple, standard, detailed) {
    if (level === "simple") return simple;
    if (level === "detailed") return detailed;
    return standard;
  }

  // ==================== CURATED BIOLOGY BLUEPRINTS ====================
  const BLUEPRINTS = [
    {
      id: "protein-synthesis",
      keywords: ["protein synthesis", "transcription", "translation", "mrna", "ribosome", "make protein", "build protein", "central dogma"],
      build: function (level) {
        return {
          title: "Protein Synthesis (Transcription & Translation)",
          description: "AI-generated animation showing DNA transcription to mRNA inside the nucleus and translation into a protein at a ribosome.",
          duration: 9,
          backdrop: "cytoplasm",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. Inside the nucleus, DNA holds the recipe and makes a copy called mRNA.",
                "1. Transcription: Inside the nucleus, DNA's genetic code is copied onto an mRNA strand.",
                "1. Transcription: RNA polymerase transcribes a coding DNA sequence into messenger RNA (mRNA) inside the nucleus."
              ),
              pickLevelText(
                level,
                "2. The mRNA leaves the nucleus and travels across the cell to a ribosome.",
                "2. The mRNA exits through a nuclear pore and travels through the cytoplasm to a ribosome.",
                "2. Mature mRNA exits via nuclear pores and docks with the small and large subunits of a cytosolic ribosome."
              ),
              pickLevelText(
                level,
                "3. The ribosome reads the mRNA instructions and builds a brand-new folded protein!",
                "3. Translation: The ribosome reads mRNA codons and assembles a folded functional protein!",
                "3. Translation: Ribosomal decoding of mRNA codons catalyzes peptide bond formation, yielding a folded polypeptide!"
              )
            ],
            9
          ),
          objects: [
            makeObj("nucleus", "Nucleus", "Nucleus", "#7c3aed", "pulse", [
              { t: 0, x: 185, y: 245, scale: 2.0, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 9, x: 185, y: 245, scale: 2.0, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("dna", "DNA Template", "DNA", "#2563eb", "float", [
              { t: 0, x: 185, y: 240, scale: 1.0, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 2.5, x: 185, y: 240, scale: 1.15, rotation: 8, opacity: 1, easing: "easeInOut" },
              { t: 9, x: 185, y: 240, scale: 1.0, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("mrna", "mRNA Messenger", "mRNA", "#ec4899", "float", [
              { t: 0, x: 205, y: 245, scale: 0.4, rotation: 0, opacity: 0, easing: "easeOut" },
              { t: 1.8, x: 245, y: 245, scale: 0.95, rotation: 0, opacity: 1, easing: "easeOut" },
              { t: 5.2, x: 565, y: 255, scale: 1.05, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 9, x: 585, y: 255, scale: 1.05, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("ribosome", "Ribosome", "Ribosome", "#0284c7", "pulse", [
              { t: 0, x: 585, y: 250, scale: 1.75, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 6.2, x: 585, y: 250, scale: 1.9, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 9, x: 585, y: 250, scale: 1.75, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("arrow-straight", "Path Arrow", "", "#10b981", "none", [
              { t: 0, x: 390, y: 245, scale: 0.9, rotation: 0, opacity: 0.15, easing: "easeInOut" },
              { t: 3.5, x: 405, y: 245, scale: 1.0, rotation: 0, opacity: 0.95, easing: "easeInOut" },
              { t: 5.5, x: 420, y: 245, scale: 0.9, rotation: 0, opacity: 0.25, easing: "easeInOut" }
            ]),
            makeObj("protein", "New Protein", "Folded Protein", "#14b8a6", "float", [
              { t: 0, x: 605, y: 240, scale: 0.2, rotation: 0, opacity: 0, easing: "step" },
              { t: 5.8, x: 615, y: 240, scale: 0.35, rotation: 0, opacity: 0, easing: "bounce" },
              { t: 8.2, x: 815, y: 220, scale: 1.35, rotation: 15, opacity: 1, easing: "bounce" }
            ])
          ]
        };
      }
    },
    {
      id: "mitosis",
      keywords: ["mitosis", "cell division", "divide", "daughter cell", "cytokinesis", "meiosis", "splitting cell"],
      build: function (level) {
        return {
          title: "Mitosis & Cell Division",
          description: "AI-generated animation illustrating DNA duplication and cell division into two identical daughter cells.",
          duration: 9,
          backdrop: "microscope",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. A parent cell prepares to divide by copying its DNA inside the nucleus.",
                "1. Interphase & Prophase: The parent cell duplicates its DNA so each new cell gets a complete copy.",
                "1. S-Phase & Prophase: Chromosomal DNA replicates into sister chromatids as the cell prepares for mitosis."
              ),
              pickLevelText(
                level,
                "2. The copied DNA strands line up and pull apart to opposite sides of the cell.",
                "2. Metaphase & Anaphase: Chromosomes align in the center and separate toward opposite poles.",
                "2. Metaphase & Anaphase: Spindle fibers align chromatids at the metaphase plate and pull them to opposite poles."
              ),
              pickLevelText(
                level,
                "3. The cell pinches in half, forming two identical daughter cells!",
                "3. Telophase & Cytokinesis: The cell membrane pinches inward, creating two identical daughter cells!",
                "3. Telophase & Cytokinesis: Nuclear envelopes reform and cleavage divides the cytoplasm into two diploid daughter cells."
              )
            ],
            9
          ),
          objects: [
            makeObj("animal-cell", "Parent Cell", "Parent Cell", "#f59e0b", "pulse", [
              { t: 0, x: 480, y: 245, scale: 2.0, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4.5, x: 480, y: 245, scale: 2.35, rotation: 0, opacity: 0.9, easing: "easeInOut" },
              { t: 6.2, x: 480, y: 245, scale: 2.4, rotation: 0, opacity: 0, easing: "easeOut" }
            ]),
            makeObj("animal-cell", "Daughter Cell 1", "Daughter Cell 1", "#10b981", "pulse", [
              { t: 0, x: 480, y: 245, scale: 1.2, rotation: 0, opacity: 0, easing: "step" },
              { t: 5.2, x: 450, y: 245, scale: 1.5, rotation: 0, opacity: 0.6, easing: "easeOut" },
              { t: 8.2, x: 270, y: 245, scale: 1.75, rotation: 0, opacity: 1, easing: "bounce" }
            ]),
            makeObj("animal-cell", "Daughter Cell 2", "Daughter Cell 2", "#10b981", "pulse", [
              { t: 0, x: 480, y: 245, scale: 1.2, rotation: 0, opacity: 0, easing: "step" },
              { t: 5.2, x: 510, y: 245, scale: 1.5, rotation: 0, opacity: 0.6, easing: "easeOut" },
              { t: 8.2, x: 690, y: 245, scale: 1.75, rotation: 0, opacity: 1, easing: "bounce" }
            ]),
            makeObj("dna", "DNA Copy 1", "DNA", "#38bdf8", "float", [
              { t: 0, x: 480, y: 245, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 2.8, x: 455, y: 245, scale: 1.0, rotation: -10, opacity: 1, easing: "easeInOut" },
              { t: 5.5, x: 350, y: 245, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8.2, x: 265, y: 245, scale: 0.85, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("dna", "DNA Copy 2", "DNA", "#a78bfa", "float", [
              { t: 0, x: 480, y: 245, scale: 0.5, rotation: 0, opacity: 0, easing: "easeOut" },
              { t: 2.2, x: 505, y: 245, scale: 1.0, rotation: 10, opacity: 1, easing: "bounce" },
              { t: 5.5, x: 610, y: 245, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8.2, x: 695, y: 245, scale: 0.85, rotation: 0, opacity: 1, easing: "easeInOut" }
            ])
          ]
        };
      }
    },
    {
      id: "osmosis",
      keywords: ["osmosis", "diffusion", "cell membrane", "phospholipid", "bilayer", "water transport", "semi-permeable", "concentration gradient"],
      build: function (level) {
        return {
          title: "Osmosis Across a Cell Membrane",
          description: "AI-generated animation showing water molecules moving across a semi-permeable phospholipid bilayer.",
          duration: 8,
          backdrop: "ocean",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. There are lots of water (H₂O) molecules on the left side of the cell membrane.",
                "1. High water concentration exists on the left side of the semi-permeable cell membrane.",
                "1. A water potential gradient forms across the selectively permeable phospholipid bilayer (hypotonic left vs. hypertonic right)."
              ),
              pickLevelText(
                level,
                "2. Water molecules slip through the membrane toward the less crowded side!",
                "2. Osmosis: Water molecules diffuse passively across the phospholipid bilayer toward lower water concentration.",
                "2. Passive osmosis drives net H₂O flux across the bilayer down its concentration gradient without ATP expenditure."
              ),
              pickLevelText(
                level,
                "3. Both sides now have an equal balance of water molecules (equilibrium)!",
                "3. Dynamic equilibrium is reached when water concentration balances on both sides of the membrane.",
                "3. Dynamic equilibrium (isotonic state) is achieved when water potential equalizes across the membrane."
              )
            ],
            8
          ),
          objects: [
            makeObj("membrane", "Membrane Top", "", "#0ea5e9", "none", [
              { t: 0, x: 480, y: 120, scale: 1.55, rotation: 90, opacity: 1, easing: "linear" }
            ]),
            makeObj("membrane", "Membrane Mid", "Phospholipid Bilayer", "#0ea5e9", "none", [
              { t: 0, x: 480, y: 265, scale: 1.55, rotation: 90, opacity: 1, easing: "linear" }
            ]),
            makeObj("membrane", "Membrane Bottom", "", "#0ea5e9", "none", [
              { t: 0, x: 480, y: 400, scale: 1.55, rotation: 90, opacity: 1, easing: "linear" }
            ]),
            makeObj("label-box", "High Label", "High H₂O", "#0284c7", "none", [
              { t: 0, x: 180, y: 72, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("label-box", "Low Label", "Low H₂O", "#475569", "none", [
              { t: 0, x: 780, y: 72, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("water", "Water 1", "H₂O", "#0ea5e9", "float", [
              { t: 0, x: 165, y: 180, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4.8, x: 745, y: 185, scale: 0.9, rotation: 15, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 760, y: 185, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("water", "Water 2", "H₂O", "#0ea5e9", "float", [
              { t: 0, x: 245, y: 265, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 5.5, x: 710, y: 270, scale: 0.9, rotation: -12, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 725, y: 270, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("water", "Water 3", "H₂O", "#0ea5e9", "float", [
              { t: 0, x: 185, y: 355, scale: 0.9, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 6.2, x: 785, y: 350, scale: 0.9, rotation: 10, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("water", "Water 4 (Left)", "H₂O", "#38bdf8", "float", [
              { t: 0, x: 120, y: 260, scale: 0.88, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 215, y: 240, scale: 0.88, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("water", "Water 5 (Left)", "H₂O", "#38bdf8", "float", [
              { t: 0, x: 275, y: 365, scale: 0.88, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 225, y: 345, scale: 0.88, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("glucose", "Solute (Blocked)", "Solute", "#f97316", "none", [
              { t: 0, x: 640, y: 230, scale: 0.85, rotation: 0, opacity: 0.9, easing: "easeInOut" },
              { t: 8, x: 640, y: 230, scale: 0.85, rotation: 0, opacity: 0.9, easing: "easeInOut" }
            ])
          ]
        };
      }
    },
    {
      id: "bacteriophage",
      keywords: ["bacteriophage", "phage", "virus infect bacteria", "lytic cycle", "viral dna"],
      build: function (level) {
        return {
          title: "Bacteriophage Infection (Lytic Cycle)",
          description: "AI-generated animation showing a bacteriophage landing on a bacterium and injecting viral DNA.",
          duration: 8,
          backdrop: "microscope",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. A bacteriophage virus flies in and lands on top of a bacterium.",
                "1. Attachment: A bacteriophage recognizes and attaches its tail fibers to a host bacterium.",
                "1. Adsorption: Bacteriophage tail fibers bind specific surface receptors on the prokaryotic host cell wall."
              ),
              pickLevelText(
                level,
                "2. The phage injects its DNA right inside the bacterium!",
                "2. Entry: The phage contracts its sheath and injects viral DNA into the bacterial cytoplasm.",
                "2. Penetration: Contractile sheath injection delivers viral nucleic acid across the peptidoglycan wall into the host."
              ),
              pickLevelText(
                level,
                "3. The bacterium is hijacked to build new copies of the phage virus!",
                "3. Biosynthesis & Assembly: The host bacterium is hijacked to replicate and assemble new phages!",
                "3. Lytic Replication: Host machinery transcribes viral genes and assembles progeny virions prior to cell lysis."
              )
            ],
            8
          ),
          objects: [
            makeObj("bacterium", "Host Bacterium", "Host Bacterium", "#22c55e", "wiggle", [
              { t: 0, x: 480, y: 315, scale: 2.3, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 5.5, x: 480, y: 315, scale: 2.45, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 480, y: 315, scale: 2.55, rotation: 0, opacity: 0.7, easing: "easeOut" }
            ]),
            makeObj("phage", "Bacteriophage", "Phage", "#6366f1", "none", [
              { t: 0, x: 240, y: 105, scale: 1.15, rotation: 20, opacity: 1, easing: "easeInOut" },
              { t: 2.4, x: 480, y: 205, scale: 1.2, rotation: 0, opacity: 1, easing: "bounce" },
              { t: 8, x: 480, y: 205, scale: 1.2, rotation: 0, opacity: 0.9, easing: "easeInOut" }
            ]),
            makeObj("dna", "Viral DNA", "Viral DNA", "#f43f5e", "float", [
              { t: 0, x: 480, y: 185, scale: 0.3, rotation: 0, opacity: 0, easing: "step" },
              { t: 2.6, x: 480, y: 210, scale: 0.55, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4.8, x: 480, y: 315, scale: 0.8, rotation: 90, opacity: 1, easing: "easeOut" },
              { t: 8, x: 480, y: 315, scale: 0.8, rotation: 90, opacity: 0.4, easing: "easeOut" }
            ]),
            makeObj("phage", "New Phage 1", "", "#818cf8", "float", [
              { t: 0, x: 440, y: 315, scale: 0.2, rotation: -30, opacity: 0, easing: "step" },
              { t: 5.3, x: 440, y: 315, scale: 0.3, rotation: -30, opacity: 0, easing: "bounce" },
              { t: 7.6, x: 260, y: 185, scale: 0.85, rotation: -25, opacity: 1, easing: "bounce" }
            ]),
            makeObj("phage", "New Phage 2", "", "#818cf8", "float", [
              { t: 0, x: 520, y: 315, scale: 0.2, rotation: 30, opacity: 0, easing: "step" },
              { t: 5.5, x: 520, y: 315, scale: 0.3, rotation: 30, opacity: 0, easing: "bounce" },
              { t: 7.8, x: 720, y: 190, scale: 0.85, rotation: 25, opacity: 1, easing: "bounce" }
            ])
          ]
        };
      }
    },
    {
      id: "gas-exchange",
      keywords: ["lungs", "gas exchange", "breathing", "respiratory", "inhale", "exhale", "alveoli"],
      build: function (level) {
        return {
          title: "Gas Exchange in the Lungs",
          description: "AI-generated animation showing oxygen entering the lungs into red blood cells while CO₂ is exhaled.",
          duration: 8,
          backdrop: "bloodstream",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. When we breathe in, fresh oxygen (O₂) flows into our lungs.",
                "1. Inhalation brings oxygen-rich air into the lungs and down to the tiny alveoli.",
                "1. Ventilation draws O₂ into pulmonary alveoli, creating a partial pressure gradient into pulmonary capillaries."
              ),
              pickLevelText(
                level,
                "2. Red blood cells pick up the oxygen and drop off waste carbon dioxide (CO₂).",
                "2. Gas Exchange: Red blood cells absorb O₂ into hemoglobin while releasing waste CO₂ into the lungs.",
                "2. Alveolar-capillary diffusion loads O₂ onto erythrocyte hemoglobin while offloading metabolic CO₂."
              ),
              pickLevelText(
                level,
                "3. Oxygenated blood leaves to power the body, and we breathe out the CO₂!",
                "3. Oxygenated blood travels out to body tissues as the lungs exhale carbon dioxide!",
                "3. Oxygenated blood returns to the left heart via pulmonary veins while CO₂ is expelled during exhalation."
              )
            ],
            8
          ),
          objects: [
            makeObj("lungs", "Lungs", "Lungs", "#fb7185", "pulse", [
              { t: 0, x: 480, y: 215, scale: 2.35, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 3.5, x: 480, y: 215, scale: 2.55, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 480, y: 215, scale: 2.35, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("oxygen", "Oxygen In", "O₂ In", "#38bdf8", "float", [
              { t: 0, x: 480, y: 55, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 2.6, x: 480, y: 225, scale: 0.85, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4.5, x: 525, y: 365, scale: 0.8, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 7.8, x: 830, y: 365, scale: 0.8, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("red-blood-cell", "Red Blood Cell", "Red Blood Cell", "#dc2626", "float", [
              { t: 0, x: 130, y: 380, scale: 1.15, rotation: 0, opacity: 1, easing: "linear" },
              { t: 4.2, x: 480, y: 380, scale: 1.15, rotation: 0, opacity: 1, easing: "linear" },
              { t: 8.0, x: 835, y: 380, scale: 1.15, rotation: 0, opacity: 1, easing: "linear" }
            ]),
            makeObj("co2", "CO₂ Out", "CO₂ Out", "#64748b", "float", [
              { t: 0, x: 145, y: 350, scale: 0.85, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 3.8, x: 455, y: 350, scale: 0.85, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 5.8, x: 465, y: 205, scale: 0.85, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8.0, x: 465, y: 55, scale: 0.95, rotation: 0, opacity: 0.9, easing: "easeOut" }
            ])
          ]
        };
      }
    },
    {
      id: "neuron-impulse",
      keywords: ["neuron", "nerve", "synapse", "axon", "dendrite", "action potential", "nerve impulse", "brain signal"],
      build: function (level) {
        return {
          title: "Nerve Impulse & Synaptic Transmission",
          description: "AI-generated animation showing an electrical nerve signal racing down a neuron axon to a neighboring neuron.",
          duration: 8,
          backdrop: "microscope",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. A nerve signal arrives at the first neuron's branches (dendrites).",
                "1. Stimulation: A neuron receives a signal at its dendrites and fires an electrical impulse.",
                "1. Depolarization: Receptor activation triggers an action potential at the axon hillock."
              ),
              pickLevelText(
                level,
                "2. The signal zips rapidly down the long insulated axon toward the tip!",
                "2. Conduction: The action potential jumps quickly along the myelinated axon.",
                "2. Saltatory Conduction: The impulse propagates rapidly between nodes of Ranvier along the myelinated axon."
              ),
              pickLevelText(
                level,
                "3. Chemical messengers jump across the tiny synapse gap to activate the next neuron!",
                "3. Synaptic Transmission: Neurotransmitters cross the synapse to trigger the next neuron!",
                "3. Synaptic Transmission: Voltage-gated Ca²⁺ influx releases neurotransmitters across the synaptic cleft to depolarize the postsynaptic neuron."
              )
            ],
            8
          ),
          objects: [
            makeObj("neuron", "Presynaptic Neuron", "Neuron 1", "#f59e0b", "none", [
              { t: 0, x: 265, y: 255, scale: 2.15, rotation: 0, opacity: 1, easing: "linear" }
            ]),
            makeObj("neuron", "Postsynaptic Neuron", "Neuron 2", "#38bdf8", "none", [
              { t: 0, x: 715, y: 255, scale: 2.15, rotation: 0, opacity: 1, easing: "linear" }
            ]),
            makeObj("atp", "Nerve Impulse", "Signal", "#facc15", "pulse", [
              { t: 0, x: 145, y: 255, scale: 0.75, rotation: 0, opacity: 1, easing: "easeIn" },
              { t: 3.6, x: 385, y: 255, scale: 0.85, rotation: 180, opacity: 1, easing: "linear" },
              { t: 4.5, x: 405, y: 255, scale: 0.4, rotation: 220, opacity: 0, easing: "easeOut" }
            ]),
            makeObj("highlight-ring", "Synapse Gap", "Synapse", "#10b981", "spin", [
              { t: 0, x: 485, y: 255, scale: 1.0, rotation: 0, opacity: 0.25, easing: "easeInOut" },
              { t: 4.5, x: 485, y: 255, scale: 1.3, rotation: 0, opacity: 0.95, easing: "easeInOut" },
              { t: 6.5, x: 485, y: 255, scale: 1.0, rotation: 0, opacity: 0.35, easing: "easeInOut" }
            ]),
            makeObj("oxygen", "Neurotransmitter", "Neurotransmitters", "#ec4899", "float", [
              { t: 0, x: 410, y: 255, scale: 0.3, rotation: 0, opacity: 0, easing: "step" },
              { t: 3.8, x: 415, y: 255, scale: 0.55, rotation: 0, opacity: 1, easing: "easeOut" },
              { t: 5.4, x: 565, y: 255, scale: 0.6, rotation: 30, opacity: 1, easing: "easeInOut" },
              { t: 6.2, x: 580, y: 255, scale: 0.3, rotation: 40, opacity: 0, easing: "easeOut" }
            ]),
            makeObj("atp", "Next Impulse", "Next Signal!", "#34d399", "pulse", [
              { t: 0, x: 600, y: 255, scale: 0.2, rotation: 0, opacity: 0, easing: "step" },
              { t: 5.5, x: 610, y: 255, scale: 0.75, rotation: 0, opacity: 1, easing: "bounce" },
              { t: 8.0, x: 845, y: 255, scale: 0.85, rotation: 180, opacity: 1, easing: "linear" }
            ])
          ]
        };
      }
    },
    {
      id: "heart-circulation",
      keywords: ["heart", "circulatory", "blood flow", "pump blood", "heartbeat", "artery", "circulation"],
      build: function (level) {
        return {
          title: "Heart & Oxygenated Blood Circulation",
          description: "AI-generated animation showing the heart pumping oxygenated red blood cells to body cells.",
          duration: 8,
          backdrop: "bloodstream",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. The heart beats like a strong muscle pump to push blood through the body.",
                "1. The heart contracts rhythmically to pump oxygen-rich blood into the arteries.",
                "1. Ventricular systole ejects oxygenated blood from the left ventricle into systemic circulation."
              ),
              pickLevelText(
                level,
                "2. Red blood cells carry oxygen (O₂) straight to hungry body cells!",
                "2. Red blood cells deliver oxygen to body cells so they can make ATP energy.",
                "2. Erythrocytes transport oxyhemoglobin through capillaries to deliver O₂ for cellular respiration."
              ),
              pickLevelText(
                level,
                "3. Blood picks up carbon dioxide (CO₂) waste and loops back to the heart and lungs!",
                "3. Deoxygenated blood carries CO₂ waste back toward the heart to be refreshed in the lungs.",
                "3. Venous return brings CO₂-rich blood back to the right atrium for pulmonary re-oxygenation."
              )
            ],
            8
          ),
          objects: [
            makeObj("heart", "Heart", "Heart", "#e11d48", "pulse", [
              { t: 0, x: 205, y: 250, scale: 2.0, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 2, x: 205, y: 250, scale: 2.2, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4, x: 205, y: 250, scale: 2.0, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 6, x: 205, y: 250, scale: 2.2, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 8, x: 205, y: 250, scale: 2.0, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("animal-cell", "Body Cell", "Body Tissue Cell", "#f59e0b", "pulse", [
              { t: 0, x: 775, y: 250, scale: 1.75, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("red-blood-cell", "RBC (Out)", "RBC + O₂", "#dc2626", "float", [
              { t: 0, x: 280, y: 155, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4.0, x: 680, y: 165, scale: 0.95, rotation: 15, opacity: 1, easing: "easeInOut" },
              { t: 8.0, x: 290, y: 355, scale: 0.95, rotation: -10, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("oxygen", "Oxygen Delivery", "O₂", "#38bdf8", "float", [
              { t: 0, x: 300, y: 130, scale: 0.72, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 4.0, x: 695, y: 155, scale: 0.72, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 5.2, x: 765, y: 235, scale: 0.4, rotation: 0, opacity: 0, easing: "easeIn" }
            ]),
            makeObj("co2", "CO₂ Return", "CO₂", "#64748b", "float", [
              { t: 0, x: 730, y: 285, scale: 0.3, rotation: 0, opacity: 0, easing: "step" },
              { t: 4.5, x: 705, y: 325, scale: 0.72, rotation: 0, opacity: 1, easing: "easeOut" },
              { t: 8.0, x: 305, y: 345, scale: 0.75, rotation: 0, opacity: 1, easing: "easeInOut" }
            ])
          ]
        };
      }
    },
    {
      id: "dna-replication",
      keywords: ["dna replication", "copy dna", "duplicate dna", "dna helicase", "semi-conservative"],
      build: function (level) {
        return {
          title: "DNA Replication",
          description: "AI-generated animation showing an enzyme duplicating a DNA double helix into two identical helices.",
          duration: 8,
          backdrop: "microscope",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. Before a cell divides, it must make an exact copy of its DNA double helix.",
                "1. Initiation: Inside the nucleus, enzymes approach the parent DNA double helix to unwind it.",
                "1. Unwinding: Helicase disrupts hydrogen bonds between complementary base pairs to create a replication fork."
              ),
              pickLevelText(
                level,
                "2. Helper enzymes read the DNA ladder and build matching halves!",
                "2. Elongation: DNA polymerase adds complementary base pairs to build two new strands.",
                "2. Synthesis: DNA polymerase synthesizes complementary daughter strands (A-T, C-G) in the 5' to 3' direction."
              ),
              pickLevelText(
                level,
                "3. Result: Two identical DNA double helices, ready for two new cells!",
                "3. Completion: Semi-conservative replication yields two identical DNA double helices!",
                "3. Semi-Conservative Product: Two identical DNA duplexes emerge, each preserving one original template strand."
              )
            ],
            8
          ),
          objects: [
            makeObj("nucleus", "Nucleus Backdrop", "Nucleus", "#7c3aed", "none", [
              { t: 0, x: 480, y: 245, scale: 4.2, rotation: 0, opacity: 0.25, easing: "linear" }
            ]),
            makeObj("dna", "DNA Strand 1", "DNA Copy 1", "#2563eb", "float", [
              { t: 0, x: 480, y: 240, scale: 1.8, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 3.5, x: 450, y: 240, scale: 1.75, rotation: -6, opacity: 1, easing: "easeInOut" },
              { t: 7.2, x: 315, y: 240, scale: 1.65, rotation: 0, opacity: 1, easing: "bounce" }
            ]),
            makeObj("dna", "DNA Strand 2", "DNA Copy 2", "#06b6d4", "float", [
              { t: 0, x: 480, y: 240, scale: 1.0, rotation: 0, opacity: 0, easing: "step" },
              { t: 3.2, x: 515, y: 240, scale: 1.6, rotation: 6, opacity: 1, easing: "easeOut" },
              { t: 7.2, x: 645, y: 240, scale: 1.65, rotation: 0, opacity: 1, easing: "bounce" }
            ]),
            makeObj("enzyme", "DNA Polymerase", "Polymerase Enzyme", "#8b5cf6", "pulse", [
              { t: 0, x: 240, y: 240, scale: 1.1, rotation: 0, opacity: 0.9, easing: "easeInOut" },
              { t: 2.4, x: 480, y: 170, scale: 1.2, rotation: 90, opacity: 1, easing: "easeInOut" },
              { t: 5.5, x: 480, y: 325, scale: 1.2, rotation: 90, opacity: 1, easing: "easeInOut" },
              { t: 7.5, x: 480, y: 390, scale: 0.9, rotation: 90, opacity: 0.4, easing: "easeOut" }
            ])
          ]
        };
      }
    },
    {
      id: "golgi-secretion",
      keywords: ["golgi", "secretion", "exocytosis", "package protein", "vesicle"],
      build: function (level) {
        return {
          title: "Golgi Packaging & Protein Secretion",
          description: "AI-generated animation showing a protein modified in the Golgi apparatus and secreted across the cell membrane.",
          duration: 8,
          backdrop: "cytoplasm",
          captions: makeCaptions(
            [
              pickLevelText(
                level,
                "1. A newly made protein arrives at the Golgi apparatus — the cell's post office!",
                "1. Receiving: Newly synthesized proteins arrive at the cis face of the Golgi apparatus.",
                "1. Cis-Golgi Entry: Transport vesicles deliver nascent polypeptides to the cis-Golgi network."
              ),
              pickLevelText(
                level,
                "2. The Golgi folds, tags, and packs the protein into a shipping bubble!",
                "2. Processing: The Golgi modifies, sorts, and packages the protein into a secretory vesicle.",
                "2. Modification & Sorting: Glycosylation and sorting occur through Golgi cisternae before trans-Golgi budding."
              ),
              pickLevelText(
                level,
                "3. The packaged protein travels to the cell membrane and exits the cell!",
                "3. Exocytosis: The vesicle reaches the cell membrane and secretes the protein outside the cell!",
                "3. Exocytosis: Secretory vesicles fuse with the plasma membrane, releasing cargo into the extracellular matrix."
              )
            ],
            8
          ),
          objects: [
            makeObj("golgi", "Golgi Apparatus", "Golgi Apparatus", "#db2777", "pulse", [
              { t: 0, x: 375, y: 250, scale: 1.9, rotation: 0, opacity: 1, easing: "easeInOut" }
            ]),
            makeObj("membrane", "Cell Membrane", "Cell Membrane", "#0ea5e9", "none", [
              { t: 0, x: 760, y: 250, scale: 2.1, rotation: 90, opacity: 1, easing: "linear" }
            ]),
            makeObj("protein", "Protein Cargo", "Protein", "#14b8a6", "float", [
              { t: 0, x: 135, y: 245, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 2.8, x: 375, y: 250, scale: 0.9, rotation: 15, opacity: 1, easing: "easeInOut" },
              { t: 5.5, x: 645, y: 250, scale: 1.0, rotation: 0, opacity: 1, easing: "easeInOut" },
              { t: 7.8, x: 870, y: 250, scale: 1.1, rotation: -10, opacity: 1, easing: "bounce" }
            ]),
            makeObj("highlight-ring", "Secretory Vesicle", "Vesicle", "#f472b6", "spin", [
              { t: 0, x: 380, y: 250, scale: 0.4, rotation: 0, opacity: 0, easing: "step" },
              { t: 3.4, x: 430, y: 250, scale: 1.1, rotation: 0, opacity: 0.95, easing: "bounce" },
              { t: 6.2, x: 720, y: 250, scale: 1.1, rotation: 0, opacity: 0.95, easing: "easeInOut" },
              { t: 7.0, x: 760, y: 250, scale: 1.4, rotation: 0, opacity: 0, easing: "easeOut" }
            ])
          ]
        };
      }
    },
    {
      id: "photosynthesis",
      keywords: ["photosynthesis", "chloroplast", "sunlight", "plant make food", "chlorophyll"],
      build: function (level) {
        var base = BioPresets.cloneProject(BioPresets.TEMPLATES[0]);
        base.id = uid("anim");
        base.description = "AI-generated photosynthesis animation showing light, CO₂, and H₂O converting into glucose and O₂.";
        if (level === "simple") {
          base.captions = makeCaptions(
            [
              "1. Sunlight, air (CO₂), and water enter the green chloroplast.",
              "2. The chloroplast uses sunlight to cook up sugar food for the plant!",
              "3. Glucose sugar stays for energy, and fresh oxygen floats out for us to breathe!"
            ],
            base.duration
          );
        } else if (level === "detailed") {
          base.captions = makeCaptions(
            [
              "1. Photons excite chlorophyll in thylakoids while CO₂ and H₂O enter the chloroplast stroma.",
              "2. Light-dependent reactions generate ATP/NADPH to drive carbon fixation in the Calvin cycle.",
              "3. Net reaction yields glucose (C₆H₁₂O₆) and releases diatomic oxygen (O₂) via photolysis of water."
            ],
            base.duration
          );
        }
        return base;
      }
    },
    {
      id: "immune-defense",
      keywords: ["immune", "antibody", "antibodies", "macrophage", "white blood cell", "phagocytosis", "fight virus", "destroy virus"],
      build: function (level) {
        var base = BioPresets.cloneProject(BioPresets.TEMPLATES[1]);
        base.id = uid("anim");
        base.description = "AI-generated immune response animation with antibodies and a macrophage defending against a virus.";
        if (level === "simple") {
          base.captions = makeCaptions(
            [
              "1. Oh no! A germ virus sneaks into the bloodstream.",
              "2. Y-shaped antibodies stick onto the virus like tiny tags!",
              "3. A giant white blood cell (macrophage) gobbles up the virus to keep you healthy!"
            ],
            base.duration
          );
        } else if (level === "detailed") {
          base.captions = makeCaptions(
            [
              "1. Viral pathogens enter systemic circulation alongside erythrocytes.",
              "2. Opsonization: IgG antibodies bind viral surface antigens to neutralize and flag the pathogen.",
              "3. Phagocytosis: Macrophages recognize Fc regions of bound antibodies and engulf the opsonized virus."
            ],
            base.duration
          );
        }
        return base;
      }
    },
    {
      id: "enzyme-reaction",
      keywords: ["enzyme", "substrate", "active site", "lock and key", "catalyst", "catalyze"],
      build: function (level) {
        var base = BioPresets.cloneProject(BioPresets.TEMPLATES[2]);
        base.id = uid("anim");
        base.description = "AI-generated enzyme catalysis animation illustrating the lock-and-key active site model.";
        if (level === "simple") {
          base.captions = makeCaptions(
            [
              "1. A substrate piece floats toward the matching notch on the enzyme.",
              "2. Click! It fits perfectly like a key in a lock!",
              "3. The enzyme changes it into a new product and is ready to work again!"
            ],
            base.duration
          );
        } else if (level === "detailed") {
          base.captions = makeCaptions(
            [
              "1. Substrate approaches the enzyme's stereospecific active site cleft.",
              "2. Enzyme-substrate complex formation lowers activation energy to stabilize the transition state.",
              "3. Catalytic turnover releases the product while regenerating the unchanged enzyme."
            ],
            base.duration
          );
        }
        return base;
      }
    },
    {
      id: "cellular-respiration",
      keywords: ["cellular respiration", "respiration", "mitochondria", "mitochondrion", "atp", "powerhouse", "make energy"],
      build: function (level) {
        var base = BioPresets.cloneProject(BioPresets.TEMPLATES[3]);
        base.id = uid("anim");
        base.description = "AI-generated cellular respiration animation converting glucose and oxygen into ATP energy.";
        if (level === "simple") {
          base.captions = makeCaptions(
            [
              "1. Sugar (glucose) and oxygen enter the mitochondrion — the cell's power plant!",
              "2. Inside, the mitochondrion unlocks the energy stored in sugar.",
              "3. Bursts of ATP energy shoot out to power the cell, leaving CO₂ waste!"
            ],
            base.duration
          );
        } else if (level === "detailed") {
          base.captions = makeCaptions(
            [
              "1. Pyruvate (from glucose) and O₂ enter the mitochondrion for aerobic respiration.",
              "2. The Krebs cycle and oxidative phosphorylation across the cristae drive ATP synthase.",
              "3. High-yield ATP is generated alongside CO₂ and H₂O as terminal metabolic byproducts."
            ],
            base.duration
          );
        }
        return base;
      }
    }
  ];

  // ==================== DYNAMIC PROCEDURAL SYNTHESIZER ====================
  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function extractSpritesFromPrompt(promptLower) {
    // Flatten all (id, term) pairs and sort longest-term-first so specific phrases
    // like "plant cell" or "white blood cell" consume their span before generic
    // single words like "plant" or "cell".
    var pairs = [];
    ENTITY_SYNONYMS.forEach(function (entry) {
      entry.terms.forEach(function (term) {
        pairs.push({ id: entry.id, term: term });
      });
    });
    pairs.sort(function (a, b) {
      return b.term.length - a.term.length;
    });

    var masked = promptLower;
    var found = [];
    var seen = {};

    pairs.forEach(function (pair) {
      if (seen[pair.id]) return;
      var rx = new RegExp("\\b" + escapeRegex(pair.term) + "\\b", "i");
      var match = rx.exec(masked);
      if (match) {
        seen[pair.id] = true;
        found.push({ id: pair.id, pos: match.index });
        // Mask matched span with spaces so shorter overlapping terms don't re-match it
        var blank = new Array(match[0].length + 1).join(" ");
        masked = masked.slice(0, match.index) + blank + masked.slice(match.index + match[0].length);
      }
    });

    // Keep in order mentioned in the prompt
    found.sort(function (a, b) {
      return a.pos - b.pos;
    });
    return found.map(function (f) {
      return f.id;
    });
  }

  function detectBackdrop(promptLower, spriteIds) {
    if (/microscope|dark|dna|neuron|brain|mitosis|phage/.test(promptLower)) return "microscope";
    if (/plant|leaf|chloroplast|photosynthesis/.test(promptLower)) return "chloroplast";
    if (/blood|heart|lung|immune|antibody|virus|macrophage/.test(promptLower)) return "bloodstream";
    if (/water|osmosis|ocean|aquatic|fish/.test(promptLower)) return "ocean";
    if (/cell|cytoplasm|organelle|mitochond|ribosome|golgi/.test(promptLower)) return "cytoplasm";
    if (spriteIds.indexOf("plant-cell") !== -1 || spriteIds.indexOf("leaf") !== -1) return "chloroplast";
    if (spriteIds.indexOf("red-blood-cell") !== -1 || spriteIds.indexOf("heart") !== -1) return "bloodstream";
    return "lab";
  }

  function extractRequestedDuration(promptLower, explicitDuration) {
    if (explicitDuration && explicitDuration !== "auto") {
      return Math.max(4, Math.min(30, Number(explicitDuration) || 8));
    }
    var m = promptLower.match(/(\d+)\s*(?:s|sec|secs|second|seconds)\b/);
    if (m) {
      return Math.max(4, Math.min(30, Number(m[1])));
    }
    if (/\b(quick|short|brief|fast)\b/.test(promptLower)) return 6;
    if (/\b(long|slow|detailed|thorough)\b/.test(promptLower)) return 12;
    return 8;
  }

  function toTitleCase(prompt) {
    var clean = String(prompt || "")
      .replace(/^(show me|explain|create an animation of|animate|how does|how do|make an animation about|draw)\s+/i, "")
      .trim();
    if (!clean) return "Biology Concept Animation";
    var trimmed = clean.length > 52 ? clean.slice(0, 49) + "..." : clean;
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }

  function buildProceduralAnimation(prompt, promptLower, spriteIds, level, duration) {
    var backdrop = detectBackdrop(promptLower, spriteIds);
    var title = toTitleCase(prompt);
    var objects = [];
    var captions = [];

    // Ensure at least 2 meaningful sprites
    if (spriteIds.length === 0) {
      spriteIds = ["animal-cell", "dna", "atp"];
    } else if (spriteIds.length === 1) {
      var solo = spriteIds[0];
      if (solo === "plant-cell" || solo === "leaf") spriteIds.push("sun", "water");
      else if (solo === "virus" || solo === "bacterium") spriteIds.push("antibody", "macrophage");
      else if (solo === "enzyme") spriteIds.push("substrate", "protein");
      else if (solo === "neuron") spriteIds.push("atp", "neuron");
      else spriteIds.push("arrow-straight", "atp");
    }

    var isCompare = /\b(compare|versus|vs\.?|difference|differences|contrast)\b/.test(promptLower);
    var isAttack = /\b(attack|fight|destroy|engulf|kill|eat|infect|defend|neutralize|battle)\b/.test(promptLower);
    var isTransform = /\b(turn into|convert|produce|make|create|transform|break down|becomes|react)\b/.test(promptLower);
    var isSplit = /\b(divide|split|replicate|multiply|duplicate|copy)\b/.test(promptLower);

    if (isCompare && spriteIds.length >= 2) {
      var aDef = BioSprites.getSpriteDef(spriteIds[0]);
      var bDef = BioSprites.getSpriteDef(spriteIds[1]);
      objects.push(
        makeObj(aDef.id, aDef.name, aDef.name, aDef.defaultColor, "pulse", [
          { t: 0, x: 270, y: 245, scale: 1.75, rotation: 0, opacity: 0, easing: "bounce" },
          { t: 1.4, x: 270, y: 245, scale: 1.85, rotation: 0, opacity: 1, easing: "bounce" },
          { t: duration, x: 270, y: 245, scale: 1.85, rotation: 0, opacity: 1, easing: "easeInOut" }
        ]),
        makeObj(bDef.id, bDef.name, bDef.name, bDef.defaultColor, "pulse", [
          { t: 0, x: 690, y: 245, scale: 1.75, rotation: 0, opacity: 0, easing: "step" },
          { t: duration * 0.3, x: 690, y: 245, scale: 1.75, rotation: 0, opacity: 0, easing: "bounce" },
          { t: duration * 0.48, x: 690, y: 245, scale: 1.85, rotation: 0, opacity: 1, easing: "bounce" },
          { t: duration, x: 690, y: 245, scale: 1.85, rotation: 0, opacity: 1, easing: "easeInOut" }
        ]),
        makeObj("label-box", "VS Badge", "vs.", "#0f172a", "none", [
          { t: 0, x: 480, y: 240, scale: 0.75, rotation: 0, opacity: 0.9, easing: "easeInOut" }
        ]),
        makeObj("highlight-ring", "Spotlight", "", "#f59e0b", "spin", [
          { t: 0, x: 270, y: 245, scale: 2.3, rotation: 0, opacity: 0.85, easing: "easeInOut" },
          { t: duration * 0.42, x: 270, y: 245, scale: 2.3, rotation: 0, opacity: 0.85, easing: "easeInOut" },
          { t: duration * 0.56, x: 690, y: 245, scale: 2.3, rotation: 0, opacity: 0.85, easing: "easeInOut" },
          { t: duration, x: 690, y: 245, scale: 2.3, rotation: 0, opacity: 0.4, easing: "easeOut" }
        ])
      );
      captions = makeCaptions(
        [
          "1. On the left, examine the key structure and role of " + aDef.name + ".",
          "2. On the right, compare it directly with " + bDef.name + ".",
          "3. Together, comparing " + aDef.name + " and " + bDef.name + " highlights how structure matches function!"
        ],
        duration
      );
    } else if (isAttack && spriteIds.length >= 2) {
      var targetDef = BioSprites.getSpriteDef(spriteIds[0]);
      var defenderDef = BioSprites.getSpriteDef(spriteIds[1]);
      objects.push(
        makeObj(targetDef.id, targetDef.name, targetDef.name, targetDef.defaultColor, "wiggle", [
          { t: 0, x: 185, y: 255, scale: 1.25, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.4, x: 465, y: 255, scale: 1.25, rotation: 25, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.72, x: 485, y: 255, scale: 1.1, rotation: 50, opacity: 1, easing: "easeIn" },
          { t: duration * 0.88, x: 525, y: 255, scale: 0.25, rotation: 110, opacity: 0, easing: "easeIn" }
        ]),
        makeObj(defenderDef.id, defenderDef.name, defenderDef.name, defenderDef.defaultColor, "pulse", [
          { t: 0, x: 800, y: 255, scale: 1.5, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.45, x: 685, y: 255, scale: 1.55, rotation: -6, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.82, x: 500, y: 255, scale: 1.8, rotation: 0, opacity: 1, easing: "bounce" },
          { t: duration, x: 500, y: 255, scale: 1.65, rotation: 0, opacity: 1, easing: "easeInOut" }
        ]),
        makeObj("highlight-ring", "Action Focus", "Interaction", "#ef4444", "spin", [
          { t: 0, x: 485, y: 255, scale: 1.1, rotation: 0, opacity: 0, easing: "step" },
          { t: duration * 0.45, x: 485, y: 255, scale: 1.35, rotation: 0, opacity: 0.9, easing: "easeInOut" },
          { t: duration * 0.85, x: 485, y: 255, scale: 1.6, rotation: 0, opacity: 0, easing: "easeOut" }
        ])
      );
      if (spriteIds[2]) {
        var helperDef = BioSprites.getSpriteDef(spriteIds[2]);
        objects.push(
          makeObj(helperDef.id, helperDef.name, helperDef.name, helperDef.defaultColor, "float", [
            { t: 0, x: 480, y: 95, scale: 0.85, rotation: 0, opacity: 0, easing: "easeOut" },
            { t: duration * 0.35, x: 480, y: 120, scale: 0.95, rotation: 0, opacity: 1, easing: "bounce" },
            { t: duration * 0.72, x: 480, y: 215, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: duration * 0.9, x: 500, y: 245, scale: 0.4, rotation: 0, opacity: 0, easing: "easeOut" }
          ])
        );
      }
      captions = makeCaptions(
        [
          "1. " + targetDef.name + " enters the scene while " + defenderDef.name + " detects its presence.",
          "2. " + defenderDef.name + " moves in rapidly to engage " + targetDef.name + ".",
          "3. Target neutralized! " + defenderDef.name + " completes the biological response."
        ],
        duration
      );
    } else if (isSplit) {
      var mainDef = BioSprites.getSpriteDef(spriteIds[0]);
      objects.push(
        makeObj(mainDef.id, mainDef.name + " (Original)", mainDef.name, mainDef.defaultColor, "pulse", [
          { t: 0, x: 480, y: 250, scale: 1.65, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.45, x: 480, y: 250, scale: 1.95, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.85, x: 295, y: 250, scale: 1.55, rotation: 0, opacity: 1, easing: "bounce" }
        ]),
        makeObj(mainDef.id, mainDef.name + " (Copy)", mainDef.name + " Copy", mainDef.defaultColor, "pulse", [
          { t: 0, x: 480, y: 250, scale: 0.6, rotation: 0, opacity: 0, easing: "step" },
          { t: duration * 0.42, x: 480, y: 250, scale: 1.4, rotation: 0, opacity: 1, easing: "easeOut" },
          { t: duration * 0.85, x: 665, y: 250, scale: 1.55, rotation: 0, opacity: 1, easing: "bounce" }
        ])
      );
      captions = makeCaptions(
        [
          "1. A single " + mainDef.name + " prepares to replicate and grow.",
          "2. Internal components duplicate and separate evenly.",
          "3. Division completes, producing two identical " + mainDef.name + " units!"
        ],
        duration
      );
    } else if (isTransform || spriteIds.length >= 3) {
      // Input -> Central Processor -> Output choreography
      var inputDef = BioSprites.getSpriteDef(spriteIds[0]);
      var centerDef = BioSprites.getSpriteDef(spriteIds[1]);
      var outputDef = BioSprites.getSpriteDef(spriteIds[2] || "atp");
      objects.push(
        makeObj(centerDef.id, centerDef.name, centerDef.name, centerDef.defaultColor, "pulse", [
          { t: 0, x: 480, y: 250, scale: 1.85, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.5, x: 480, y: 250, scale: 2.05, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration, x: 480, y: 250, scale: 1.85, rotation: 0, opacity: 1, easing: "easeInOut" }
        ]),
        makeObj(inputDef.id, inputDef.name, inputDef.name, inputDef.defaultColor, "float", [
          { t: 0, x: 165, y: 250, scale: 1.1, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.42, x: 445, y: 250, scale: 0.85, rotation: 15, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.54, x: 480, y: 250, scale: 0.3, rotation: 30, opacity: 0, easing: "easeIn" }
        ]),
        makeObj("arrow-straight", "Flow Arrow", "", "#10b981", "none", [
          { t: 0, x: 305, y: 250, scale: 0.85, rotation: 0, opacity: 0.35, easing: "easeInOut" },
          { t: duration * 0.3, x: 320, y: 250, scale: 0.95, rotation: 0, opacity: 0.9, easing: "easeInOut" },
          { t: duration * 0.55, x: 335, y: 250, scale: 0.85, rotation: 0, opacity: 0.25, easing: "easeInOut" }
        ]),
        makeObj(outputDef.id, outputDef.name, outputDef.name, outputDef.defaultColor, "float", [
          { t: 0, x: 495, y: 250, scale: 0.3, rotation: 0, opacity: 0, easing: "step" },
          { t: duration * 0.54, x: 505, y: 250, scale: 0.4, rotation: 0, opacity: 0, easing: "bounce" },
          { t: duration * 0.85, x: 785, y: 250, scale: 1.2, rotation: 10, opacity: 1, easing: "bounce" }
        ])
      );
      if (spriteIds[3]) {
        var extraDef = BioSprites.getSpriteDef(spriteIds[3]);
        objects.push(
          makeObj(extraDef.id, extraDef.name, extraDef.name, extraDef.defaultColor, "float", [
            { t: 0, x: 185, y: 375, scale: 0.95, rotation: 0, opacity: 1, easing: "easeInOut" },
            { t: duration * 0.45, x: 460, y: 275, scale: 0.65, rotation: -12, opacity: 1, easing: "easeInOut" },
            { t: duration * 0.56, x: 480, y: 255, scale: 0.3, rotation: 0, opacity: 0, easing: "easeIn" }
          ])
        );
      }
      captions = makeCaptions(
        [
          "1. " + inputDef.name + " moves toward " + centerDef.name + " to begin the process.",
          "2. Inside " + centerDef.name + ", a biological interaction transforms the inputs.",
          "3. As a result, " + outputDef.name + " is produced and released!"
        ],
        duration
      );
    } else {
      // Transport / interaction pathway for 2 sprites
      var firstDef = BioSprites.getSpriteDef(spriteIds[0]);
      var secondDef = BioSprites.getSpriteDef(spriteIds[1]);
      objects.push(
        makeObj(secondDef.id, secondDef.name, secondDef.name, secondDef.defaultColor, "pulse", [
          { t: 0, x: 690, y: 250, scale: 1.65, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.75, x: 690, y: 250, scale: 1.8, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration, x: 690, y: 250, scale: 1.65, rotation: 0, opacity: 1, easing: "easeInOut" }
        ]),
        makeObj(firstDef.id, firstDef.name, firstDef.name, firstDef.defaultColor, "float", [
          { t: 0, x: 200, y: 250, scale: 1.25, rotation: 0, opacity: 1, easing: "easeInOut" },
          { t: duration * 0.72, x: 560, y: 250, scale: 1.25, rotation: 10, opacity: 1, easing: "bounce" },
          { t: duration, x: 560, y: 250, scale: 1.25, rotation: 0, opacity: 1, easing: "easeInOut" }
        ]),
        makeObj("arrow-straight", "Direction", "", "#10b981", "none", [
          { t: 0, x: 400, y: 155, scale: 1.0, rotation: 0, opacity: 0.7, easing: "easeInOut" }
        ])
      );
      captions = makeCaptions(
        [
          "1. " + firstDef.name + " starts on the left and moves toward " + secondDef.name + ".",
          "2. Watch how " + firstDef.name + " travels across the stage along the pathway.",
          "3. " + firstDef.name + " reaches and interacts with " + secondDef.name + "!"
        ],
        duration
      );
    }

    return {
      id: uid("anim"),
      title: title,
      description: 'AI-generated animation from prompt: "' + prompt.trim() + '"',
      duration: duration,
      backdrop: backdrop,
      updatedAt: Date.now(),
      captions: captions,
      objects: objects
    };
  }

  /**
   * Main entry point: Generate a complete playable BioAnim project from a prompt.
   */
  function generateFromPrompt(prompt, options) {
    var opts = options || {};
    var raw = String(prompt || "").trim();
    if (!raw) {
      throw new Error("Please describe a biology concept to animate.");
    }
    var lower = raw.toLowerCase();
    var level = opts.level || "standard";
    var explicitDur = opts.duration || "auto";
    var desiredDuration = extractRequestedDuration(lower, explicitDur);

    // Score curated blueprints first (skip blueprint if user explicitly asks to "compare X and Y")
    var isComparePrompt = /\b(compare|versus|vs\.?|difference|contrast)\b/.test(lower);
    var bestBlueprint = null;
    var bestScore = 0;

    if (!isComparePrompt) {
      BLUEPRINTS.forEach(function (bp) {
        var score = 0;
        bp.keywords.forEach(function (kw) {
          var rx = new RegExp("\\b" + escapeRegex(kw) + "\\b", "i");
          if (rx.test(lower)) {
            score += kw.indexOf(" ") !== -1 ? 4 : 2;
          }
        });
        if (score > bestScore) {
          bestScore = score;
          bestBlueprint = bp;
        }
      });
    }

    var project;
    var mode;
    if (bestBlueprint && bestScore >= 2) {
      project = bestBlueprint.build(level);
      project.id = uid("anim");
      project.updatedAt = Date.now();
      if (explicitDur !== "auto" || /(\d+)\s*(?:s|sec|second)/.test(lower)) {
        scaleProjectDuration(project, desiredDuration);
      }
      mode = "blueprint";
    } else {
      var matchedSprites = extractSpritesFromPrompt(lower);
      project = buildProceduralAnimation(raw, lower, matchedSprites, level, desiredDuration);
      mode = "procedural";
    }

    return {
      project: project,
      mode: mode,
      spriteCount: project.objects.length,
      captionCount: project.captions.length
    };
  }

  global.BioAI = {
    PROMPT_SUGGESTIONS: PROMPT_SUGGESTIONS,
    generateFromPrompt: generateFromPrompt
  };
})(window);
