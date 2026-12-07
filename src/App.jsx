import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen,
  GraduationCap,
  Award,
  Bot,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ArrowLeft,
  User,
  LogOut,
  Printer,
  Sparkles,
  Trophy,
  Target,
  Send,
  ShieldCheck,
  X,
  ChevronRight,
  RefreshCw,
  Lock,
  Mail
} from 'lucide-react';

// Silent Backend Configuration (Zero backend branding exposed in UI)
const CLOUD_URL = 'https://oowsvwxyqpcucdoxagjh.supabase.co';
const CLOUD_KEY = 'sb_publishable_DppjxAsFXA41olxw6FdNWQ_crUZbZxc';
const cloudClient = createClient(CLOUD_URL, CLOUD_KEY);

// Comprehensive 22-Subject Curriculum & Exam Bank (Expanded Study Modules)
const SUBJECTS_CATALOG = [
  {
    id: 'mathematics',
    title: 'Mathematics',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '18 Mins',
    color: 'from-blue-600 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Algebraic structures, quadratic equations, calculus fundamentals, trigonometry, mensuration, and probability.',
    lessons: [
      {
        title: 'Quadratic Equations & Discriminants',
        content: 'A quadratic equation takes the standard form ax² + bx + c = 0 where a ≠ 0. The quadratic formula is x = [-b ± √(b² - 4ac)] / (2a). The discriminant Δ = b² - 4ac determines the nature of roots: Δ > 0 yields two distinct real roots, Δ = 0 gives one repeated real root, and Δ < 0 produces two complex conjugate roots.'
      },
      {
        title: 'Differential & Integral Calculus Essentials',
        content: 'The derivative f′(x) measures instantaneous rate of change. By the Power Rule, d/dx(xⁿ) = n·xⁿ⁻¹. Integration is the reverse process: ∫xⁿ dx = xⁿ⁺¹/(n+1) + C for n ≠ -1. Critical points occur where f′(x) = 0 or is undefined.'
      },
      {
        title: 'Trigonometry, Mensuration & Probability',
        content: 'Key identities include sin²(θ) + cos²(θ) = 1 and tan(θ) = sin(θ)/cos(θ). Geometry & mensuration use Area of a triangle = ½bh, Circle area = πr², Cylinder volume = πr²h, and Cone volume = ⅓πr²h. For independent events A and B, P(A ∩ B) = P(A) × P(B).'
      },
      {
        title: 'Indices, Logarithms & Sequences',
        content: 'Laws of indices: aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, and a⁰ = 1 (a ≠ 0). Laws of logarithms: log(ab) = log a + log b, log(a/b) = log a - log b, and log(aⁿ) = n log a. In an Arithmetic Progression (AP), the nth term is Tₙ = a + (n - 1)d.'
      }
    ],
    questions: [
      {
        q: 'What is the discriminant of the quadratic equation 2x² - 4x + 2 = 0?',
        options: ['0', '16', '-16', '8'],
        answer: 0,
        explanation: 'Δ = b² - 4ac = (-4)² - 4(2)(2) = 16 - 16 = 0, indicating one repeated real root.'
      },
      {
        q: 'Using the power rule, what is the derivative of f(x) = 5x³ - 2x + 7?',
        options: ['15x² - 2', '15x³ - 2', '5x² - 2', '15x² + 7'],
        answer: 0,
        explanation: 'd/dx(5x³) = 15x², d/dx(-2x) = -2, and the derivative of a constant (7) is 0.'
      },
      {
        q: 'If sin²(θ) = 0.36, what is the value of cos²(θ)?',
        options: ['0.64', '0.36', '0.80', '1.36'],
        answer: 0,
        explanation: 'Since sin²(θ) + cos²(θ) = 1, cos²(θ) = 1 - 0.36 = 0.64.'
      },
      {
        q: 'Solve for x: 3(x - 2) + 4 = 2x + 5',
        options: ['7', '3', '-3', '11'],
        answer: 0,
        explanation: '3x - 6 + 4 = 2x + 5 → 3x - 2 = 2x + 5 → x = 7.'
      },
      {
        q: 'A fair six-sided die is rolled twice. What is the probability of rolling a 6 both times?',
        options: ['1/36', '1/12', '1/6', '2/6'],
        answer: 0,
        explanation: 'Independent events multiply: (1/6) × (1/6) = 1/36.'
      }
    ]
  },
  {
    id: 'physics',
    title: 'Physics',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '18 Mins',
    color: 'from-cyan-600 to-blue-700',
    badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    description: 'Classical mechanics, thermodynamics, electromagnetism, wave optics, and quantum principles.',
    lessons: [
      {
        title: "Newton's Laws of Motion & Kinematics",
        content: "Newton's First Law defines inertia. The Second Law establishes F = ma (Force equals mass times acceleration). The Third Law states every action has an equal and opposite reaction. Core kinematic equations for constant acceleration are v = u + at and s = ut + ½at²."
      },
      {
        title: 'Work, Energy, Power & Conservation',
        content: 'Work done W = Fs cos(θ). Kinetic Energy is KE = ½mv², Gravitational Potential Energy is PE = mgh, and Power is P = W/t. In a closed system without non-conservative forces like friction, total mechanical energy remains conserved.'
      },
      {
        title: 'Electricity, Magnetism & Ohm’s Law',
        content: 'Ohm’s Law relates voltage (V), current (I), and resistance (R) via V = IR. Electrical power is P = VI = I²R = V²/R. In series circuits current is shared and resistances add (R = R₁ + R₂); in parallel circuits voltage is shared across branches.'
      },
      {
        title: 'Waves, Optics & Thermodynamics',
        content: 'Wave speed v = fλ relates wave velocity (v), frequency (f), and wavelength (λ). The First Law of Thermodynamics expresses energy conservation (ΔU = Q - W), while the Second Law governs heat flow and entropy.'
      }
    ],
    questions: [
      {
        q: 'A 10 kg object accelerates at 3 m/s². What is the net force acting on it?',
        options: ['30 N', '13 N', '3.33 N', '300 N'],
        answer: 0,
        explanation: 'By Newton’s Second Law, F = m × a = 10 kg × 3 m/s² = 30 N.'
      },
      {
        q: 'What happens to the kinetic energy of a car if its velocity is doubled?',
        options: ['It quadruples', 'It doubles', 'It remains the same', 'It halves'],
        answer: 0,
        explanation: 'KE = ½mv². Replacing v with 2v gives ½m(2v)² = 4(½mv²), four times the original.'
      },
      {
        q: 'A resistor of 12 Ω carries a current of 2 A. What is the voltage across it?',
        options: ['24 V', '6 V', '14 V', '0.17 V'],
        answer: 0,
        explanation: 'Using Ohm’s Law, V = I × R = 2 A × 12 Ω = 24 V.'
      },
      {
        q: 'Which law of thermodynamics states that entropy of an isolated system never decreases?',
        options: ['Second Law', 'First Law', 'Zeroth Law', 'Third Law'],
        answer: 0,
        explanation: 'The Second Law of Thermodynamics governs entropy and heat flow direction.'
      },
      {
        q: 'What is the SI unit of frequency?',
        options: ['Hertz (Hz)', 'Joule (J)', 'Newton (N)', 'Pascal (Pa)'],
        answer: 0,
        explanation: 'Frequency (cycles per second) is measured in Hertz (Hz).'
      }
    ]
  },
  {
    id: 'chemistry',
    title: 'Chemistry',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '18 Mins',
    color: 'from-emerald-600 to-teal-700',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Atomic structure, chemical bonding, stoichiometry, acids & bases, electrochemistry, and organic chemistry.',
    lessons: [
      {
        title: 'Atomic Structure & Periodic Trends',
        content: 'Atoms consist of protons (+), neutrons (0), and electrons (-). Atomic number equals proton count; mass number equals protons plus neutrons. Electronegativity and ionization energy generally increase across a period and decrease down a group.'
      },
      {
        title: 'Chemical Bonding & Stoichiometry',
        content: 'Ionic bonds transfer electrons typically between metals and nonmetals; covalent bonds share electron pairs; metallic bonds feature delocalized electrons. One mole equals Avogadro’s number (6.022 × 10²³) of particles, and moles n = mass / molar mass.'
      },
      {
        title: 'Acids, Bases, pH & Redox Reactions',
        content: 'pH = -log₁₀[H⁺]. Solutions with pH < 7 are acidic, pH = 7 are neutral, and pH > 7 are basic. Oxidation is loss of electrons (OIL) and reduction is gain of electrons (RIG) in redox reactions.'
      },
      {
        title: 'Chemical Kinetics, Equilibrium & Organic Chemistry',
        content: 'Temperature, concentration, surface area, and catalysts affect reaction rates. Le Chatelier’s Principle predicts how equilibrium shifts when stress is applied. Alkanes have single C-C bonds (CₙH₂ₙ₊₂), alkenes have C=C double bonds, and alkynes have C≡C triple bonds.'
      }
    ],
    questions: [
      {
        q: 'What defines the atomic number of a chemical element?',
        options: ['Number of protons', 'Number of neutrons', 'Atomic mass', 'Valence shells'],
        answer: 0,
        explanation: 'Every element is uniquely identified by the number of protons in its nucleus.'
      },
      {
        q: 'Which type of bond involves the sharing of electron pairs between atoms?',
        options: ['Covalent bond', 'Ionic bond', 'Metallic bond', 'Hydrogen bond'],
        answer: 0,
        explanation: 'Covalent bonds form when nonmetal atoms share electrons to complete valence shells.'
      },
      {
        q: 'A solution has a pH of 3. How does its acidity compare to a solution with pH 5?',
        options: ['100 times more acidic', '2 times more acidic', '10 times more acidic', '100 times more basic'],
        answer: 0,
        explanation: 'The pH scale is logarithmic (base 10); a difference of 2 units equals 10² = 100x.'
      },
      {
        q: 'Approximately how many particles are in 1 mole of a substance?',
        options: ['6.022 × 10²³', '3.14 × 10⁸', '9.81 × 10²', '1.60 × 10⁻¹⁹'],
        answer: 0,
        explanation: 'Avogadro’s constant is 6.022 × 10²³ mol⁻¹.'
      },
      {
        q: 'Which element has the highest electronegativity on the periodic table?',
        options: ['Fluorine', 'Oxygen', 'Francium', 'Chlorine'],
        answer: 0,
        explanation: 'Fluorine is the most electronegative element (3.98 on the Pauling scale).'
      }
    ]
  },
  {
    id: 'biology',
    title: 'Biology',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '18 Mins',
    color: 'from-green-600 to-lime-700',
    badgeBg: 'bg-green-50 text-green-700 border-green-200',
    description: 'Cell biology, genetics & DNA replication, human physiology, ecology, and evolutionary theory.',
    lessons: [
      {
        title: 'Cell Organelles, Photosynthesis & Respiration',
        content: 'Eukaryotic cells contain membrane-bound organelles. Mitochondria generate ATP via cellular respiration (glucose + O₂ → CO₂ + H₂O + ATP). Chloroplasts capture light energy for photosynthesis (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂).'
      },
      {
        title: 'Genetics, Mitosis/Meiosis & Central Dogma',
        content: 'Mitosis produces two genetically identical diploid body cells; meiosis produces four genetically varied haploid gametes. In DNA, A pairs with T and C pairs with G. Transcription creates mRNA from DNA; translation builds proteins at ribosomes.'
      },
      {
        title: 'Homeostasis, Circulation & Ecology',
        content: 'Homeostasis keeps internal variables (temperature, blood sugar, osmoregulation) stable via negative feedback. Arteries carry blood away from the heart; veins return blood to the heart. Around 10% of energy transfers between trophic levels.'
      }
    ],
    questions: [
      {
        q: 'Which organelle is responsible for producing most of a eukaryotic cell’s ATP?',
        options: ['Mitochondrion', 'Ribosome', 'Golgi apparatus', 'Lysosome'],
        answer: 0,
        explanation: 'Mitochondria carry out oxidative phosphorylation to generate ATP.'
      },
      {
        q: 'In DNA base pairing, Adenine (A) always pairs with which nitrogenous base?',
        options: ['Thymine (T)', 'Cytosine (C)', 'Guanine (G)', 'Uracil (U)'],
        answer: 0,
        explanation: 'In double-stranded DNA, A pairs with T via two hydrogen bonds, and C pairs with G.'
      },
      {
        q: 'What is the process by which mRNA is synthesized from a DNA template?',
        options: ['Transcription', 'Translation', 'Replication', 'Osmosis'],
        answer: 0,
        explanation: 'RNA polymerase transcribes DNA sequences into messenger RNA (mRNA).'
      },
      {
        q: 'Approximately what percentage of energy is transferred from one trophic level to the next?',
        options: ['10%', '50%', '90%', '25%'],
        answer: 0,
        explanation: 'According to the 10% rule, ~90% of energy is lost as metabolic heat at each trophic level.'
      },
      {
        q: 'Which blood vessels carry oxygenated blood away from the heart to the body?',
        options: ['Arteries', 'Veins', 'Venules', 'Lymphatics'],
        answer: 0,
        explanation: 'Systemic arteries transport oxygen-rich blood away from the left ventricle.'
      }
    ]
  },
  {
    id: 'computer-science',
    title: 'Computer Science',
    category: 'Technology',
    level: 'Core & Advanced',
    duration: '18 Mins',
    color: 'from-violet-600 to-purple-700',
    badgeBg: 'bg-violet-50 text-violet-700 border-violet-200',
    description: 'Data structures, algorithms, Big-O complexity, operating systems, databases, and networking.',
    lessons: [
      {
        title: 'Data Structures & Big-O Notation',
        content: 'Arrays give O(1) index lookup; Hash Tables average O(1) lookup and insertion; Stacks follow LIFO (Last-In, First-Out); Queues follow FIFO (First-In, First-Out). Big-O describes upper-bound growth as input size n grows.'
      },
      {
        title: 'Searching, Sorting & Recursion',
        content: 'Binary Search runs in O(log n) on sorted data by halving the search range each step. Merge Sort guarantees O(n log n) time complexity, whereas basic Bubble/Insertion sorts take O(n²) in the worst case.'
      },
      {
        title: 'Operating Systems, Networking & Databases',
        content: 'Operating systems manage CPU scheduling, processes, and virtual memory. DNS resolves domain names to IP addresses, HTTP/HTTPS powers web traffic, and relational databases enforce ACID properties.'
      }
    ],
    questions: [
      {
        q: 'What is the time complexity of Binary Search on a sorted array of n elements?',
        options: ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'],
        answer: 0,
        explanation: 'Binary search divides the remaining search interval in half at every step.'
      },
      {
        q: 'Which data structure operates on a Last-In, First-Out (LIFO) principle?',
        options: ['Stack', 'Queue', 'Linked List', 'Heap'],
        answer: 0,
        explanation: 'A Stack pushes and pops items from the top in LIFO order.'
      },
      {
        q: 'In database management, what does the "A" in ACID stand for?',
        options: ['Atomicity', 'Availability', 'Authentication', 'Aggregation'],
        answer: 0,
        explanation: 'Atomicity ensures a transaction either completes entirely or rolls back completely.'
      },
      {
        q: 'Which protocol translates human-readable domain names into IP addresses?',
        options: ['DNS', 'HTTP', 'SMTP', 'FTP'],
        answer: 0,
        explanation: 'The Domain Name System (DNS) resolves domain names to numeric IP addresses.'
      },
      {
        q: 'Which sorting algorithm has a guaranteed worst-case time complexity of O(n log n)?',
        options: ['Merge Sort', 'Bubble Sort', 'Insertion Sort', 'Selection Sort'],
        answer: 0,
        explanation: 'Merge Sort consistently splits and merges subarrays in O(n log n) time.'
      }
    ]
  },
  {
    id: 'english-literature',
    title: 'English Language & Literature',
    category: 'Humanities',
    level: 'Core & Advanced',
    duration: '15 Mins',
    color: 'from-rose-600 to-pink-700',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'Rhetorical analysis, literary devices, grammar syntax, critical reading, and composition.',
    lessons: [
      {
        title: 'Rhetorical Appeals: Ethos, Pathos, Logos',
        content: 'Ethos establishes speaker credibility and character; Pathos appeals to emotion and empathy; Logos uses logic, evidence, and structured reasoning.'
      },
      {
        title: 'Figurative Language & Literary Devices',
        content: 'Similes compare using "like" or "as"; metaphors state direct equivalence; personification gives human traits to non-human things; irony contrasts expectation with reality.'
      },
      {
        title: 'Grammar, Clauses & Active Voice',
        content: 'A semicolon joins two related independent clauses without a coordinating conjunction. Active voice puts the doer of the action in the subject position for crisp, direct writing.'
      }
    ],
    questions: [
      {
        q: 'Which rhetorical appeal relies primarily on statistics, facts, and logical reasoning?',
        options: ['Logos', 'Pathos', 'Ethos', 'Kairos'],
        answer: 0,
        explanation: 'Logos appeals to reason and evidence to substantiate an argument.'
      },
      {
        q: 'Identify the literary device: "The wind whispered secrets through the ancient pines."',
        options: ['Personification', 'Hyperbole', 'Onomatopoeia', 'Oxymoron'],
        answer: 0,
        explanation: 'Giving human qualities ("whispered secrets") to wind is personification.'
      },
      {
        q: 'Which punctuation mark properly joins two independent clauses without a conjunction?',
        options: ['Semicolon (;)', 'Comma (,)', 'Apostrophe (’)', 'Hyphen (-)'],
        answer: 0,
        explanation: 'A semicolon links two standalone sentences that share a closely connected idea.'
      },
      {
        q: 'What is a "bildungsroman" in literature?',
        options: ['A coming-of-age novel', 'A tragic play in verse', 'A satirical poem', 'An epic war chronicle'],
        answer: 0,
        explanation: 'A bildungsroman traces the psychological and moral growth of a protagonist from youth to adulthood.'
      },
      {
        q: 'Which sentence is written in the active voice?',
        options: ['The researcher published the findings.', 'The findings were published by the researcher.', 'The report had been reviewed.', 'Mistakes were made during testing.'],
        answer: 0,
        explanation: 'The subject ("The researcher") directly performs the verb ("published").'
      }
    ]
  },
  {
    id: 'economics',
    title: 'Economics',
    category: 'Social Sciences',
    level: 'Core & Advanced',
    duration: '18 Mins',
    color: 'from-amber-600 to-orange-700',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Microeconomics, supply & demand elasticity, macroeconomic indicators, fiscal and monetary policy.',
    lessons: [
      {
        title: 'Scarcity, Opportunity Cost & Supply/Demand',
        content: 'Scarcity means unlimited wants face limited resources, creating opportunity cost (the next best alternative forgone). Equilibrium occurs where quantity demanded equals quantity supplied.'
      },
      {
        title: 'Gross Domestic Product (GDP) & Inflation',
        content: 'Expenditure GDP = C + I + G + (X - M) (Consumption, Investment, Government Spending, and Net Exports). Inflation is a sustained increase in the general price level that erodes purchasing power.'
      },
      {
        title: 'Monetary Policy, Fiscal Policy & Market Structures',
        content: 'Central banks manage money supply and interest rates (monetary policy), while governments adjust taxes and public spending (fiscal policy). Market structures range from perfect competition and oligopoly to monopoly.'
      }
    ],
    questions: [
      {
        q: 'What is the expenditure formula for Gross Domestic Product (GDP)?',
        options: ['C + I + G + (X - M)', 'C + S + T', 'P × Q - Tax', 'I + G - M'],
        answer: 0,
        explanation: 'GDP equals Consumption + Investment + Government Spending + Net Exports (Exports minus Imports).'
      },
      {
        q: 'What is "opportunity cost"?',
        options: ['The value of the next best alternative forgone', 'Total fixed and variable expenses', 'The retail price minus tax', 'Sunk historical expenditure'],
        answer: 0,
        explanation: 'Opportunity cost represents the highest-valued alternative given up when making a choice.'
      },
      {
        q: 'If demand for a product is price inelastic, what happens to total revenue when price rises?',
        options: ['Total revenue increases', 'Total revenue decreases', 'Total revenue drops to zero', 'Quantity demanded drops to zero'],
        answer: 0,
        explanation: 'With inelastic demand, the percentage drop in quantity is smaller than the percentage rise in price.'
      },
      {
        q: 'Which institution typically controls monetary policy and benchmark interest rates?',
        options: ['The Central Bank', 'The Ministry of Trade', 'Commercial Retail Banks', 'Stock Exchanges'],
        answer: 0,
        explanation: 'Central banks regulate money supply and interest rates to manage inflation and employment.'
      },
      {
        q: 'A market structure with a single seller and high barriers to entry is called a:',
        options: ['Monopoly', 'Oligopoly', 'Perfect Competition', 'Monopsony'],
        answer: 0,
        explanation: 'A monopoly exists when one firm is the sole producer of a good with no close substitutes.'
      }
    ]
  },
  {
    id: 'world-history',
    title: 'World History',
    category: 'Humanities',
    level: 'Core & Advanced',
    duration: '15 Mins',
    color: 'from-stone-600 to-amber-800',
    badgeBg: 'bg-stone-100 text-stone-800 border-stone-300',
    description: 'Ancient civilizations, trade routes, the Industrial Revolution, World Wars, and modern geopolitics.',
    lessons: [
      {
        title: 'Ancient Civilizations, Law & Trade Routes',
        content: 'Early river valley civilizations developed writing, irrigation, and legal codes such as Hammurabi’s Code. Overland and maritime trade networks—including the Silk Road and trans-Saharan routes—exchanged goods, science, and culture.'
      },
      {
        title: 'Industrialization & Political Revolutions',
        content: 'The Industrial Revolution introduced steam power, mechanized factories, and railways, reshaping labor and urbanization, while political revolutions redefined sovereignty and citizenship.'
      },
      {
        title: '20th-Century Global Order & Institutions',
        content: 'After World War II (1939–1945), nations created the United Nations in 1945 and Bretton Woods institutions to promote diplomacy, international law, and global economic stability.'
      }
    ],
    questions: [
      {
        q: 'Which ancient Babylonian ruler is famous for one of the earliest written legal codes?',
        options: ['Hammurabi', 'Cyrus the Great', 'Ashoka', 'Pericles'],
        answer: 0,
        explanation: 'The Code of Hammurabi (c. 1750 BCE) inscribed 282 laws on a stone stele.'
      },
      {
        q: 'Where did the First Industrial Revolution begin in the late 18th century?',
        options: ['Great Britain', 'Germany', 'United States', 'Japan'],
        answer: 0,
        explanation: 'Great Britain led industrialization due to coal deposits, capital, and textile inventions.'
      },
      {
        q: 'In what year was the United Nations officially founded?',
        options: ['1945', '1919', '1939', '1955'],
        answer: 0,
        explanation: 'The UN Charter entered into force on October 24, 1945, after WWII.'
      },
      {
        q: 'What overland network linked China with the Mediterranean world for centuries?',
        options: ['The Silk Road', 'The Amber Trail', 'The Hanseatic League', 'The Spice Strait'],
        answer: 0,
        explanation: 'The Silk Road facilitated trade in silk, spices, paper, and cultural exchange across Eurasia.'
      },
      {
        q: 'Which event in 1789 marked the beginning of the French Revolution?',
        options: ['Storming of the Bastille', 'Battle of Waterloo', 'Treaty of Westphalia', 'Congress of Vienna'],
        answer: 0,
        explanation: 'Parisians stormed the Bastille fortress on July 14, 1789, symbolizing resistance to absolute monarchy.'
      }
    ]
  },
  {
    id: 'geography',
    title: 'Geography',
    category: 'Social Sciences',
    level: 'Core & Advanced',
    duration: '15 Mins',
    color: 'from-teal-600 to-cyan-700',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    description: 'Plate tectonics, climatology, biomes, demographic transitions, and cartography.',
    lessons: [
      {
        title: 'Plate Tectonics & Landforms',
        content: 'Earth’s lithosphere is divided into tectonic plates. Divergent boundaries form mid-ocean ridges, convergent boundaries build mountain ranges and trenches, and transform faults cause earthquakes.'
      },
      {
        title: 'Climate Zones, Atmosphere & Coriolis Effect',
        content: 'Latitude, elevation, ocean currents, and prevailing winds determine climate. The ozone layer sits in the stratosphere, and Earth’s rotation causes the Coriolis effect deflecting winds.'
      },
      {
        title: 'Human Geography & Population Dynamics',
        content: 'Longitude is measured east or west of the Prime Meridian (0°), while latitude is measured north or south of the Equator (0°). The Demographic Transition Model tracks birth and death rate shifts over time.'
      }
    ],
    questions: [
      {
        q: 'What is the longest river in Africa and one of the longest in the world?',
        options: ['The Nile River', 'The Congo River', 'The Niger River', 'The Zambezi River'],
        answer: 0,
        explanation: 'The Nile stretches roughly 6,650 km northward into the Mediterranean Sea.'
      },
      {
        q: 'Which imaginary line sits at 0° longitude?',
        options: ['Prime Meridian', 'Equator', 'Tropic of Cancer', 'International Date Line'],
        answer: 0,
        explanation: 'The Prime Meridian passes through Greenwich, England, defining 0° longitude.'
      },
      {
        q: 'What type of plate boundary creates the Himalayan mountain range?',
        options: ['Convergent continental-continental', 'Divergent oceanic', 'Transform fault', 'Hotspot plume'],
        answer: 0,
        explanation: 'The collision of the Indian and Eurasian tectonic plates uplifts the Himalayas.'
      },
      {
        q: 'Which layer of Earth’s atmosphere contains the ozone layer?',
        options: ['Stratosphere', 'Troposphere', 'Mesosphere', 'Thermosphere'],
        answer: 0,
        explanation: 'The stratosphere absorbs harmful ultraviolet radiation via ozone molecules.'
      },
      {
        q: 'What causes the deflection of global wind patterns known as the Coriolis effect?',
        options: ['Earth’s rotation', 'Solar flares', 'Lunar gravity', 'Ocean salinity'],
        answer: 0,
        explanation: 'Earth’s eastward rotation deflects winds and ocean currents across latitudes.'
      }
    ]
  },
  {
    id: 'government-civics',
    title: 'Government & Civics',
    category: 'Social Sciences',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-indigo-600 to-blue-800',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'Constitutional systems, separation of powers, rule of law, civil rights, and public policy.',
    lessons: [
      {
        title: 'Separation of Powers & Checks and Balances',
        content: 'Constitutional democracies divide authority across Legislative (makes laws), Executive (enforces laws), and Judicial (interprets laws and reviews constitutionality) branches.'
      },
      {
        title: 'Federalism, Legislatures & Rule of Law',
        content: 'Federal systems divide powers between central and regional governments. A bicameral legislature has two chambers, and the Rule of Law ensures everyone is subject to the law, protected by safeguards like habeas corpus.'
      }
    ],
    questions: [
      {
        q: 'Which branch of government is responsible for interpreting laws and reviewing constitutionality?',
        options: ['Judicial branch', 'Executive branch', 'Legislative branch', 'Administrative agency'],
        answer: 0,
        explanation: 'Courts and judges comprise the judicial branch.'
      },
      {
        q: 'What principle ensures that no individual or government official is above the law?',
        options: ['Rule of Law', 'Executive Privilege', 'Sovereign Immunity', 'Mercantilism'],
        answer: 0,
        explanation: 'The Rule of Law holds all citizens and institutions accountable to publicly promulgated laws.'
      },
      {
        q: 'In a federal system, how is governmental power structured?',
        options: ['Divided between national and regional governments', 'Held exclusively by local mayors', 'Concentrated in a single monarch', 'Controlled by military decree'],
        answer: 0,
        explanation: 'Federalism constitutionally divides authority between central and subnational governments.'
      },
      {
        q: 'What is a bicameral legislature?',
        options: ['A parliament with two chambers', 'A single-chamber assembly', 'A judicial council', 'A cabinet committee'],
        answer: 0,
        explanation: 'Bicameral legislatures consist of two houses (e.g., Senate and House of Representatives).'
      },
      {
        q: 'Which right protects citizens from unlawful detention without trial?',
        options: ['Habeas Corpus', 'Eminent Domain', 'Double Jeopardy', 'Filibuster'],
        answer: 0,
        explanation: 'Habeas corpus requires authorities to bring a detained person before a court.'
      }
    ]
  },
  {
    id: 'accounting',
    title: 'Financial Accounting',
    category: 'Business',
    level: 'Core & Advanced',
    duration: '15 Mins',
    color: 'from-slate-700 to-zinc-800',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
    description: 'The accounting equation, balance sheets, income statements, double-entry bookkeeping, and cash flows.',
    lessons: [
      {
        title: 'The Fundamental Accounting Equation & Double Entry',
        content: 'Assets = Liabilities + Equity. Every transaction affects at least two accounts so total debits equal total credits. Debits increase Assets and Expenses; credits increase Liabilities, Equity, and Revenue.'
      },
      {
        title: 'Financial Statements & Accrual Accounting',
        content: 'The Income Statement tracks revenues minus expenses over a period; the Balance Sheet reports assets, liabilities, and equity at a point in time. Accrual accounting recognizes revenue when earned.'
      }
    ],
    questions: [
      {
        q: 'What is the fundamental accounting equation?',
        options: ['Assets = Liabilities + Equity', 'Assets + Liabilities = Equity', 'Revenue - Assets = Profit', 'Equity = Assets + Liabilities'],
        answer: 0,
        explanation: 'Resources owned (Assets) are financed either by creditors (Liabilities) or owners (Equity).'
      },
      {
        q: 'Which financial statement reports a company’s revenues and expenses over a specific period?',
        options: ['Income Statement', 'Balance Sheet', 'Statement of Retained Earnings', 'Trial Balance'],
        answer: 0,
        explanation: 'The Income Statement (P&L) measures financial performance over a reporting period.'
      },
      {
        q: 'Under accrual accounting, when is revenue recognized?',
        options: ['When earned, regardless of when cash is received', 'Only when cash enters the bank', 'At the end of the fiscal year', 'When an invoice is printed'],
        answer: 0,
        explanation: 'Accrual accounting matches revenues to the period in which goods or services are delivered.'
      },
      {
        q: 'Which of the following is classified as a current asset?',
        options: ['Accounts Receivable', 'Accounts Payable', 'Long-Term Debt', 'Common Stock'],
        answer: 0,
        explanation: 'Accounts Receivable represents cash expected from customers within one year.'
      },
      {
        q: 'In double-entry bookkeeping, a debit increases which type of account?',
        options: ['Assets and Expenses', 'Liabilities and Revenue', 'Common Equity', 'Retained Earnings'],
        answer: 0,
        explanation: 'Debits increase asset and expense balances; credits increase liability, equity, and revenue balances.'
      }
    ]
  },
  {
    id: 'business-management',
    title: 'Business & Entrepreneurship',
    category: 'Business',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-sky-600 to-indigo-700',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'Strategic planning, SWOT analysis, marketing mix (4Ps), operations, and venture scaling.',
    lessons: [
      {
        title: 'SWOT Analysis, MVP & Strategy',
        content: 'SWOT examines internal Strengths and Weaknesses alongside external Opportunities and Threats. Lean startups build a Minimum Viable Product (MVP) to test core value with customers early.'
      },
      {
        title: 'Marketing Mix (4Ps), ROI & Leadership',
        content: 'The 4Ps are Product, Price, Place, and Promotion. Return on Investment (ROI) evaluates net gain relative to investment cost, while participative leadership invites team input in decisions.'
      }
    ],
    questions: [
      {
        q: 'In a SWOT analysis, which two factors represent internal organizational attributes?',
        options: ['Strengths and Weaknesses', 'Opportunities and Threats', 'Strengths and Opportunities', 'Weaknesses and Threats'],
        answer: 0,
        explanation: 'Strengths and Weaknesses are internal; Opportunities and Threats are external market factors.'
      },
      {
        q: 'What are the traditional 4Ps of the Marketing Mix?',
        options: ['Product, Price, Place, Promotion', 'People, Process, Profit, Plan', 'Product, Patent, Profit, Public', 'Price, Policy, Platform, Pitch'],
        answer: 0,
        explanation: 'Product, Price, Place, and Promotion form the classic marketing framework.'
      },
      {
        q: 'What does ROI stand for in business performance evaluation?',
        options: ['Return on Investment', 'Rate of Inflation', 'Revenue Over Inventory', 'Risk of Insolvency'],
        answer: 0,
        explanation: 'ROI measures net profit relative to the cost of an investment.'
      },
      {
        q: 'What is a Minimum Viable Product (MVP)?',
        options: ['A version with core features built to validate customer demand quickly', 'The final mass-produced flagship item', 'A product sold below manufacturing cost', 'An internal prototype never shown to users'],
        answer: 0,
        explanation: 'An MVP tests hypotheses with early adopters using minimal engineering overhead.'
      },
      {
        q: 'Which leadership style empowers team members to participate in decision-making?',
        options: ['Democratic / Participative', 'Autocratic', 'Laissez-faire', 'Bureaucratic'],
        answer: 0,
        explanation: 'Democratic leadership encourages collaboration and shared input.'
      }
    ]
  },
  {
    id: 'statistics',
    title: 'Statistics & Data Science',
    category: 'STEM',
    level: 'Advanced',
    duration: '15 Mins',
    color: 'from-fuchsia-600 to-purple-700',
    badgeBg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    description: 'Descriptive statistics, normal distributions, hypothesis testing, p-values, and linear regression.',
    lessons: [
      {
        title: 'Mean, Median, Mode & Dispersion',
        content: 'Mean is the sum of values divided by count; Median is the middle value of sorted data (less sensitive to outliers); Mode is the most frequent value. Standard deviation measures spread around the mean.'
      },
      {
        title: 'Normal Distribution, Correlation & p-Values',
        content: 'In a normal distribution, ~68% lies within ±1 SD, ~95% within ±2 SD, and ~99.7% within ±3 SD. Correlation (r) ranges from -1 to +1. When p < α (typically 0.05), we reject the null hypothesis.'
      }
    ],
    questions: [
      {
        q: 'Which measure of central tendency is least affected by extreme outliers?',
        options: ['Median', 'Mean', 'Range', 'Variance'],
        answer: 0,
        explanation: 'The median depends only on the middle rank order, making it robust against extreme values.'
      },
      {
        q: 'In a normal distribution, roughly what percentage of values fall within ±2 standard deviations of the mean?',
        options: ['95%', '68%', '99.7%', '50%'],
        answer: 0,
        explanation: 'The Empirical Rule states 68-95-99.7% for 1, 2, and 3 standard deviations.'
      },
      {
        q: 'What does a correlation coefficient (r) of -0.92 indicate?',
        options: ['A strong negative linear relationship', 'A weak positive relationship', 'No correlation', 'A causal proof'],
        answer: 0,
        explanation: 'Values close to -1 indicate a strong inverse linear association.'
      },
      {
        q: 'If a p-value is 0.01 and the significance level α is 0.05, what is the standard statistical decision?',
        options: ['Reject the null hypothesis', 'Accept the null hypothesis', 'Increase sample size immediately', 'Declare zero variance'],
        answer: 0,
        explanation: 'Because p (0.01) < α (0.05), the result is statistically significant.'
      },
      {
        q: 'Find the median of the dataset: [4, 12, 7, 19, 9]',
        options: ['9', '10.2', '7', '12'],
        answer: 0,
        explanation: 'Ordered: [4, 7, 9, 12, 19]. The middle number is 9.'
      }
    ]
  },
  {
    id: 'psychology',
    title: 'Psychology',
    category: 'Social Sciences',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-pink-600 to-rose-700',
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
    description: 'Cognitive processes, behavioral conditioning, memory systems, neurobiology, and human development.',
    lessons: [
      {
        title: 'Classical & Operant Conditioning',
        content: 'Pavlovian classical conditioning pairs a neutral stimulus with an unconditioned stimulus to trigger a conditioned response. Operant conditioning shapes behavior using reinforcement (increases behavior) and punishment (decreases behavior).'
      },
      {
        title: 'Memory, Brain Structures & Cognitive Biases',
        content: 'The hippocampus helps consolidate new long-term declarative memories. Confirmation bias leads people to favor information that aligns with existing beliefs. Maslow’s hierarchy starts with physiological needs.'
      }
    ],
    questions: [
      {
        q: 'Who is best known for experiments on classical conditioning using dogs?',
        options: ['Ivan Pavlov', 'B.F. Skinner', 'Sigmund Freud', 'Jean Piaget'],
        answer: 0,
        explanation: 'Pavlov conditioned dogs to salivate at the sound of a bell paired with food.'
      },
      {
        q: 'In operant conditioning, what is the purpose of positive reinforcement?',
        options: ['Increase a behavior by adding a desirable stimulus', 'Decrease a behavior by removing a privilege', 'Eliminate reflexes', 'Induce amnesia'],
        answer: 0,
        explanation: 'Reinforcement always strengthens or increases the likelihood of a behavior recurring.'
      },
      {
        q: 'Which brain structure plays a critical role in consolidating new explicit long-term memories?',
        options: ['Hippocampus', 'Cerebellum', 'Medulla oblongata', 'Occipital lobe'],
        answer: 0,
        explanation: 'The hippocampus converts short-term declarative experiences into durable long-term memories.'
      },
      {
        q: 'What is "confirmation bias"?',
        options: ['Favoring information that supports existing beliefs', 'Forgetting recent events', 'Overestimating rare dangers', 'Conforming to peer pressure'],
        answer: 0,
        explanation: 'Confirmation bias leads people to seek and recall evidence confirming preconceptions.'
      },
      {
        q: 'According to Maslow’s hierarchy, which needs must be met first?',
        options: ['Physiological needs', 'Self-actualization', 'Esteem needs', 'Belongingness'],
        answer: 0,
        explanation: 'Basic survival needs (food, water, shelter) form the base of Maslow’s pyramid.'
      }
    ]
  },
  {
    id: 'sociology',
    title: 'Sociology',
    category: 'Social Sciences',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-orange-600 to-red-700',
    badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
    description: 'Social institutions, cultural norms, stratification, socialization, and sociological paradigms.',
    lessons: [
      {
        title: 'Functionalism, Conflict Theory & Interactionism',
        content: 'Structural functionalism emphasizes social stability and interdependence; conflict theory examines power and resource inequality; symbolic interactionism focuses on everyday symbols and shared meanings.'
      },
      {
        title: 'Socialization, Culture & Stratification',
        content: 'Family is typically the earliest agent of socialization. Ethnocentrism judges other cultures by one’s own cultural standards, while social stratification ranks groups across wealth, status, and power.'
      }
    ],
    questions: [
      {
        q: 'Which sociological perspective views society as a complex system whose parts work together to promote stability?',
        options: ['Structural Functionalism', 'Conflict Theory', 'Symbolic Interactionism', 'Dramaturgy'],
        answer: 0,
        explanation: 'Functionalism compares social institutions to organs sustaining a healthy body.'
      },
      {
        q: 'What term describes judging another culture solely by the values and standards of one’s own culture?',
        options: ['Ethnocentrism', 'Cultural relativism', 'Assimilation', 'Social mobility'],
        answer: 0,
        explanation: 'Ethnocentrism evaluates other cultures using one’s own cultural norms as the baseline.'
      },
      {
        q: 'Which agent of socialization typically has the earliest impact on a child?',
        options: ['Family', 'Workplace', 'Mass media', 'University'],
        answer: 0,
        explanation: 'The family serves as the primary agent of early childhood socialization.'
      },
      {
        q: 'What is "social stratification"?',
        options: ['Hierarchical ranking of people in a society', 'Geographic migration', 'Language evolution', 'Urban zoning'],
        answer: 0,
        explanation: 'Stratification categorizes groups by wealth, income, education, and power.'
      },
      {
        q: 'Which theorist is closely associated with Conflict Theory and class struggle?',
        options: ['Karl Marx', 'Émile Durkheim', 'Max Weber', 'Auguste Comte'],
        answer: 0,
        explanation: 'Karl Marx analyzed socioeconomic conflict between owners of capital and workers.'
      }
    ]
  },
  {
    id: 'philosophy',
    title: 'Philosophy & Ethics',
    category: 'Humanities',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-purple-700 to-indigo-800',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'Epistemology, formal logic, normative ethics (utilitarianism, deontology, virtue ethics), and metaphysics.',
    lessons: [
      {
        title: 'Utilitarianism, Deontology & Virtue Ethics',
        content: 'Utilitarianism evaluates actions by maximizing overall well-being/happiness; Deontology (Kant) centers on moral duty and universal rules; Virtue Ethics focuses on moral character.'
      },
      {
        title: 'Epistemology, Classical Philosophy & Logic Fallacies',
        content: 'Epistemology studies knowledge and justification. Plato wrote The Republic. Attacking a person rather than their argument is an ad hominem fallacy.'
      }
    ],
    questions: [
      {
        q: 'Which ethical theory evaluates the morality of an action based on maximizing overall happiness for the greatest number?',
        options: ['Utilitarianism', 'Deontology', 'Virtue Ethics', 'Nihilism'],
        answer: 0,
        explanation: 'Utilitarianism is a consequentialist framework centered on net utility or well-being.'
      },
      {
        q: 'Immanuel Kant’s "Categorical Imperative" belongs to which branch of ethics?',
        options: ['Deontology', 'Hedonism', 'Relativism', 'Pragmatism'],
        answer: 0,
        explanation: 'Deontology grounds morality in universal duties rather than consequences.'
      },
      {
        q: 'What branch of philosophy studies the nature, origin, and scope of knowledge?',
        options: ['Epistemology', 'Aesthetics', 'Metaphysics', 'Axiology'],
        answer: 0,
        explanation: 'Epistemology asks "What do we know, and how do we know it?"'
      },
      {
        q: 'Who wrote "The Republic" and founded the Academy in Athens?',
        options: ['Plato', 'Aristotle', 'Socrates', 'Epicurus'],
        answer: 0,
        explanation: 'Plato authored The Republic, exploring justice and the ideal state.'
      },
      {
        q: 'In logic, what is a fallacy that attacks the person making an argument rather than the argument itself?',
        options: ['Ad Hominem', 'Straw Man', 'Slippery Slope', 'Circular Reasoning'],
        answer: 0,
        explanation: 'Ad hominem diverts attention from logic to personal traits.'
      }
    ]
  },
  {
    id: 'environmental-science',
    title: 'Environmental Science',
    category: 'STEM',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-lime-600 to-emerald-700',
    badgeBg: 'bg-lime-50 text-lime-700 border-lime-200',
    description: 'Ecosystems, biogeochemical cycles, renewable energy, biodiversity conservation, and climate science.',
    lessons: [
      {
        title: 'Cycles, Biodiversity & Eutrophication',
        content: 'Nitrogen fixation converts atmospheric N₂ into usable forms. Biodiversity spans genetic, species, and ecosystem variety. Excess nutrient runoff causes eutrophication and oxygen depletion in waterways.'
      },
      {
        title: 'Climate Change & Energy Resources',
        content: 'Rising carbon dioxide (CO₂) from fossil fuels enhances the greenhouse effect. Solar, wind, hydro, and geothermal are renewable resources, whereas coal, oil, and natural gas are non-renewable.'
      }
    ],
    questions: [
      {
        q: 'Which gas is the primary anthropogenic driver of modern global warming?',
        options: ['Carbon Dioxide (CO₂)', 'Nitrogen (N₂)', 'Argon (Ar)', 'Oxygen (O₂)'],
        answer: 0,
        explanation: 'Burning fossil fuels increases atmospheric CO₂, trapping outgoing infrared radiation.'
      },
      {
        q: 'What process converts atmospheric nitrogen gas (N₂) into ammonia usable by plants?',
        options: ['Nitrogen fixation', 'Photosynthesis', 'Transpiration', 'Eutrophication'],
        answer: 0,
        explanation: 'Specialized bacteria and lightning fix inert N₂ into reactive nitrogen compounds.'
      },
      {
        q: 'Which of the following is a non-renewable energy resource?',
        options: ['Natural Gas', 'Geothermal', 'Solar Photovoltaic', 'Offshore Wind'],
        answer: 0,
        explanation: 'Natural gas is a finite fossil fuel formed over millions of years.'
      },
      {
        q: 'What is "biodiversity"?',
        options: ['The variety of life across genes, species, and ecosystems', 'Only the number of trees in a forest', 'Soil mineral density', 'Atmospheric humidity'],
        answer: 0,
        explanation: 'Biodiversity encompasses genetic, species, and ecosystem diversity.'
      },
      {
        q: 'Excess nutrient runoff (nitrogen and phosphorus) into lakes causing algal blooms is called:',
        options: ['Eutrophication', 'Desalination', 'Sublimation', 'Desertification'],
        answer: 0,
        explanation: 'Eutrophication depletes dissolved oxygen when algae decompose.'
      }
    ]
  },
  {
    id: 'health-medicine',
    title: 'Health & Human Anatomy',
    category: 'STEM',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-red-600 to-rose-700',
    badgeBg: 'bg-red-50 text-red-700 border-red-200',
    description: 'Human organ systems, immunology, nutrition science, epidemiology, and public health fundamentals.',
    lessons: [
      {
        title: 'Respiratory, Endocrine & Integumentary Systems',
        content: 'Gas exchange happens in the alveoli of the lungs. The pancreas secretes insulin to regulate blood glucose. Skin is the body’s largest organ.'
      },
      {
        title: 'Immunity & Macronutrients',
        content: 'B lymphocytes produce targeted antibodies in adaptive immunity. Carbohydrates provide rapid energy alongside proteins and fats as core macronutrients.'
      }
    ],
    questions: [
      {
        q: 'Where in the human lungs does gas exchange between air and blood take place?',
        options: ['Alveoli', 'Trachea', 'Bronchi', 'Epiglottis'],
        answer: 0,
        explanation: 'Tiny thin-walled alveoli are surrounded by capillaries for rapid O₂/CO₂ diffusion.'
      },
      {
        q: 'Which white blood cells produce antibodies as part of adaptive immunity?',
        options: ['B lymphocytes (B cells)', 'Red blood cells', 'Platelets', 'Osteocytes'],
        answer: 0,
        explanation: 'Activated B cells differentiate into plasma cells that secrete specific antibodies.'
      },
      {
        q: 'Which organ produces insulin to regulate blood glucose levels?',
        options: ['Pancreas', 'Liver', 'Spleen', 'Gallbladder'],
        answer: 0,
        explanation: 'Beta cells in the pancreatic islets secrete insulin.'
      },
      {
        q: 'Which macronutrient serves as the body’s primary rapid energy source?',
        options: ['Carbohydrates', 'Vitamins', 'Minerals', 'Water'],
        answer: 0,
        explanation: 'Carbohydrates break down into glucose to fuel cellular respiration.'
      },
      {
        q: 'What is the largest organ of the human body?',
        options: ['Skin', 'Liver', 'Brain', 'Small Intestine'],
        answer: 0,
        explanation: 'The integumentary system (skin) is the body’s largest external organ.'
      }
    ]
  },
  {
    id: 'law-jurisprudence',
    title: 'Law & Jurisprudence',
    category: 'Professional',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-zinc-700 to-slate-800',
    badgeBg: 'bg-zinc-100 text-zinc-800 border-zinc-300',
    description: 'Contract law, torts, criminal vs. civil procedure, intellectual property, and legal reasoning.',
    lessons: [
      {
        title: 'Contracts, Torts & Intellectual Property',
        content: 'Valid contracts require offer, acceptance, consideration (exchange of value), intent, and capacity. Torts address civil wrongs like negligence, while copyright protects original creative works.'
      },
      {
        title: 'Criminal vs. Civil Standards & Precedent',
        content: 'Criminal cases require proof beyond a reasonable doubt. Stare decisis refers to following established judicial precedent.'
      }
    ],
    questions: [
      {
        q: 'Which element refers to the exchange of value required for a binding contract?',
        options: ['Consideration', 'Jurisdiction', 'Subpoena', 'Arbitration'],
        answer: 0,
        explanation: 'Consideration is the bargained-for exchange of value between parties.'
      },
      {
        q: 'What is the standard of proof in a criminal trial?',
        options: ['Beyond a reasonable doubt', 'Preponderance of the evidence', 'Reasonable suspicion', 'Probable cause'],
        answer: 0,
        explanation: 'Criminal convictions require the highest evidentiary standard.'
      },
      {
        q: 'Which form of intellectual property protects original literary, musical, and software works?',
        options: ['Copyright', 'Trademark', 'Utility Patent', 'Trade Secret'],
        answer: 0,
        explanation: 'Copyright protects original creative expression fixed in a tangible medium.'
      },
      {
        q: 'A civil wrong that causes harm or loss resulting in legal liability is called a:',
        options: ['Tort', 'Felony', 'Statute', 'Indictment'],
        answer: 0,
        explanation: 'Negligence and defamation are common examples of torts.'
      },
      {
        q: 'What Latin term means standing by decided cases (judicial precedent)?',
        options: ['Stare decisis', 'Mens rea', 'Caveat emptor', 'Pro bono'],
        answer: 0,
        explanation: 'Stare decisis promotes consistency in common-law legal systems.'
      }
    ]
  },
  {
    id: 'astronomy',
    title: 'Astronomy & Astrophysics',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '12 Mins',
    color: 'from-indigo-800 to-violet-900',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    description: 'Solar system mechanics, stellar evolution, galaxies, cosmology, and observational astronomy.',
    lessons: [
      {
        title: 'Stars, Fusion & Black Holes',
        content: 'Main-sequence stars fuse hydrogen into helium in their cores. A black hole’s event horizon marks the boundary where escape velocity exceeds the speed of light.'
      },
      {
        title: 'Planets, Light-Years & Expanding Universe',
        content: 'Jupiter is the most massive planet in our solar system. A light-year measures distance (~9.46 trillion km), and galactic redshift supports an expanding universe.'
      }
    ],
    questions: [
      {
        q: 'What process powers main-sequence stars like our Sun?',
        options: ['Nuclear fusion of hydrogen into helium', 'Nuclear fission of uranium', 'Chemical combustion', 'Gravitational friction alone'],
        answer: 0,
        explanation: 'Extreme core temperature and pressure fuse hydrogen nuclei into helium, releasing energy.'
      },
      {
        q: 'What does a light-year measure?',
        options: ['Distance', 'Time', 'Luminosity', 'Mass'],
        answer: 0,
        explanation: 'A light-year is the distance light travels in one Julian year (~9.46 trillion km).'
      },
      {
        q: 'Which planet in our solar system has the largest mass?',
        options: ['Jupiter', 'Saturn', 'Neptune', 'Earth'],
        answer: 0,
        explanation: 'Jupiter is more than twice as massive as all other planets combined.'
      },
      {
        q: 'What observation led Edwin Hubble to conclude the universe is expanding?',
        options: ['Redshift of distant galaxies', 'Solar eclipses', 'Lunar phases', 'Asteroid belts'],
        answer: 0,
        explanation: 'Light from distant galaxies shifts toward longer red wavelengths as space expands.'
      },
      {
        q: 'What is the boundary around a black hole beyond which nothing can escape?',
        options: ['Event Horizon', 'Corona', 'Photosphere', 'Kuiper Belt'],
        answer: 0,
        explanation: 'At the event horizon, escape velocity exceeds the speed of light.'
      }
    ]
  },
  {
    id: 'french-language',
    title: 'French Language',
    category: 'Languages',
    level: 'Core',
    duration: '12 Mins',
    color: 'from-blue-500 to-rose-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Essential vocabulary, present & past tense conjugations, articles, and everyday comprehension.',
    lessons: [
      {
        title: 'Être, Avoir & Age Expressions',
        content: 'Être (to be): je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. Avoir (to have): j’ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont—also used for age ("J’ai vingt ans" = I am twenty).'
      },
      {
        title: 'Articles, Vocabulary & Politeness',
        content: 'Feminine singular nouns often take "la" or "une" (la maison). "Bibliothèque" means library, and "De rien" means "You’re welcome."'
      }
    ],
    questions: [
      {
        q: 'How do you say "We are" in French using the verb être?',
        options: ['Nous sommes', 'Nous avons', 'Vous êtes', 'Ils sont'],
        answer: 0,
        explanation: '"Nous sommes" is the first-person plural conjugation of être.'
      },
      {
        q: 'Which definite article precedes a feminine singular noun starting with a consonant?',
        options: ['La', 'Le', 'Les', 'Un'],
        answer: 0,
        explanation: '"La" is used for feminine singular nouns (e.g., la maison).'
      },
      {
        q: 'What does "Bibliothèque" mean in English?',
        options: ['Library', 'Bookstore', 'Museum', 'University'],
        answer: 0,
        explanation: 'Bibliothèque means library (librairie means bookstore).'
      },
      {
        q: 'Translate: "J’ai vingt ans."',
        options: ['I am twenty years old.', 'I have twenty books.', 'It is twenty o’clock.', 'I want twenty apples.'],
        answer: 0,
        explanation: 'French uses "avoir" (to have) to express age.'
      },
      {
        q: 'Which phrase means "You’re welcome" in French?',
        options: ['De rien', 'Au revoir', 'Bonne nuit', 'Excusez-moi'],
        answer: 0,
        explanation: '"De rien" or "Je vous en prie" means you’re welcome.'
      }
    ]
  },
  {
    id: 'critical-thinking',
    title: 'Quantitative & Critical Reasoning',
    category: 'Aptitude',
    level: 'Exam Prep',
    duration: '12 Mins',
    color: 'from-emerald-700 to-cyan-800',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    description: 'Aptitude test mastery, logical deduction, pattern sequences, ratios, and analytical problem solving.',
    lessons: [
      {
        title: 'Deductive Logic & Syllogisms',
        content: 'If all A are B and all B are C, all A are C. Avoid assuming the converse ("If P then Q" does not automatically prove "If Q then P").'
      },
      {
        title: 'Sequences, Percentages & Proportions',
        content: 'Check differences or ratios to spot sequence rules. Percentage change is ((New - Old) / Old) × 100, and ratios split totals proportionally by summing ratio parts.'
      }
    ],
    questions: [
      {
        q: 'Find the next number in the sequence: 2, 6, 18, 54, ...',
        options: ['162', '108', '72', '216'],
        answer: 0,
        explanation: 'Each term is multiplied by 3: 54 × 3 = 162.'
      },
      {
        q: 'If all engineers are problem-solvers and some problem-solvers are musicians, which must be true?',
        options: ['Some problem-solvers are engineers', 'All musicians are engineers', 'No engineers are musicians', 'All problem-solvers are musicians'],
        answer: 0,
        explanation: 'Since all engineers belong to the set of problem-solvers, at least some problem-solvers are engineers.'
      },
      {
        q: 'A laptop originally priced at $800 is discounted by 25%. What is the sale price?',
        options: ['$600', '$650', '$775', '$550'],
        answer: 0,
        explanation: '25% of $800 is $200; $800 - $200 = $600.'
      },
      {
        q: 'If 5 machines take 5 minutes to make 5 widgets, how long do 100 machines take to make 100 widgets?',
        options: ['5 minutes', '100 minutes', '1 minute', '20 minutes'],
        answer: 0,
        explanation: 'Each machine makes 1 widget in 5 minutes, so 100 machines working simultaneously make 100 widgets in 5 minutes.'
      },
      {
        q: 'A ratio of boys to girls in a class is 3:5. If there are 40 students total, how many are girls?',
        options: ['25', '15', '24', '30'],
        answer: 0,
        explanation: 'Total parts = 3 + 5 = 8. Each part = 40 / 8 = 5. Girls = 5 × 5 = 25.'
      }
    ]
  }
];

// Safe Math Expression Evaluator for Arithmetic & Exam Calculations
function evaluateMathExpression(raw) {
  const cleaned = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/\^/g, '**')
    .replace(/[^0-9+\-*/().\s**]/g, '')
    .trim();

  if (!cleaned || !/[0-9]/.test(cleaned) || !/[+\-*/**]/.test(cleaned)) {
    return null;
  }

  // Reject consecutive operators or malformed expressions
  if (/[+\-*/]{3,}/.test(cleaned)) return null;

  try {
    const val = Function(`"use strict"; return (${cleaned});`)();
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Number.isInteger(val) ? val : Number(val.toFixed(4));
    }
    return null;
  } catch {
    return null;
  }
}

// Upgraded Accurate Academic Tutor Engine
function generateAcademicResponse(prompt, activeSubject) {
  const trimmed = prompt.trim();
  const q = trimmed.toLowerCase();

  // 1. Simple Interest calculation ("simple interest on 5000 at 8% for 3 years")
  const siMatch = q.match(
    /(?:simple interest|si)\b[^0-9]*([0-9]+(?:\.[0-9]+)?)[^0-9]+([0-9]+(?:\.[0-9]+)?)%?\s*(?:for|over)?\s*([0-9]+(?:\.[0-9]+)?)/i
  );
  if (siMatch) {
    const p = parseFloat(siMatch[1]);
    const r = parseFloat(siMatch[2]);
    const t = parseFloat(siMatch[3]);
    const si = (p * r * t) / 100;
    const total = p + si;
    return (
      `**Simple Interest Calculation:**\n` +
      `• Formula: $SI = \\frac{P \\times R \\times T}{100}$\n` +
      `• Working: $\\frac{${p} \\times ${r} \\times ${t}}{100} = \\mathbf{${si}}$\n` +
      `• Total Amount ($P + SI$): **${total}**`
    );
  }

  // 2. Percentage of a number ("what is 25% of 800" or "15% of 200")
  const pctMatch = q.match(/([0-9]+(?:\.[0-9]+)?)\s*%\s*(?:of)\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (pctMatch) {
    const pct = parseFloat(pctMatch[1]);
    const base = parseFloat(pctMatch[2]);
    const result = (pct / 100) * base;
    return (
      `**Percentage Calculation:**\n` +
      `• ${pct}% of ${base} = $\\frac{${pct}}{100} \\times ${base} = \\mathbf{${Number(result.toFixed(4))}}$`
    );
  }

  // 3. Direct arithmetic / math expression evaluation (e.g., "what is 24 * 15 / 3" or "(12 + 8) * 3")
  const mathCandidate = q.replace(/^(what is|calculate|solve|evaluate|find)\s+/i, '').trim();
  const evaluated = evaluateMathExpression(mathCandidate);
  if (evaluated !== null) {
    return (
      `**Calculation Result:**\n` +
      `• Expression: \`${mathCandidate}\`\n` +
      `• Exact Answer: **${evaluated}**\n\n` +
      `Remember to follow order of operations (Parentheses → Exponents/Powers → Multiplication & Division left to right → Addition & Subtraction left to right).`
    );
  }

  // 4. Direct match against exact exam questions across all 22 subjects
  for (const subj of SUBJECTS_CATALOG) {
    for (const item of subj.questions) {
      const qWords = item.q
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const overlap = qWords.filter((w) => q.includes(w)).length;
      if (overlap >= 3 || (qWords.length > 0 && overlap / qWords.length >= 0.6)) {
        const correctOpt = item.options[item.answer];
        return (
          `**${subj.title} — Exam Answer:**\n` +
          `• **Question:** ${item.q}\n` +
          `• **Correct Answer:** **${correctOpt}**\n` +
          `• **Why:** ${item.explanation}`
        );
      }
    }
  }

  // 5. Specific study & exam guidance topics
  if (q.includes('study plan') || q.includes('prepare') || q.includes('exam tip') || q.includes('how to pass')) {
    return (
      `Here is a high-yield exam preparation plan for **Hamak Global**:\n\n` +
      `1. **Read & Summarize**: Study each lesson module and write down key formulas, definitions, or rules without looking.\n` +
      `2. **Practice Under Time**: Complete the subject exam and review every explanation—even for questions you answered correctly.\n` +
      `3. **Target 70%+**: Scoring at least **70% (4/5)** unlocks your verifiable **Hamak Global Certificate** and saves your progress.`
    );
  }

  if (q.includes('certificate') || q.includes('pass') || q.includes('score')) {
    return (
      `To earn your **Hamak Global Certificate**:\n` +
      `• Select any of the **${SUBJECTS_CATALOG.length} subjects** in the catalog.\n` +
      `• Score **70% or higher** on the subject practice exam.\n` +
      `• Your congratulations screen and printable certificate will appear immediately and stay saved under your account.`
    );
  }

  if (q.includes('quadratic') || q.includes('derivative') || q.includes('calculus') || q.includes('pythagoras') || q.includes('logarithm')) {
    return (
      `**Mathematics Core Formulas & Rules:**\n` +
      `• **Quadratic Formula**: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$; discriminant $\\Delta = b^2 - 4ac$.\n` +
      `• **Power Rule**: $\\frac{d}{dx}(x^n) = nx^{n-1}$ and $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ ($n \\neq -1$).\n` +
      `• **Pythagoras & Trig**: $a^2 + b^2 = c^2$, $\\sin^2(\\theta) + \\cos^2(\\theta) = 1$, and $\\tan(\\theta) = \\frac{\\sin(\\theta)}{\\cos(\\theta)}$.`
    );
  }

  if (q.includes('newton') || q.includes('ohm') || q.includes('kinetic') || q.includes('force') || q.includes('wave')) {
    return (
      `**Physics Key Equations:**\n` +
      `• **Newton’s 2nd Law**: $F = m \\cdot a$ (Newtons = kg × m/s²).\n` +
      `• **Kinetic Energy**: $KE = \\frac{1}{2}mv^2$ (doubling speed quadruples KE).\n` +
      `• **Ohm’s Law & Power**: $V = I \\cdot R$ and $P = VI = I^2R$.\n` +
      `• **Wave Speed**: $v = f\\lambda$.`
    );
  }

  if (q.includes('dna') || q.includes('mitochondria') || q.includes('atp') || q.includes('cell') || q.includes('photosynthesis')) {
    return (
      `**Biology Key Concepts:**\n` +
      `• **ATP & Mitochondria**: Mitochondria generate cellular energy (ATP) via respiration; chloroplasts run photosynthesis.\n` +
      `• **DNA & Protein Synthesis**: A pairs with T, C pairs with G; DNA → *(transcription)* → mRNA → *(translation)* → protein.`
    );
  }

  if (q.includes('gdp') || q.includes('inflation') || q.includes('supply') || q.includes('demand') || q.includes('opportunity cost')) {
    return (
      `**Economics Essentials:**\n` +
      `• **GDP Formula**: $GDP = C + I + G + (X - M)$.\n` +
      `• **Opportunity Cost**: Value of the next best alternative forgone.\n` +
      `• **Inelastic Demand**: Price increases raise total revenue when quantity demanded responds weakly.`
    );
  }

  if (q.includes('big o') || q.includes('binary search') || q.includes('stack') || q.includes('queue') || q.includes('acid')) {
    return (
      `**Computer Science Essentials:**\n` +
      `• **Binary Search**: $O(\\log n)$ on sorted arrays; Merge Sort is $O(n \\log n)$.\n` +
      `• **Stack vs. Queue**: Stack = **LIFO**; Queue = **FIFO**.\n` +
      `• **Databases**: ACID stands for Atomicity, Consistency, Isolation, and Durability.`
    );
  }

  // 6. Match subject name and search its lessons for the most relevant section
  const matchedSubject = SUBJECTS_CATALOG.find(
    (s) => q.includes(s.title.toLowerCase()) || q.includes(s.id.replace('-', ' '))
  );

  if (matchedSubject) {
    const keywords = q.split(/\W+/).filter((w) => w.length > 3);
    const scoredLessons = matchedSubject.lessons
      .map((lesson) => {
        const text = `${lesson.title} ${lesson.content}`.toLowerCase();
        const score = keywords.reduce((acc, kw) => acc + (text.includes(kw) ? 1 : 0), 0);
        return { lesson, score };
      })
      .sort((a, b) => b.score - a.score);

    const topLessons =
      scoredLessons[0].score > 0
        ? scoredLessons.filter((item) => item.score > 0).slice(0, 2).map((item) => item.lesson)
        : matchedSubject.lessons;

    const lessonSummary = topLessons
      .map((l, idx) => `${idx + 1}. **${l.title}**: ${l.content}`)
      .join('\n\n');

    return (
      `**${matchedSubject.title}** (${matchedSubject.category}):\n\n` +
      `${lessonSummary}\n\n` +
      `Open **${matchedSubject.title}** to review all modules and take the practice exam.`
    );
  }

  // 7. Search across all subjects' lessons for matching keywords
  const queryTokens = q.split(/\W+/).filter((w) => w.length > 3);
  if (queryTokens.length > 0) {
    let bestMatch = null;
    let bestScore = 0;

    for (const subj of SUBJECTS_CATALOG) {
      for (const lesson of subj.lessons) {
        const hay = `${subj.title} ${lesson.title} ${lesson.content}`.toLowerCase();
        const score = queryTokens.reduce((sum, tok) => sum + (hay.includes(tok) ? 1 : 0), 0);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { subj, lesson };
        }
      }
    }

    if (bestMatch && bestScore >= 1) {
      return (
        `**${bestMatch.subj.title} — ${bestMatch.lesson.title}:**\n` +
        `${bestMatch.lesson.content}`
      );
    }
  }

  if (activeSubject) {
    return (
      `You're viewing **${activeSubject.title}**. Covered modules:\n` +
      activeSubject.lessons.map((l) => `• **${l.title}**`).join('\n') +
      `\n\nAsk a specific question about ${activeSubject.title}, another subject, or a math/percentage/simple-interest calculation.`
    );
  }

  return (
    `Ask me about any of our **${SUBJECTS_CATALOG.length} subjects** (Mathematics, Physics, Chemistry, Biology, Computer Science, Economics, Law, Accounting, History, Geography, Psychology, Sociology, Philosophy, Environmental Science, Health, Astronomy, French, or Reasoning), or ask me to calculate math expressions, percentages, or simple interest.`
  );
}

export default function App() {
  // User & Silent Cloud Sync State
  const [user, setUser] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('ready');

  // Progress State
  const [progress, setProgress] = useState({});

  // Navigation & View State
  const [activeTab, setActiveTab] = useState('catalog');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubject, setActiveSubject] = useState(null);
  const [studyMode, setStudyMode] = useState('notes');

  // Exam State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(900);

  // AI Tutor State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'ai',
      text: `Welcome to **Hamak Global**! I'm your AI Academic Tutor. Ask me any educational question, request a subject breakdown, solve math/percentage/interest problems, or get exam prep help across all ${SUBJECTS_CATALOG.length} subjects.`
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const chatEndRef = useRef(null);

  // Initialize Session & Load Saved Student Progress Silently
  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        const { data } = await cloudClient.auth.getSession();
        if (mounted && data?.session?.user) {
          const currentUser = data.session.user;
          setUser(currentUser);
          const metaName =
            currentUser.user_metadata?.full_name ||
            currentUser.email?.split('@')[0] ||
            'Scholar';
          setStudentName(metaName);
          await loadStudentProgress(currentUser.id);
        } else {
          const localSaved = localStorage.getItem('hamak_guest_progress');
          if (localSaved) setProgress(JSON.parse(localSaved));
        }
      } catch {
        const localSaved = localStorage.getItem('hamak_guest_progress');
        if (localSaved) setProgress(JSON.parse(localSaved));
      }
    };

    initSession();

    const { data: listener } = cloudClient.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setUser(session.user);
        const metaName =
          session.user.user_metadata?.full_name ||
          session.user.email?.split('@')[0] ||
          'Scholar';
        setStudentName(metaName);
        await loadStudentProgress(session.user.id);
      } else {
        setUser(null);
        setStudentName('');
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const loadStudentProgress = async (userId) => {
    try {
      const { data, error } = await cloudClient
        .from('hamak_progress')
        .select('progress_data, full_name')
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && data) {
        if (data.progress_data) {
          setProgress(data.progress_data);
        }
        if (data.full_name) {
          setStudentName(data.full_name);
        }
      }
    } catch {
      const localUserProgress = localStorage.getItem(`hamak_progress_${userId}`);
      if (localUserProgress) {
        setProgress(JSON.parse(localUserProgress));
      }
    }
  };

  const persistStudentProgress = async (updatedProgress, activeUser = user, activeName = studentName) => {
    setSyncStatus('saving');
    if (activeUser) {
      localStorage.setItem(`hamak_progress_${activeUser.id}`, JSON.stringify(updatedProgress));
      try {
        await cloudClient.from('hamak_progress').upsert(
          {
            user_id: activeUser.id,
            full_name: activeName || activeUser.email?.split('@')[0] || 'Scholar',
            progress_data: updatedProgress,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        );
      } catch {
        // Silently preserved locally
      }
    } else {
      localStorage.setItem('hamak_guest_progress', JSON.stringify(updatedProgress));
    }
    setTimeout(() => setSyncStatus('saved'), 400);
  };

  // Exam Countdown Timer
  useEffect(() => {
    if (activeTab !== 'study' || studyMode !== 'exam') return;
    if (timeLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTab, studyMode, timeLeft]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, aiDrawerOpen]);

  // Auth Handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        if (!authFullName.trim()) {
          setAuthError('Please enter your full name for your certificates.');
          setAuthLoading(false);
          return;
        }
        const { data, error } = await cloudClient.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authFullName.trim() }
          }
        });
        if (error) throw error;

        if (data?.user) {
          setUser(data.user);
          setStudentName(authFullName.trim());
          await persistStudentProgress(progress, data.user, authFullName.trim());
          setAuthModalOpen(false);
          setAuthEmail('');
          setAuthPassword('');
          setAuthFullName('');
        }
      } else {
        const { data, error } = await cloudClient.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword
        });
        if (error) throw error;

        if (data?.user) {
          setUser(data.user);
          const name =
            data.user.user_metadata?.full_name ||
            data.user.email?.split('@')[0] ||
            'Scholar';
          setStudentName(name);
          await loadStudentProgress(data.user.id);
          setAuthModalOpen(false);
          setAuthEmail('');
          setAuthPassword('');
        }
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await cloudClient.auth.signOut();
    setUser(null);
    setStudentName('');
    setProgress({});
  };

  // Categories & Filtering
  const categories = useMemo(() => {
    const unique = Array.from(new Set(SUBJECTS_CATALOG.map((s) => s.category)));
    return ['All', ...unique];
  }, []);

  const filteredSubjects = useMemo(() => {
    return SUBJECTS_CATALOG.filter((subj) => {
      const matchesCat = selectedCategory === 'All' || subj.category === selectedCategory;
      const matchesQuery =
        subj.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        subj.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        subj.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  // Metrics
  const completedCount = Object.values(progress).filter((p) => p.passed).length;
  const certificatesList = useMemo(() => {
    return SUBJECTS_CATALOG.filter((s) => progress[s.id]?.passed).map((s) => ({
      subject: s,
      record: progress[s.id]
    }));
  }, [progress]);

  // Start Subject Study or Exam
  const openSubject = (subject, initialMode = 'notes') => {
    setActiveSubject(subject);
    setStudyMode(initialMode);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setExamResult(null);
    setTimeLeft(900);
    setActiveTab('study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (qIndex, optionIndex) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  };

  const handleSubmitExam = async () => {
    if (!activeSubject) return;
    let correct = 0;
    activeSubject.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) correct += 1;
    });

    const total = activeSubject.questions.length;
    const percentage = Math.round((correct / total) * 100);
    const passed = percentage >= 70;
    const certId =
      progress[activeSubject.id]?.certificateId ||
      `HG-${activeSubject.id.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const resultObj = {
      completed: true,
      score: correct,
      total,
      percentage,
      passed,
      completedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      certificateId: certId
    };

    setExamResult(resultObj);
    setStudyMode('result');

    const prevBest = progress[activeSubject.id]?.percentage || 0;
    if (passed || percentage >= prevBest) {
      const updated = {
        ...progress,
        [activeSubject.id]: passed
          ? resultObj
          : { ...(progress[activeSubject.id] || {}), ...resultObj, passed: Boolean(progress[activeSubject.id]?.passed) }
      };
      setProgress(updated);
      await persistStudentProgress(updated);
    }
  };

  // AI Tutor Messaging
  const handleSendChat = (e, customPrompt) => {
    if (e) e.preventDefault();
    const text = (customPrompt || chatInput).trim();
    if (!text) return;

    const userMsg = { role: 'user', text };
    const replyText = generateAcademicResponse(text, activeSubject);
    const aiMsg = { role: 'ai', text: replyText };

    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!customPrompt) setChatInput('');
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const displayName = studentName || (user?.email ? user.email.split('@')[0] : 'Distinguished Student');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-certificate, #printable-certificate * { visibility: visible; }
          #printable-certificate {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 24px;
            background: white !important;
            box-shadow: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => {
              setActiveTab('catalog');
              setActiveSubject(null);
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-indigo-600/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-800 bg-clip-text text-transparent">
                Hamak Global
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-1">
                Academy & Exam Prep
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'catalog' || activeTab === 'study'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Subjects ({SUBJECTS_CATALOG.length})
            </button>
            <button
              onClick={() => setActiveTab('certificates')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'certificates'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              Certificates
              {completedCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-700 font-bold">
                  {completedCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('tutor')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'tutor'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bot className="w-4 h-4" />
              AI Study Tutor
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-bold text-slate-800 leading-tight">
                    {displayName}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {syncStatus === 'saving' ? 'Saving progress...' : 'Progress synced'}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold flex items-center justify-center text-sm">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthModalOpen(true);
                  }}
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                    setAuthModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all"
                >
                  Register Free
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="md:hidden flex border-t border-slate-100 bg-white px-2 py-1.5 justify-around">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
              activeTab === 'catalog' || activeTab === 'study' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Subjects
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
              activeTab === 'certificates' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Certificates ({completedCount})
          </button>
          <button
            onClick={() => setActiveTab('tutor')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
              activeTab === 'tutor' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> AI Tutor
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TAB 1: SUBJECT CATALOG & HERO */}
        {activeTab === 'catalog' && (
          <div className="space-y-8">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white p-8 sm:p-10 shadow-xl">
              <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
              <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

              <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    {SUBJECTS_CATALOG.length} Accredited Study Disciplines • Instant Verifiable Certificates
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    Master Every Subject. <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-300">
                      Ace Every Examination.
                    </span>
                  </h1>
                  <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                    Study structured revision guides, take timed practice exams across {SUBJECTS_CATALOG.length} subjects, consult the Hamak AI Tutor, and earn official certificates upon completion.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {!user && (
                      <button
                        onClick={() => {
                          setAuthMode('register');
                          setAuthModalOpen(true);
                        }}
                        className="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg shadow-indigo-950/50 transition-all flex items-center gap-2"
                      >
                        Create Student Account <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('tutor')}
                      className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <Bot className="w-4 h-4 text-cyan-300" /> Ask AI Study Tutor
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                      Your Academic Dashboard
                    </span>
                    <Trophy className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/50 rounded-xl p-3.5 border border-white/10">
                      <div className="text-2xl font-extrabold text-white">
                        {completedCount}/{SUBJECTS_CATALOG.length}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">Subjects Passed</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-3.5 border border-white/10">
                      <div className="text-2xl font-extrabold text-amber-300">
                        {certificatesList.length}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">Certificates Earned</div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                      <span>Curriculum Mastery</span>
                      <span className="font-bold text-white">
                        {Math.round((completedCount / SUBJECTS_CATALOG.length) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-900/70 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.round((completedCount / SUBJECTS_CATALOG.length) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                  {!user && (
                    <p className="text-[11px] text-indigo-200/90">
                      Sign in or register to save your progress and name onto official certificates permanently.
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[270px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 22 subjects or topics..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </section>

            <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSubjects.map((subject) => {
                const record = progress[subject.id];
                const isPassed = record?.passed;

                return (
                  <div
                    key={subject.id}
                    className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className={`h-2 w-full bg-gradient-to-r ${subject.color}`} />
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${subject.badgeBg}`}
                          >
                            {subject.category}
                          </span>
                          {isPassed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Certified ({record.percentage}%)
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> {subject.duration}
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {subject.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                          {subject.description}
                        </p>

                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <span>{subject.lessons.length} Revision Modules</span>
                          <span>{subject.questions.length} Exam Questions</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-1 flex items-center gap-2.5">
                      <button
                        onClick={() => openSubject(subject, 'notes')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <BookOpen className="w-4 h-4" /> Study
                      </button>
                      <button
                        onClick={() => openSubject(subject, 'exam')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Target className="w-4 h-4" /> {isPassed ? 'Retake' : 'Take Exam'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* TAB 2: STUDY MODULE, PRACTICE EXAM & CONGRATULATIONS CERTIFICATE */}
        {activeTab === 'study' && activeSubject && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <button
                onClick={() => setActiveTab('catalog')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-700"
              >
                <ArrowLeft className="w-4 h-4" /> All Subjects
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStudyMode('notes')}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    studyMode === 'notes'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  1. Study Guide ({activeSubject.lessons.length})
                </button>
                <button
                  onClick={() => {
                    setStudyMode('exam');
                    setCurrentQuestionIdx(0);
                    setSelectedAnswers({});
                    setTimeLeft(900);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    studyMode === 'exam'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  2. Practice Exam
                </button>
              </div>
            </div>

            {studyMode === 'notes' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className={`bg-gradient-to-r ${activeSubject.color} p-8 text-white`}>
                  <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                    {activeSubject.category} • {activeSubject.level}
                  </span>
                  <h2 className="text-3xl font-extrabold mt-3">{activeSubject.title}</h2>
                  <p className="text-white/90 mt-2 max-w-2xl">{activeSubject.description}</p>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  {activeSubject.lessons.map((lesson, idx) => (
                    <div
                      key={idx}
                      className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900">{lesson.title}</h3>
                      </div>
                      <p className="text-slate-700 leading-relaxed text-sm sm:text-base pl-9">
                        {lesson.content}
                      </p>
                    </div>
                  ))}

                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setAiDrawerOpen(true);
                        handleSendChat(null, `Study guide for ${activeSubject.title}`);
                      }}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Bot className="w-4 h-4" /> Ask AI Tutor About {activeSubject.title}
                    </button>

                    <button
                      onClick={() => {
                        setStudyMode('exam');
                        setCurrentQuestionIdx(0);
                        setSelectedAnswers({});
                        setTimeLeft(900);
                      }}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                    >
                      Start Certification Exam <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {studyMode === 'exam' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {activeSubject.title} Certification Exam
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Question {currentQuestionIdx + 1} of {activeSubject.questions.length}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-mono font-bold text-sm">
                    <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
                  </div>
                </div>

                <div className="flex gap-2">
                  {activeSubject.questions.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentQuestionIdx(i)}
                      className={`h-2.5 flex-1 rounded-full transition-all ${
                        i === currentQuestionIdx
                          ? 'bg-indigo-600'
                          : selectedAnswers[i] !== undefined
                          ? 'bg-emerald-400'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>

                {(() => {
                  const qObj = activeSubject.questions[currentQuestionIdx];
                  return (
                    <div className="space-y-4 py-2">
                      <p className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                        {qObj.q}
                      </p>

                      <div className="space-y-3">
                        {qObj.options.map((opt, optIdx) => {
                          const isSelected = selectedAnswers[currentQuestionIdx] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectOption(currentQuestionIdx, optIdx)}
                              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold'
                                  : 'border-slate-200 hover:border-indigo-300 bg-white text-slate-700'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    disabled={currentQuestionIdx === 0}
                    onClick={() => setCurrentQuestionIdx((p) => p - 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {currentQuestionIdx < activeSubject.questions.length - 1 ? (
                    <button
                      onClick={() => setCurrentQuestionIdx((p) => p + 1)}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center gap-2"
                    >
                      Next Question <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitExam}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center gap-2"
                    >
                      Submit & Grade Exam <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {studyMode === 'result' && examResult && (
              <div className="space-y-8">
                <div
                  className={`rounded-3xl p-8 text-center border shadow-sm ${
                    examResult.passed
                      ? 'bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 border-emerald-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 ${
                      examResult.passed
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {examResult.passed ? (
                      <Trophy className="w-8 h-8" />
                    ) : (
                      <RefreshCw className="w-8 h-8" />
                    )}
                  </div>

                  {examResult.passed ? (
                    <>
                      <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase tracking-wider mb-2">
                        Examination Passed • Distinction Achieved
                      </span>
                      <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                        Congratulations, {displayName}!
                      </h2>
                      <p className="text-slate-700 max-w-xl mx-auto mt-2 text-base">
                        You scored <strong>{examResult.score}/{examResult.total} ({examResult.percentage}%)</strong> in{' '}
                        <strong>{activeSubject.title}</strong>. Your official Hamak Global Certificate of Completion has been issued below.
                      </p>
                      {!user && (
                        <div className="mt-4">
                          <button
                            onClick={() => {
                              setAuthMode('register');
                              setAuthModalOpen(true);
                            }}
                            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                          >
                            Register an Account to Save This Certificate Permanently
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Keep Going, {displayName}!
                      </h2>
                      <p className="text-slate-700 max-w-xl mx-auto mt-2">
                        You scored <strong>{examResult.score}/{examResult.total} ({examResult.percentage}%)</strong>. A score of <strong>70% or higher</strong> is required to unlock your certificate. Review the explanations below and try again!
                      </p>
                      <button
                        onClick={() => {
                          setStudyMode('exam');
                          setCurrentQuestionIdx(0);
                          setSelectedAnswers({});
                          setTimeLeft(900);
                        }}
                        className="mt-5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
                      >
                        Retake {activeSubject.title} Exam
                      </button>
                    </>
                  )}
                </div>

                {examResult.passed && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between no-print">
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Award className="w-5 h-5 text-indigo-600" /> Official Credential Preview
                      </h3>
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
                      >
                        <Printer className="w-4 h-4" /> Print / Save as PDF
                      </button>
                    </div>

                    <div
                      id="printable-certificate"
                      className="bg-white border-[10px] border-double border-indigo-900/90 rounded-2xl p-8 sm:p-12 shadow-xl relative overflow-hidden text-center"
                    >
                      <div className="absolute inset-3 border border-amber-500/40 rounded-xl pointer-events-none" />

                      <div className="relative z-10 space-y-5">
                        <div className="flex items-center justify-center gap-2 text-indigo-900">
                          <GraduationCap className="w-9 h-9" />
                          <span className="text-2xl font-black tracking-widest uppercase">
                            Hamak Global Academy
                          </span>
                        </div>

                        <div className="text-xs font-bold uppercase tracking-[0.25em] text-amber-700">
                          Certificate of Academic Mastery
                        </div>

                        <p className="text-slate-600 text-sm">This is to proudly certify that</p>

                        <div className="text-3xl sm:text-5xl font-serif font-bold text-slate-900 border-b-2 border-slate-200 pb-3 max-w-xl mx-auto">
                          {displayName}
                        </div>

                        <p className="text-slate-600 text-sm max-w-lg mx-auto leading-relaxed">
                          has successfully completed the prescribed curriculum and passed the comprehensive examination in
                        </p>

                        <div className="text-2xl sm:text-3xl font-extrabold text-indigo-800">
                          {activeSubject.title}
                        </div>

                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                          <ShieldCheck className="w-4 h-4" /> Examination Score: {examResult.percentage}% • Verified Distinction
                        </div>

                        <div className="pt-8 grid grid-cols-3 gap-4 items-end text-xs text-slate-500 max-w-2xl mx-auto">
                          <div className="text-left">
                            <div className="font-bold text-slate-800">{examResult.completedAt}</div>
                            <div className="border-t border-slate-300 mt-1 pt-1">Date Issued</div>
                          </div>

                          <div className="flex flex-col items-center">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center shadow-md">
                              <Award className="w-8 h-8" />
                            </div>
                            <span className="mt-1 font-mono text-[10px] text-slate-500">
                              ID: {examResult.certificateId}
                            </span>
                          </div>

                          <div className="text-right">
                            <div className="font-serif italic text-base font-bold text-indigo-950">
                              Academic Senate
                            </div>
                            <div className="border-t border-slate-300 mt-1 pt-1">Hamak Global Board</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 no-print">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Detailed Question Review
                  </h3>
                  {activeSubject.questions.map((q, idx) => {
                    const userChoice = selectedAnswers[idx];
                    const isCorrect = userChoice === q.answer;
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border ${
                          isCorrect
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-rose-50/50 border-rose-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1 text-sm">
                            <p className="font-bold text-slate-900">
                              {idx + 1}. {q.q}
                            </p>
                            <p className="text-slate-700">
                              Your answer:{' '}
                              <span className="font-semibold">
                                {userChoice !== undefined ? q.options[userChoice] : 'Unanswered'}
                              </span>
                              {!isCorrect && (
                                <>
                                  {' '}
                                  • Correct answer:{' '}
                                  <span className="font-bold text-emerald-700">
                                    {q.options[q.answer]}
                                  </span>
                                </>
                              )}
                            </p>
                            <p className="text-xs text-slate-600 bg-white/80 p-2.5 rounded-xl border border-slate-200/60 mt-1">
                              <strong>Explanation:</strong> {q.explanation}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CERTIFICATES PORTFOLIO */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Your Earned Certificates
                </h2>
                <p className="text-sm text-slate-600">
                  Pass any subject examination with 70% or higher to earn an official Hamak Global credential.
                </p>
              </div>
            </div>

            {certificatesList.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No Certificates Earned Yet</h3>
                <p className="text-slate-600 max-w-md mx-auto text-sm">
                  Choose any of the {SUBJECTS_CATALOG.length} subjects, review the study modules, and complete the practice exam to unlock your first certificate.
                </p>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
                >
                  Browse All {SUBJECTS_CATALOG.length} Subjects
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {certificatesList.map(({ subject, record }) => (
                  <div
                    key={subject.id}
                    className="bg-white rounded-2xl border-2 border-indigo-100 p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          Verified • {record.percentage}% Score
                        </span>
                        <h3 className="text-xl font-extrabold text-slate-900 mt-2">
                          {subject.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Issued to <strong>{displayName}</strong> on {record.completedAt}
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 mt-1">
                          Credential ID: {record.certificateId}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                        <Award className="w-6 h-6" />
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveSubject(subject);
                        setExamResult(record);
                        setStudyMode('result');
                        setActiveTab('study');
                      }}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4" /> View & Print Certificate
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DEDICATED AI STUDY TUTOR */}
        {activeTab === 'tutor' && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[72vh]">
            <div className="bg-gradient-to-r from-indigo-700 to-blue-700 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-cyan-200" />
                </div>
                <div>
                  <h2 className="font-bold text-lg leading-tight">Hamak AI Study Tutor</h2>
                  <p className="text-xs text-indigo-100">
                    24/7 Academic Assistant for All {SUBJECTS_CATALOG.length} Subjects
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
              {[
                'What is 25% of 800?',
                'Simple interest on 5000 at 8% for 3 years',
                'Study guide for Chemistry',
                'What is the time complexity of Binary Search?'
              ].map((sample, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChat(null, sample)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-700 whitespace-nowrap"
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200/70'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a study question, exam question, percentage, or formula..."
                className="flex-1 px-4 py-3 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-indigo-500 focus:outline-none text-sm"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center gap-2"
              >
                Send <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Floating Quick AI Tutor Button */}
      {activeTab !== 'tutor' && (
        <div className="fixed bottom-5 right-5 z-40 no-print">
          {aiDrawerOpen ? (
            <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[440px]">
              <div className="bg-indigo-700 text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Bot className="w-4 h-4 text-cyan-300" /> Hamak AI Study Assistant
                </div>
                <button
                  onClick={() => setAiDrawerOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={handleSendChat} className="p-2.5 border-t border-slate-200 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a study question..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          ) : (
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="px-4 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition-transform hover:scale-105"
            >
              <Bot className="w-5 h-5 text-cyan-200" />
              <span>Ask AI Tutor</span>
            </button>
          )}
        </div>
      )}

      {/* Student Registration / Sign-In Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {authMode === 'register' ? 'Create Student Account' : 'Welcome Back'}
                </h3>
                <p className="text-xs text-slate-500">
                  Save exam progress & personalize your certificates
                </p>
              </div>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name (Appears on Certificates)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder="e.g. Amina Okafor"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'register'
                  ? 'Register & Save Progress'
                  : 'Sign In to Account'}
              </button>
            </form>

            <div className="mt-5 text-center text-xs text-slate-600">
              {authMode === 'register' ? (
                <>
                  Already have a student account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                    }}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  New to Hamak Global?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                    }}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Register Free
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
