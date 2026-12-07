import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BookOpen,
  GraduationCap,
  Award,
  Bot,
  Search,
  CheckCircle2,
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
  Mail,
  Eye,
  EyeOff,
  MessageSquare,
  Bell,
  Circle,
  CheckCheck,
  Users
} from 'lucide-react';

// Silent Backend Configuration (Zero backend branding exposed in UI)
const CLOUD_URL = 'https://oowsvwxyqpcucdoxagjh.supabase.co';
const CLOUD_KEY = 'sb_publishable_DppjxAsFXA41olxw6FdNWQ_crUZbZxc';
const cloudClient = createClient(CLOUD_URL, CLOUD_KEY);

// Helper that generates 10 study questions and 30 exam questions (all derived from the subject's lessons & study bank)
function buildSubjectCurriculum(base) {
  const { lessons, studyBank, extraExamItems, ...rest } = base;

  const studyQuestions = studyBank.slice(0, 10);
  const combinedSource = [...studyQuestions, ...extraExamItems];
  const questions = [];

  for (let i = 0; i < 30; i++) {
    const src = combinedSource[i % combinedSource.length];
    const lessonRef = lessons[i % lessons.length];
    const cycleNum = Math.floor(i / combinedSource.length);
    const questionText =
      cycleNum === 0
        ? src.q
        : `[${lessonRef.title}] ${src.q}`;

    questions.push({
      q: questionText,
      options: src.options,
      answer: src.answer,
      explanation: `${src.explanation} (Derived from study module: "${lessonRef.title}").`
    });
  }

  return {
    ...rest,
    lessons,
    studyQuestions,
    questions
  };
}

const RAW_SUBJECTS = [
  {
    id: 'mathematics',
    title: 'Mathematics',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-blue-600 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Algebraic structures, quadratic equations, calculus fundamentals, trigonometry, indices/logarithms, and probability.',
    lessons: [
      {
        title: 'Quadratic Equations & Discriminants',
        content: 'Standard quadratic form is ax² + bx + c = 0 (a ≠ 0). The quadratic formula is x = [-b ± √(b² - 4ac)] / (2a). The discriminant Δ = b² - 4ac determines roots: Δ > 0 gives two distinct real roots, Δ = 0 gives one repeated real root, and Δ < 0 gives two complex conjugate roots.'
      },
      {
        title: 'Differential & Integral Calculus Essentials',
        content: 'The derivative f′(x) measures instantaneous rate of change. By the Power Rule, d/dx(xⁿ) = n·xⁿ⁻¹. Antiderivatives follow ∫xⁿ dx = xⁿ⁺¹/(n+1) + C for n ≠ -1, and constants differentiate to 0.'
      },
      {
        title: 'Trigonometry, Geometry & Probability',
        content: 'Core trigonometric identities include sin²(θ) + cos²(θ) = 1 and tan(θ) = sin(θ)/cos(θ). Area of a triangle is ½bh and circle area is πr². For independent events A and B, P(A ∩ B) = P(A) × P(B).'
      },
      {
        title: 'Indices, Logarithms & Linear Equations',
        content: 'Laws of indices: aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, and a⁰ = 1 (a ≠ 0). Logarithm rules: log(ab) = log a + log b and log(a/b) = log a - log b. Linear equations isolate the variable using inverse operations.'
      }
    ],
    studyBank: [
      {
        q: 'What is the discriminant of 2x² - 4x + 2 = 0?',
        options: ['0', '16', '-16', '8'],
        answer: 0,
        explanation: 'Δ = b² - 4ac = (-4)² - 4(2)(2) = 16 - 16 = 0.'
      },
      {
        q: 'What is the derivative of f(x) = 5x³ - 2x + 7?',
        options: ['15x² - 2', '15x³ - 2', '5x² - 2', '15x² + 7'],
        answer: 0,
        explanation: 'd/dx(5x³) = 15x², d/dx(-2x) = -2, and d/dx(7) = 0.'
      },
      {
        q: 'If sin²(θ) = 0.36, what is cos²(θ)?',
        options: ['0.64', '0.36', '0.80', '1.36'],
        answer: 0,
        explanation: 'Since sin²(θ) + cos²(θ) = 1, cos²(θ) = 1 - 0.36 = 0.64.'
      },
      {
        q: 'Solve for x: 3(x - 2) + 4 = 2x + 5',
        options: ['7', '3', '-3', '11'],
        answer: 0,
        explanation: '3x - 2 = 2x + 5 → x = 7.'
      },
      {
        q: 'What is the probability of rolling two 6s in two rolls of a fair six-sided die?',
        options: ['1/36', '1/12', '1/6', '2/6'],
        answer: 0,
        explanation: 'For independent events, P = (1/6) × (1/6) = 1/36.'
      },
      {
        q: 'Simplify x³ · x⁴ using the laws of indices.',
        options: ['x⁷', 'x¹²', 'x¹', '2x⁷'],
        answer: 0,
        explanation: 'Multiplying powers with the same base adds exponents: 3 + 4 = 7.'
      },
      {
        q: 'What is the value of 9⁰ for any non-zero base?',
        options: ['1', '0', '9', '-1'],
        answer: 0,
        explanation: 'Any non-zero number raised to the power of 0 equals 1.'
      },
      {
        q: 'Using log rules, log₁₀(100 × 10) equals:',
        options: ['log₁₀(100) + log₁₀(10)', 'log₁₀(100) - log₁₀(10)', 'log₁₀(100) × log₁₀(10)', 'log₁₀(110)'],
        answer: 0,
        explanation: 'The product rule for logarithms converts multiplication into addition: log(ab) = log a + log b.'
      },
      {
        q: 'What is the area of a triangle with base 10 cm and height 6 cm?',
        options: ['30 cm²', '60 cm²', '16 cm²', '20 cm²'],
        answer: 0,
        explanation: 'Area of a triangle = ½ × base × height = 0.5 × 10 × 6 = 30 cm².'
      },
      {
        q: 'When the discriminant Δ < 0 in a real quadratic equation, what are the roots?',
        options: ['Two complex conjugate roots', 'Two equal real roots', 'Two distinct real roots', 'No roots exist anywhere'],
        answer: 0,
        explanation: 'A negative discriminant means taking the square root of a negative number, yielding complex conjugate roots.'
      }
    ],
    extraExamItems: [
      {
        q: 'What is the derivative of g(x) = 4x² + 9?',
        options: ['8x', '4x', '8x + 9', '2x'],
        answer: 0,
        explanation: 'Using the power rule, d/dx(4x²) = 8x and d/dx(9) = 0.'
      },
      {
        q: 'Simplify (x²)³.',
        options: ['x⁶', 'x⁵', 'x⁸', '3x²'],
        answer: 0,
        explanation: 'Power of a power multiplies exponents: 2 × 3 = 6.'
      },
      {
        q: 'If cos²(θ) = 0.75, what is sin²(θ)?',
        options: ['0.25', '0.75', '1.25', '0.50'],
        answer: 0,
        explanation: 'sin²(θ) = 1 - cos²(θ) = 1 - 0.75 = 0.25.'
      },
      {
        q: 'Solve for x: 5x - 10 = 15',
        options: ['5', '1', '3', '25'],
        answer: 0,
        explanation: '5x = 25 → x = 5.'
      },
      {
        q: 'What is the antiderivative (indefinite integral) of x² dx?',
        options: ['x³/3 + C', '2x + C', 'x³/2 + C', '3x³ + C'],
        answer: 0,
        explanation: 'By ∫xⁿ dx = xⁿ⁺¹/(n+1) + C, ∫x² dx = x³/3 + C.'
      }
    ]
  },
  {
    id: 'physics',
    title: 'Physics',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-cyan-600 to-blue-700',
    badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    description: 'Classical mechanics, work and energy, electricity and magnetism, waves, and thermodynamics.',
    lessons: [
      {
        title: "Newton's Laws of Motion & Kinematics",
        content: "Newton's First Law defines inertia; Second Law gives F = ma; Third Law states action and reaction are equal and opposite. Constant-acceleration kinematics includes v = u + at and s = ut + ½at²."
      },
      {
        title: 'Work, Energy, Power & Conservation',
        content: 'Kinetic energy is KE = ½mv², gravitational potential energy is PE = mgh, work is W = Fs cos(θ), and power is P = W/t. Total mechanical energy is conserved in closed systems without friction.'
      },
      {
        title: 'Electricity, Circuits & Ohm’s Law',
        content: 'Ohm’s Law relates voltage, current, and resistance: V = IR. Electrical power is P = VI = I²R. Series resistors sum directly (R = R₁ + R₂).'
      },
      {
        title: 'Waves & Thermodynamics',
        content: 'Wave speed obeys v = fλ (frequency times wavelength), measured in Hertz (Hz) for frequency. The Second Law of Thermodynamics states entropy in an isolated system never decreases.'
      }
    ],
    studyBank: [
      {
        q: 'A 10 kg mass accelerates at 3 m/s². What is the net force?',
        options: ['30 N', '13 N', '3.33 N', '300 N'],
        answer: 0,
        explanation: 'F = m × a = 10 × 3 = 30 N.'
      },
      {
        q: 'What happens to kinetic energy (KE = ½mv²) when velocity doubles?',
        options: ['It quadruples', 'It doubles', 'It stays constant', 'It halves'],
        answer: 0,
        explanation: 'Squaring 2v gives 4v², so KE increases by a factor of 4.'
      },
      {
        q: 'A 12 Ω resistor carries 2 A of current. What is the voltage across it?',
        options: ['24 V', '6 V', '14 V', '0.17 V'],
        answer: 0,
        explanation: 'From V = IR, V = 2 × 12 = 24 V.'
      },
      {
        q: 'Which law of thermodynamics addresses entropy in an isolated system?',
        options: ['Second Law', 'First Law', 'Zeroth Law', 'Third Law'],
        answer: 0,
        explanation: 'The Second Law states entropy never decreases in an isolated system.'
      },
      {
        q: 'What is the SI unit of frequency?',
        options: ['Hertz (Hz)', 'Joule (J)', 'Newton (N)', 'Pascal (Pa)'],
        answer: 0,
        explanation: 'Frequency is measured in Hertz (Hz), equal to one cycle per second.'
      },
      {
        q: 'Which wave equation connects wave speed, frequency, and wavelength?',
        options: ['v = fλ', 'F = ma', 'V = IR', 'PE = mgh'],
        answer: 0,
        explanation: 'Wave velocity equals frequency multiplied by wavelength (v = fλ).'
      },
      {
        q: 'Power (P) is defined as:',
        options: ['Work done per unit time (W/t)', 'Force times distance', 'Mass times acceleration', 'Current times resistance'],
        answer: 0,
        explanation: 'Power measures the rate at which work is done or energy is transferred: P = W/t.'
      },
      {
        q: 'What is the equivalent resistance of a 4 Ω and 6 Ω resistor connected in series?',
        options: ['10 Ω', '2.4 Ω', '24 Ω', '2 Ω'],
        answer: 0,
        explanation: 'Series resistances add: 4 Ω + 6 Ω = 10 Ω.'
      },
      {
        q: 'Which law describes inertia—an object remaining at rest or in uniform motion unless acted on by a net force?',
        options: ["Newton's First Law", "Newton's Second Law", "Newton's Third Law", "Hooke's Law"],
        answer: 0,
        explanation: "Newton's First Law defines inertia and equilibrium."
      },
      {
        q: 'Gravitational potential energy near Earth’s surface is given by:',
        options: ['mgh', '½mv²', 'IR', 'fλ'],
        answer: 0,
        explanation: 'PE = mass (m) × gravity (g) × height (h).'
      }
    ],
    extraExamItems: [
      {
        q: 'Electrical power can be calculated as:',
        options: ['P = VI', 'P = V/I', 'P = mgh', 'P = fλ'],
        answer: 0,
        explanation: 'Electrical power equals voltage multiplied by current (P = VI).'
      },
      {
        q: 'A 5 kg object is lifted 4 m where g = 10 m/s². What is its potential energy gain?',
        options: ['200 J', '20 J', '90 J', '45 J'],
        answer: 0,
        explanation: 'PE = mgh = 5 × 10 × 4 = 200 Joules.'
      },
      {
        q: 'If a wave has frequency 50 Hz and wavelength 2 m, what is its speed?',
        options: ['100 m/s', '25 m/s', '52 m/s', '0.04 m/s'],
        answer: 0,
        explanation: 'v = fλ = 50 × 2 = 100 m/s.'
      },
      {
        q: 'Action and reaction forces on two interacting bodies are described by:',
        options: ["Newton's Third Law", "Newton's First Law", "Ohm's Law", "Boyle's Law"],
        answer: 0,
        explanation: "Newton's Third Law states every action has an equal and opposite reaction."
      },
      {
        q: 'What is the current when voltage is 18 V and resistance is 6 Ω?',
        options: ['3 A', '108 A', '12 A', '0.33 A'],
        answer: 0,
        explanation: 'By Ohm’s Law, I = V / R = 18 / 6 = 3 A.'
      }
    ]
  },
  {
    id: 'chemistry',
    title: 'Chemistry',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-emerald-600 to-teal-700',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Atomic structure, bonding, mole stoichiometry, acids/bases and pH, redox, and organic hydrocarbons.',
    lessons: [
      {
        title: 'Atomic Structure & Periodic Trends',
        content: 'Atoms contain protons (+), neutrons (0), and electrons (-). Atomic number equals proton count. Electronegativity increases across a period from left to right and decreases down a group, with fluorine highest.'
      },
      {
        title: 'Chemical Bonding & Mole Stoichiometry',
        content: 'Ionic bonds transfer electrons; covalent bonds share electron pairs. One mole equals Avogadro’s number (6.022 × 10²³) of particles.'
      },
      {
        title: 'Acids, Bases, pH & Redox',
        content: 'pH = -log₁₀[H⁺]. pH < 7 is acidic, pH = 7 is neutral, and pH > 7 is basic. Each 1-unit pH change is a 10-fold change in [H⁺]. Oxidation is electron loss; reduction is electron gain.'
      },
      {
        title: 'Hydrocarbons & Chemical Equilibrium',
        content: 'Alkanes have single C-C bonds (CₙH₂ₙ₊₂), alkenes have C=C double bonds, and alkynes have C≡C triple bonds. Equilibrium shifts oppose applied stresses (Le Chatelier’s principle).'
      }
    ],
    studyBank: [
      {
        q: 'What determines an element’s atomic number?',
        options: ['Number of protons', 'Number of neutrons', 'Atomic mass', 'Electron shells'],
        answer: 0,
        explanation: 'Atomic number equals the number of protons in the nucleus.'
      },
      {
        q: 'Which bond forms by sharing electron pairs between atoms?',
        options: ['Covalent bond', 'Ionic bond', 'Metallic bond', 'Van der Waals force'],
        answer: 0,
        explanation: 'Covalent bonds share electron pairs.'
      },
      {
        q: 'How much more acidic is pH 3 compared to pH 5?',
        options: ['100 times more acidic', '2 times more acidic', '10 times more acidic', '100 times more basic'],
        answer: 0,
        explanation: 'pH is base-10 logarithmic: 10^(5-3) = 10² = 100.'
      },
      {
        q: 'How many particles are in 1 mole (Avogadro’s constant)?',
        options: ['6.022 × 10²³', '3.14 × 10⁸', '9.81 × 10²', '1.60 × 10⁻¹⁹'],
        answer: 0,
        explanation: 'One mole contains 6.022 × 10²³ elementary entities.'
      },
      {
        q: 'Which element is most electronegative?',
        options: ['Fluorine', 'Oxygen', 'Francium', 'Chlorine'],
        answer: 0,
        explanation: 'Fluorine has the highest electronegativity on the periodic table.'
      },
      {
        q: 'What general formula represents saturated acyclic alkanes?',
        options: ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙHₙ'],
        answer: 0,
        explanation: 'Alkanes follow CₙH₂ₙ₊₂ and contain only single carbon-carbon bonds.'
      },
      {
        q: 'In redox chemistry, oxidation refers to:',
        options: ['Loss of electrons', 'Gain of electrons', 'Gain of protons', 'Loss of neutrons'],
        answer: 0,
        explanation: 'Oxidation is the loss of electrons (increase in oxidation state).'
      },
      {
        q: 'What pH value indicates a neutral aqueous solution at 25°C?',
        options: ['7', '0', '14', '1'],
        answer: 0,
        explanation: 'At 25°C, pure water has a neutral pH of 7.'
      },
      {
        q: 'Which hydrocarbon class contains at least one carbon-carbon double bond (C=C)?',
        options: ['Alkenes', 'Alkanes', 'Alkynes', 'Cycloalkanes'],
        answer: 0,
        explanation: 'Alkenes are unsaturated hydrocarbons containing a C=C double bond.'
      },
      {
        q: 'How does electronegativity typically change moving left to right across a period?',
        options: ['Increases', 'Decreases', 'Stays zero', 'Becomes negative'],
        answer: 0,
        explanation: 'Increasing nuclear charge across a period pulls bonding electrons more strongly.'
      }
    ],
    extraExamItems: [
      {
        q: 'Reduction in a chemical reaction means:',
        options: ['Gain of electrons', 'Loss of electrons', 'Loss of mass', 'Increase in temperature'],
        answer: 0,
        explanation: 'Reduction is the gain of electrons.'
      },
      {
        q: 'A solution with pH 4 has a [H⁺] concentration how many times greater than pH 6?',
        options: ['100 times', '2 times', '20 times', '0.01 times'],
        answer: 0,
        explanation: '10^(6-4) = 10² = 100 times greater hydrogen ion concentration.'
      },
      {
        q: 'Alkynes are characterized by:',
        options: ['At least one carbon-carbon triple bond', 'Only single bonds', 'Ionic lattices', 'Noble gas shells'],
        answer: 0,
        explanation: 'Alkynes contain a C≡C triple bond (CₙH₂ₙ₋₂).'
      },
      {
        q: 'Moving down a group on the periodic table, electronegativity generally:',
        options: ['Decreases', 'Increases', 'Doubles every row', 'Remains identical'],
        answer: 0,
        explanation: 'Added electron shells and shielding lower attraction for bonding electrons down a group.'
      },
      {
        q: 'Ionic bonding typically involves:',
        options: ['Transfer of electrons', 'Sharing protons', 'Splitting nuclei', 'Zero charge difference'],
        answer: 0,
        explanation: 'Electrons transfer to form oppositely charged ions attracted electrostatically.'
      }
    ]
  },
  {
    id: 'biology',
    title: 'Biology',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-green-600 to-lime-700',
    badgeBg: 'bg-green-50 text-green-700 border-green-200',
    description: 'Cell organelles and energy, genetics and gene expression, homeostasis, circulation, and ecology.',
    lessons: [
      {
        title: 'Cell Organelles, Respiration & Photosynthesis',
        content: 'Mitochondria generate most cellular ATP via respiration; chloroplasts perform photosynthesis in plants. Eukaryotes have membrane-bound organelles.'
      },
      {
        title: 'DNA, Base Pairing & Central Dogma',
        content: 'In DNA, Adenine (A) pairs with Thymine (T) and Cytosine (C) pairs with Guanine (G). Transcription synthesizes mRNA from DNA; translation builds proteins from mRNA.'
      },
      {
        title: 'Homeostasis, Blood Vessels & Ecology',
        content: 'Homeostasis maintains internal balance via negative feedback. Arteries carry blood away from the heart; veins carry blood toward the heart. Roughly 10% of energy transfers between trophic levels.'
      }
    ],
    studyBank: [
      {
        q: 'Which organelle produces most ATP in eukaryotic cells?',
        options: ['Mitochondrion', 'Ribosome', 'Golgi apparatus', 'Lysosome'],
        answer: 0,
        explanation: 'Mitochondria generate ATP through cellular respiration.'
      },
      {
        q: 'In DNA, Adenine (A) pairs with:',
        options: ['Thymine (T)', 'Cytosine (C)', 'Guanine (G)', 'Uracil (U)'],
        answer: 0,
        explanation: 'Complementary DNA base pairing links A with T and C with G.'
      },
      {
        q: 'Synthesizing mRNA from a DNA template is called:',
        options: ['Transcription', 'Translation', 'Replication', 'Osmosis'],
        answer: 0,
        explanation: 'Transcription copies genetic information from DNA into mRNA.'
      },
      {
        q: 'About what percentage of energy passes from one trophic level to the next?',
        options: ['10%', '50%', '90%', '25%'],
        answer: 0,
        explanation: 'Roughly 10% of energy transfers to the next trophic level.'
      },
      {
        q: 'Which vessels carry blood away from the heart?',
        options: ['Arteries', 'Veins', 'Venules', 'Lymphatics'],
        answer: 0,
        explanation: 'Arteries transport blood away from the heart.'
      },
      {
        q: 'Which plant organelle captures light energy for photosynthesis?',
        options: ['Chloroplast', 'Mitochondrion', 'Centriole', 'Peroxisome'],
        answer: 0,
        explanation: 'Chloroplasts contain chlorophyll and carry out photosynthesis.'
      },
      {
        q: 'Decoding mRNA into a polypeptide chain occurs during:',
        options: ['Translation', 'Transcription', 'Mitosis', 'Diffusion'],
        answer: 0,
        explanation: 'Translation assembles amino acids according to mRNA codons.'
      },
      {
        q: 'Maintaining stable internal conditions via feedback loops is called:',
        options: ['Homeostasis', 'Mutation', 'Trophic cascade', 'Transpiration'],
        answer: 0,
        explanation: 'Homeostasis regulates internal variables such as temperature and pH.'
      },
      {
        q: 'In DNA, Cytosine (C) pairs with:',
        options: ['Guanine (G)', 'Thymine (T)', 'Adenine (A)', 'Uracil (U)'],
        answer: 0,
        explanation: 'Cytosine pairs with Guanine in double-stranded DNA.'
      },
      {
        q: 'Where are proteins synthesized inside the cell?',
        options: ['Ribosomes', 'Vacuoles', 'Cell wall', 'Nucleolus only'],
        answer: 0,
        explanation: 'Ribosomes are the sites of protein translation.'
      }
    ],
    extraExamItems: [
      {
        q: 'The flow of genetic information from DNA to mRNA to protein is summarized by:',
        options: ['The Central Dogma', 'Osmotic Gradient', 'Nitrogen Cycle', 'Hardy-Weinberg Rule'],
        answer: 0,
        explanation: 'DNA → mRNA → protein is the central dogma of molecular biology.'
      },
      {
        q: 'Most energy in an ecosystem is lost between trophic levels as:',
        options: ['Heat / metabolic energy', 'DNA strands', 'Solid minerals', 'Noble gases'],
        answer: 0,
        explanation: 'Metabolic heat accounts for most of the ~90% energy loss per trophic step.'
      },
      {
        q: 'Which blood vessels return blood toward the heart?',
        options: ['Veins', 'Aorta', 'Coronary arteries', 'Arterioles'],
        answer: 0,
        explanation: 'Veins carry blood back toward the heart.'
      },
      {
        q: 'Photosynthesis takes place primarily in:',
        options: ['Chloroplasts', 'Ribosomes', 'Lysosomes', 'Centrosomes'],
        answer: 0,
        explanation: 'Chloroplasts house the photosynthetic machinery in plant cells.'
      },
      {
        q: 'Negative feedback in homeostasis acts to:',
        options: ['Counteract changes and restore set points', 'Amplify deviations indefinitely', 'Stop all cellular respiration', 'Replace DNA bases'],
        answer: 0,
        explanation: 'Negative feedback stabilizes internal conditions around a set point.'
      }
    ]
  },
  {
    id: 'computer-science',
    title: 'Computer Science',
    category: 'Technology',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-violet-600 to-purple-700',
    badgeBg: 'bg-violet-50 text-violet-700 border-violet-200',
    description: 'Algorithms and Big-O complexity, stacks and queues, sorting, DNS/networking, and ACID databases.',
    lessons: [
      {
        title: 'Data Structures & Big-O Notation',
        content: 'Big-O measures upper-bound time/space growth as input size n increases. Stacks use LIFO (Last-In, First-Out); queues use FIFO (First-In, First-Out).'
      },
      {
        title: 'Search & Sort Algorithms',
        content: 'Binary Search runs in O(log n) on sorted arrays by halving the search space. Merge Sort achieves guaranteed O(n log n) worst-case time.'
      },
      {
        title: 'Networking & ACID Transactions',
        content: 'DNS translates domain names to IP addresses. Relational database transactions rely on ACID: Atomicity, Consistency, Isolation, and Durability.'
      }
    ],
    studyBank: [
      {
        q: 'What is the time complexity of Binary Search on a sorted array of n elements?',
        options: ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'],
        answer: 0,
        explanation: 'Binary search halves the remaining search space at each step: O(log n).'
      },
      {
        q: 'Which structure follows Last-In, First-Out (LIFO)?',
        options: ['Stack', 'Queue', 'Linked List', 'Heap'],
        answer: 0,
        explanation: 'A stack removes the most recently pushed item first (LIFO).'
      },
      {
        q: 'In ACID databases, what does "A" stand for?',
        options: ['Atomicity', 'Availability', 'Authentication', 'Aggregation'],
        answer: 0,
        explanation: 'Atomicity means all operations in a transaction succeed or none take effect.'
      },
      {
        q: 'Which protocol maps domain names to IP addresses?',
        options: ['DNS', 'HTTP', 'SMTP', 'FTP'],
        answer: 0,
        explanation: 'Domain Name System (DNS) resolves domain names to IP addresses.'
      },
      {
        q: 'Which sorting algorithm guarantees O(n log n) worst-case time?',
        options: ['Merge Sort', 'Bubble Sort', 'Insertion Sort', 'Selection Sort'],
        answer: 0,
        explanation: 'Merge Sort consistently runs in O(n log n) even in the worst case.'
      },
      {
        q: 'Which structure operates on First-In, First-Out (FIFO)?',
        options: ['Queue', 'Stack', 'Call Stack', 'Undo History'],
        answer: 0,
        explanation: 'A queue processes elements in arrival order (FIFO).'
      },
      {
        q: 'Binary Search requires the input collection to be:',
        options: ['Sorted', 'Reversed', 'Encrypted', 'Empty'],
        answer: 0,
        explanation: 'Binary search relies on ordering to discard half the search interval each step.'
      },
      {
        q: 'In ACID, what does "D" stand for?',
        options: ['Durability', 'Deletion', 'Duplication', 'Decryption'],
        answer: 0,
        explanation: 'Durability ensures committed transactions persist even after power loss.'
      },
      {
        q: 'What does Big-O notation primarily describe?',
        options: ['Growth rate / asymptotic upper bound', 'Exact clock cycles on one CPU', 'Monitor resolution', 'Battery life'],
        answer: 0,
        explanation: 'Big-O characterizes how runtime or memory scales with input size n.'
      },
      {
        q: 'In ACID, what does "I" stand for?',
        options: ['Isolation', 'Indexing', 'Iteration', 'Inheritance'],
        answer: 0,
        explanation: 'Isolation ensures concurrent transactions do not interfere with one another.'
      }
    ],
    extraExamItems: [
      {
        q: 'If a transaction fails halfway through and rolls back all changes, which ACID property is demonstrated?',
        options: ['Atomicity', 'Isolation', 'Compression', 'Caching'],
        answer: 0,
        explanation: 'Atomicity guarantees all-or-nothing execution.'
      },
      {
        q: 'A print spooler where jobs print in order of arrival uses a:',
        options: ['Queue (FIFO)', 'Stack (LIFO)', 'Binary Tree', 'Hash Set'],
        answer: 0,
        explanation: 'FIFO ordering matches a queue.'
      },
      {
        q: 'Resolving example.com to an IP address is handled by:',
        options: ['DNS', 'SQL', 'CSS', 'BIOS'],
        answer: 0,
        explanation: 'DNS performs domain-to-IP resolution.'
      },
      {
        q: 'Among Merge Sort, Bubble Sort, and Selection Sort, which has O(n log n) worst-case complexity?',
        options: ['Merge Sort', 'Bubble Sort', 'Selection Sort', 'None of them'],
        answer: 0,
        explanation: 'Merge Sort has a guaranteed O(n log n) worst-case bound.'
      },
      {
        q: 'A browser "Back" button that returns to the most recently visited page behaves like a:',
        options: ['Stack (LIFO)', 'Queue (FIFO)', 'Priority Heap', 'Circular Buffer'],
        answer: 0,
        explanation: 'LIFO returns the most recent item first.'
      }
    ]
  },
  {
    id: 'english-literature',
    title: 'English Language & Literature',
    category: 'Humanities',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-rose-600 to-pink-700',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'Rhetoric (ethos, pathos, logos), figurative devices, punctuation and clauses, genres, and voice.',
    lessons: [
      {
        title: 'Rhetoric: Ethos, Pathos & Logos',
        content: 'Ethos appeals to credibility and character; Pathos appeals to emotion; Logos appeals to logic, facts, and evidence.'
      },
      {
        title: 'Figurative Devices & Literary Forms',
        content: 'Personification attributes human traits to non-human things. A bildungsroman is a coming-of-age narrative.'
      },
      {
        title: 'Punctuation & Active Voice',
        content: 'A semicolon (;) links closely related independent clauses without a coordinating conjunction. Active voice places the actor in the subject position.'
      }
    ],
    studyBank: [
      {
        q: 'Which rhetorical appeal uses facts, logic, and evidence?',
        options: ['Logos', 'Pathos', 'Ethos', 'Kairos'],
        answer: 0,
        explanation: 'Logos relies on logical reasoning and evidence.'
      },
      {
        q: 'Identify the device: "The wind whispered secrets through the pines."',
        options: ['Personification', 'Hyperbole', 'Onomatopoeia', 'Oxymoron'],
        answer: 0,
        explanation: 'Whispering secrets is a human action attributed to the wind.'
      },
      {
        q: 'Which mark joins two related independent clauses without a conjunction?',
        options: ['Semicolon (;)', 'Comma (,)', 'Apostrophe (’)', 'Hyphen (-)'],
        answer: 0,
        explanation: 'A semicolon connects two independent clauses directly.'
      },
      {
        q: 'What is a "bildungsroman"?',
        options: ['A coming-of-age novel', 'A tragic play in verse', 'A satirical poem', 'An epic war chronicle'],
        answer: 0,
        explanation: 'A bildungsroman follows a protagonist’s moral and psychological growth into adulthood.'
      },
      {
        q: 'Which sentence is in active voice?',
        options: ['The researcher published the findings.', 'The findings were published by the researcher.', 'The report had been reviewed.', 'Errors were made.'],
        answer: 0,
        explanation: 'The subject ("The researcher") performs the action ("published").'
      },
      {
        q: 'Which rhetorical appeal focuses on speaker credibility and ethics?',
        options: ['Ethos', 'Logos', 'Pathos', 'Alliteration'],
        answer: 0,
        explanation: 'Ethos establishes trust, authority, and credibility.'
      },
      {
        q: 'Which rhetorical appeal targets audience feelings and empathy?',
        options: ['Pathos', 'Logos', 'Ethos', 'Syntax'],
        answer: 0,
        explanation: 'Pathos appeals to emotion.'
      },
      {
        q: 'In active voice, the grammatical subject typically:',
        options: ['Performs the verb’s action', 'Always receives the action', 'Is omitted completely', 'Becomes an adverb'],
        answer: 0,
        explanation: 'Active voice highlights the agent performing the action.'
      },
      {
        q: 'Two complete thoughts joined only by a semicolon form:',
        options: ['A single grammatically linked compound sentence', 'A fragment', 'A preposition', 'A suffix'],
        answer: 0,
        explanation: 'A semicolon can link two independent clauses into one sentence.'
      },
      {
        q: 'A story focusing on a young character’s growth and maturity is a:',
        options: ['Bildungsroman', 'Soliloquy', 'Sonnet', 'Fable'],
        answer: 0,
        explanation: 'Bildungsroman denotes a coming-of-age story.'
      }
    ],
    extraExamItems: [
      {
        q: 'Citing data and statistical proof in a speech primarily uses:',
        options: ['Logos', 'Pathos', 'Ethos', 'Pun'],
        answer: 0,
        explanation: 'Data and logic exemplify logos.'
      },
      {
        q: 'Saying "The stars danced in the night sky" uses:',
        options: ['Personification', 'Semicolon', 'Passive voice', 'Bibliography'],
        answer: 0,
        explanation: 'Dancing is attributed to stars via personification.'
      },
      {
        q: '"Maria wrote the essay" is in:',
        options: ['Active voice', 'Passive voice', 'Imperative mood', 'Future perfect'],
        answer: 0,
        explanation: 'Maria (the subject) performs the action of writing.'
      },
      {
        q: 'Appealing to a speaker’s years of field experience draws on:',
        options: ['Ethos', 'Logos', 'Pathos', 'Rhyme'],
        answer: 0,
        explanation: 'Experience supports credibility (ethos).'
      },
      {
        q: 'Which punctuation mark can join two independent clauses without "and" or "but"?',
        options: ['Semicolon (;)', 'Question mark', 'Slash', 'Colon only'],
        answer: 0,
        explanation: 'A semicolon links two independent clauses.'
      }
    ]
  },
  {
    id: 'economics',
    title: 'Economics',
    category: 'Social Sciences',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-amber-600 to-orange-700',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'GDP expenditure formula, opportunity cost, elasticity, central bank monetary policy, and market structures.',
    lessons: [
      {
        title: 'Scarcity, Opportunity Cost & Elasticity',
        content: 'Opportunity cost is the next best alternative forgone. When demand is price inelastic, raising price increases total revenue.'
      },
      {
        title: 'Gross Domestic Product (GDP)',
        content: 'Expenditure GDP is C + I + G + (X - M): Consumption, Investment, Government spending, and Net Exports (Exports minus Imports).'
      },
      {
        title: 'Monetary Policy & Market Structures',
        content: 'Central banks manage monetary policy (interest rates and money supply). A monopoly has a single seller with high barriers to entry.'
      }
    ],
    studyBank: [
      {
        q: 'What is the expenditure formula for GDP?',
        options: ['C + I + G + (X - M)', 'C + S + T', 'P × Q - Tax', 'I + G - M'],
        answer: 0,
        explanation: 'GDP = Consumption + Investment + Government Spending + Net Exports.'
      },
      {
        q: 'What is opportunity cost?',
        options: ['Value of the next best alternative forgone', 'Total fixed expenses', 'Retail price minus tax', 'Sunk cost'],
        answer: 0,
        explanation: 'Opportunity cost is what you give up by choosing one option over the next best alternative.'
      },
      {
        q: 'If demand is price inelastic and price rises, total revenue:',
        options: ['Increases', 'Decreases', 'Drops to zero', 'Stays unchanged'],
        answer: 0,
        explanation: 'Quantity drops by a smaller percentage than price rises, increasing total revenue.'
      },
      {
        q: 'Which institution sets monetary policy and benchmark interest rates?',
        options: ['The Central Bank', 'Ministry of Trade', 'Retail Shop', 'Stock Exchange'],
        answer: 0,
        explanation: 'Central banks conduct monetary policy.'
      },
      {
        q: 'A market with a single seller and high barriers to entry is a:',
        options: ['Monopoly', 'Oligopoly', 'Perfect Competition', 'Barter'],
        answer: 0,
        explanation: 'A monopoly has one dominant/sole seller.'
      },
      {
        q: 'In GDP = C + I + G + (X - M), what does (X - M) represent?',
        options: ['Net exports (Exports minus Imports)', 'Total taxes', 'Consumer savings', 'Depreciation'],
        answer: 0,
        explanation: 'X is exports and M is imports, so X - M is net exports.'
      },
      {
        q: 'If you choose studying over working a $20 shift, the $20 shift is part of your:',
        options: ['Opportunity cost', 'Fixed asset', 'Tax rebate', 'Net export'],
        answer: 0,
        explanation: 'Forgone earnings from the next best alternative represent opportunity cost.'
      },
      {
        q: 'Adjusting money supply and interest rates is:',
        options: ['Monetary policy', 'Trade tariff', 'Zoning law', 'Patent law'],
        answer: 0,
        explanation: 'Monetary policy centers on money supply and interest rates.'
      },
      {
        q: 'In GDP = C + I + G + (X - M), what does G stand for?',
        options: ['Government spending', 'Gross profit', 'Gold reserves', 'Global trade'],
        answer: 0,
        explanation: 'G denotes government expenditure on goods and services.'
      },
      {
        q: 'Price inelasticity means quantity demanded responds:',
        options: ['Relatively little to a price change', 'Infinitely to any price change', 'By becoming negative', 'Only on weekends'],
        answer: 0,
        explanation: 'Inelastic demand changes by a smaller percentage than price.'
      }
    ],
    extraExamItems: [
      {
        q: 'Which component is included in expenditure GDP?',
        options: ['Consumption (C)', 'Personal income tax', 'Household chores', 'Used-item resale fee only'],
        answer: 0,
        explanation: 'Consumption (C) is the first component of C + I + G + (X - M).'
      },
      {
        q: 'A single supplier facing no close substitutes defines a:',
        options: ['Monopoly', 'Perfect competition', 'Free good', 'Public park'],
        answer: 0,
        explanation: 'A monopoly is a single-seller market structure.'
      },
      {
        q: 'Central banks primarily carry out:',
        options: ['Monetary policy', 'Criminal trials', 'Road paving', 'School grading'],
        answer: 0,
        explanation: 'Monetary policy is a core central bank function.'
      },
      {
        q: 'When price rises on an inelastic good, what happens to total revenue?',
        options: ['It increases', 'It falls to zero', 'It turns negative', 'It halves'],
        answer: 0,
        explanation: 'Total revenue rises when price increases on inelastic demand.'
      },
      {
        q: 'The next best alternative given up when making a choice is:',
        options: ['Opportunity cost', 'GDP', 'Tariff', 'Quota'],
        answer: 0,
        explanation: 'That defines opportunity cost.'
      }
    ]
  },
  {
    id: 'world-history',
    title: 'World History',
    category: 'Humanities',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-stone-600 to-amber-800',
    badgeBg: 'bg-stone-100 text-stone-800 border-stone-300',
    description: 'Ancient law codes, the Industrial Revolution, the United Nations, Silk Road trade, and 1789.',
    lessons: [
      {
        title: 'Ancient Law & Trade Routes',
        content: 'Hammurabi is known for early written laws in Babylon. The Silk Road connected China and the Mediterranean across Eurasia.'
      },
      {
        title: 'Industrial Revolution & 1789',
        content: 'The First Industrial Revolution began in Great Britain in the late 18th century. The storming of the Bastille in 1789 marked the start of the French Revolution.'
      },
      {
        title: 'The United Nations (1945)',
        content: 'The United Nations was founded in 1945 after World War II to promote international peace and cooperation.'
      }
    ],
    studyBank: [
      {
        q: 'Which ancient ruler is associated with an early written legal code?',
        options: ['Hammurabi', 'Cyrus the Great', 'Ashoka', 'Pericles'],
        answer: 0,
        explanation: 'The Code of Hammurabi is one of history’s notable early written law codes.'
      },
      {
        q: 'Where did the First Industrial Revolution begin in the late 18th century?',
        options: ['Great Britain', 'Germany', 'United States', 'Japan'],
        answer: 0,
        explanation: 'Industrialization began in Great Britain.'
      },
      {
        q: 'In what year was the United Nations founded?',
        options: ['1945', '1919', '1939', '1955'],
        answer: 0,
        explanation: 'The UN was established in 1945 after WWII.'
      },
      {
        q: 'Which overland trade network linked China with the Mediterranean?',
        options: ['The Silk Road', 'The Amber Trail', 'The Hanseatic League', 'The Spice Strait'],
        answer: 0,
        explanation: 'The Silk Road connected East Asia and the Mediterranean.'
      },
      {
        q: 'Which 1789 event marked the start of the French Revolution?',
        options: ['Storming of the Bastille', 'Battle of Waterloo', 'Treaty of Westphalia', 'Congress of Vienna'],
        answer: 0,
        explanation: 'The storming of the Bastille occurred in July 1789.'
      },
      {
        q: 'The Silk Road facilitated exchange of:',
        options: ['Goods, ideas, and culture across Eurasia', 'Only Antarctic ice', 'Lunar samples', 'Submarine cables'],
        answer: 0,
        explanation: 'Trade routes carried commodities as well as cultural and technological ideas.'
      },
      {
        q: 'The United Nations was created in the aftermath of:',
        options: ['World War II', 'The Crusades', 'The Renaissance', 'The Bronze Age'],
        answer: 0,
        explanation: 'The UN was formed in 1945 following World War II.'
      },
      {
        q: 'Late 18th-century industrialization in Britain transformed:',
        options: ['Manufacturing, power, and urban labor', 'Only stone tools', 'Lunar orbits', 'Ancient hieroglyphs'],
        answer: 0,
        explanation: 'Mechanization and new power sources reshaped production and society.'
      },
      {
        q: 'Hammurabi’s code is a milestone in:',
        options: ['Written legal history', 'Spaceflight', 'Microbiology', 'Quantum computing'],
        answer: 0,
        explanation: 'It is a foundational example of codified laws.'
      },
      {
        q: 'The year 1789 is pivotal in modern European history because of:',
        options: ['The French Revolution', 'The Moon landing', 'The fall of Rome', 'The invention of radar'],
        answer: 0,
        explanation: 'The French Revolution began in 1789.'
      }
    ],
    extraExamItems: [
      {
        q: 'The UN was established in:',
        options: ['1945', '1776', '1492', '1991'],
        answer: 0,
        explanation: 'The United Nations dates to 1945.'
      },
      {
        q: 'Great Britain is where the First Industrial Revolution began in:',
        options: ['The late 18th century', 'The 5th century BCE', 'The 21st century', '1066 CE'],
        answer: 0,
        explanation: 'It began in Britain in the late 1700s.'
      },
      {
        q: 'Which route linked East Asia and the Mediterranean?',
        options: ['The Silk Road', 'Route 66', 'Panama Canal', 'Suez Railway'],
        answer: 0,
        explanation: 'The Silk Road connected those regions across Eurasia.'
      },
      {
        q: 'Storming of the Bastille happened in:',
        options: ['1789', '1945', '1815', '1215'],
        answer: 0,
        explanation: 'It took place in 1789 at the start of the French Revolution.'
      },
      {
        q: 'Hammurabi is associated with:',
        options: ['Early written laws', 'Steam locomotives', 'Printing press in 1440', 'Penicillin'],
        answer: 0,
        explanation: 'Hammurabi is famous for his code of laws.'
      }
    ]
  },
  {
    id: 'geography',
    title: 'Geography',
    category: 'Social Sciences',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-teal-600 to-cyan-700',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    description: 'Rivers, Prime Meridian, convergent plate boundaries, stratosphere ozone, and the Coriolis effect.',
    lessons: [
      {
        title: 'Rivers, Coordinates & Atmosphere',
        content: 'The Nile is a major river flowing north into the Mediterranean. The Prime Meridian is at 0° longitude. The ozone layer is in the stratosphere.'
      },
      {
        title: 'Plate Tectonics & Coriolis Effect',
        content: 'Convergent continental-continental collision uplifts mountain ranges like the Himalayas. Earth’s rotation drives the Coriolis effect deflecting moving winds and currents.'
      }
    ],
    studyBank: [
      {
        q: 'Which river flows northward into the Mediterranean and is among the world’s longest?',
        options: ['The Nile River', 'The Congo River', 'The Niger River', 'The Zambezi River'],
        answer: 0,
        explanation: 'The Nile flows northward into the Mediterranean Sea.'
      },
      {
        q: 'Which line defines 0° longitude?',
        options: ['Prime Meridian', 'Equator', 'Tropic of Cancer', 'Arctic Circle'],
        answer: 0,
        explanation: 'The Prime Meridian sits at 0° longitude.'
      },
      {
        q: 'Which plate boundary uplifts the Himalayas?',
        options: ['Convergent continental-continental', 'Divergent oceanic', 'Transform fault', 'Hotspot plume'],
        answer: 0,
        explanation: 'Continental-continental convergence uplifts major fold mountain ranges like the Himalayas.'
      },
      {
        q: 'Which atmospheric layer contains the ozone layer?',
        options: ['Stratosphere', 'Troposphere', 'Mesosphere', 'Thermosphere'],
        answer: 0,
        explanation: 'The ozone layer resides in the stratosphere.'
      },
      {
        q: 'What causes the Coriolis effect?',
        options: ['Earth’s rotation', 'Solar flares', 'Lunar gravity', 'Ocean salinity'],
        answer: 0,
        explanation: 'Earth’s rotation deflects moving air and water across latitudes.'
      },
      {
        q: 'Longitude measures angular distance east or west of:',
        options: ['The Prime Meridian', 'The Equator', 'The North Pole', 'Sea level'],
        answer: 0,
        explanation: 'Longitude is measured relative to the Prime Meridian (0°).'
      },
      {
        q: 'The stratosphere lies above which lower atmospheric layer?',
        options: ['Troposphere', 'Exosphere', 'Ionosphere', 'Magnetosphere'],
        answer: 0,
        explanation: 'The stratosphere sits above the troposphere.'
      },
      {
        q: 'Colliding continental plates typically produce:',
        options: ['High mountain ranges', 'Mid-ocean trenches only', 'Flat deserts', 'Coral atolls'],
        answer: 0,
        explanation: 'Continental-continental convergence folds and uplifts crust into mountain ranges.'
      },
      {
        q: 'The Coriolis effect influences:',
        options: ['Deflection of global winds and currents', 'Atomic half-life', 'Rock hardness', 'Lunar phases'],
        answer: 0,
        explanation: 'Rotation deflects moving fluids on Earth.'
      },
      {
        q: '0° longitude is called the:',
        options: ['Prime Meridian', 'Equator', 'Tropic of Capricorn', 'Antarctic Circle'],
        answer: 0,
        explanation: '0° longitude is the Prime Meridian.'
      }
    ],
    extraExamItems: [
      {
        q: 'The ozone layer is located in the:',
        options: ['Stratosphere', 'Troposphere', 'Thermosphere', 'Mesosphere'],
        answer: 0,
        explanation: 'The stratosphere holds the ozone layer.'
      },
      {
        q: 'Which river is noted here for flowing northward into the Mediterranean?',
        options: ['The Nile River', 'The Amazon', 'The Thames', 'The Volga'],
        answer: 0,
        explanation: 'The Nile flows north into the Mediterranean.'
      },
      {
        q: 'Earth’s rotation causes:',
        options: ['The Coriolis effect', 'Plate melting', 'Tidal locking', 'Solar fusion'],
        answer: 0,
        explanation: 'Earth’s rotation produces the Coriolis deflection.'
      },
      {
        q: 'The Himalayas formed through:',
        options: ['Convergent continental-continental collision', 'Divergent rifting', 'Wind erosion', 'Glacial carving alone'],
        answer: 0,
        explanation: 'Convergent continental collision built the Himalayas.'
      },
      {
        q: '0° longitude corresponds to:',
        options: ['Prime Meridian', 'Equator', '90° North', '180° Latitude'],
        answer: 0,
        explanation: 'The Prime Meridian is 0° longitude.'
      }
    ]
  },
  {
    id: 'government-civics',
    title: 'Government & Civics',
    category: 'Social Sciences',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-indigo-600 to-blue-800',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'Judicial branch, rule of law, federalism, bicameral legislatures, and habeas corpus.',
    lessons: [
      {
        title: 'Branches of Government & Rule of Law',
        content: 'The judicial branch interprets laws and reviews constitutionality. The rule of law holds everyone accountable to the law.'
      },
      {
        title: 'Federalism, Bicameralism & Habeas Corpus',
        content: 'Federalism divides authority between national and regional governments. A bicameral legislature has two chambers. Habeas corpus protects against unlawful detention.'
      }
    ],
    studyBank: [
      {
        q: 'Which branch interprets laws and reviews constitutionality?',
        options: ['Judicial branch', 'Executive branch', 'Legislative branch', 'Administrative agency'],
        answer: 0,
        explanation: 'Courts and judges form the judicial branch.'
      },
      {
        q: 'Which principle means no one is above the law?',
        options: ['Rule of Law', 'Executive Privilege', 'Sovereign Immunity', 'Mercantilism'],
        answer: 0,
        explanation: 'The Rule of Law applies equally across society.'
      },
      {
        q: 'How is power structured in a federal system?',
        options: ['Divided between national and regional governments', 'Held by one local mayor', 'Single monarch only', 'Military decree only'],
        answer: 0,
        explanation: 'Federalism divides power between central and regional tiers.'
      },
      {
        q: 'What is a bicameral legislature?',
        options: ['A legislature with two chambers', 'A single-chamber assembly', 'A court panel', 'A cabinet office'],
        answer: 0,
        explanation: 'Bicameral means two legislative houses/chambers.'
      },
      {
        q: 'Which safeguard challenges unlawful detention?',
        options: ['Habeas Corpus', 'Eminent Domain', 'Double Jeopardy', 'Filibuster'],
        answer: 0,
        explanation: 'Habeas corpus brings a detainee before a court to test lawfulness of detention.'
      },
      {
        q: 'Two legislative chambers describe:',
        options: ['Bicameralism', 'Unicameralism', 'Autocracy', 'Anarchy'],
        answer: 0,
        explanation: 'Two chambers = bicameral.'
      },
      {
        q: 'Sharing power between central and regional governments is:',
        options: ['Federalism', 'Monarchy', 'Oligarchy', 'Feudalism'],
        answer: 0,
        explanation: 'Federalism divides authority across levels of government.'
      },
      {
        q: 'Reviewing whether laws align with a constitution is a role of:',
        options: ['The judicial branch', 'A private bank', 'A sports league', 'A weather station'],
        answer: 0,
        explanation: 'The judicial branch interprets law and constitutional validity.'
      },
      {
        q: 'Equal accountability under publicly known laws is:',
        options: ['Rule of Law', 'Favoritism', 'Secrecy', 'Arbitrariness'],
        answer: 0,
        explanation: 'Rule of law ensures laws govern fairly.'
      },
      {
        q: 'Protection against unlawful imprisonment/detention is linked to:',
        options: ['Habeas corpus', 'Copyright', 'Tariff', 'Zoning'],
        answer: 0,
        explanation: 'Habeas corpus protects liberty against unlawful detention.'
      }
    ],
    extraExamItems: [
      {
        q: 'A two-house parliament is:',
        options: ['Bicameral', 'Unicameral', 'Judicial', 'Executive'],
        answer: 0,
        explanation: 'Bicameral means two legislative chambers.'
      },
      {
        q: 'The principle that everyone is accountable to the law is:',
        options: ['Rule of Law', 'Martial Law', 'State Secret', 'Patronage'],
        answer: 0,
        explanation: 'Rule of law means law applies to all.'
      },
      {
        q: 'Federalism divides power between:',
        options: ['National and regional governments', 'Only two citizens', 'Courts and schools', 'Banks and farms'],
        answer: 0,
        explanation: 'Federalism splits authority between central and regional levels.'
      },
      {
        q: 'Interpreting laws belongs to:',
        options: ['Judicial branch', 'Legislative branch', 'Executive branch', 'Voter roll'],
        answer: 0,
        explanation: 'The judicial branch interprets laws.'
      },
      {
        q: 'Habeas corpus protects against:',
        options: ['Unlawful detention', 'High prices', 'Rainstorms', 'Typos'],
        answer: 0,
        explanation: 'Habeas corpus challenges unlawful detention.'
      }
    ]
  },
  {
    id: 'accounting',
    title: 'Financial Accounting',
    category: 'Business',
    level: 'Core & Advanced',
    duration: '35 Mins',
    color: 'from-slate-700 to-zinc-800',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
    description: 'Accounting equation, income statement, accrual revenue recognition, current assets, and debits/credits.',
    lessons: [
      {
        title: 'Accounting Equation & Debits/Credits',
        content: 'Assets = Liabilities + Equity. In double-entry accounting, debits increase Assets and Expenses, while credits increase Liabilities, Equity, and Revenue.'
      },
      {
        title: 'Income Statement & Accrual Accounting',
        content: 'An income statement reports revenues and expenses over a period. Accrual accounting recognizes revenue when earned. Accounts receivable is a current asset.'
      }
    ],
    studyBank: [
      {
        q: 'What is the fundamental accounting equation?',
        options: ['Assets = Liabilities + Equity', 'Assets + Liabilities = Equity', 'Revenue - Assets = Profit', 'Equity = Assets + Liabilities'],
        answer: 0,
        explanation: 'Assets = Liabilities + Equity.'
      },
      {
        q: 'Which statement reports revenues and expenses over a period?',
        options: ['Income Statement', 'Balance Sheet', 'Statement of Retained Earnings', 'Trial Balance'],
        answer: 0,
        explanation: 'The income statement tracks revenues and expenses over time.'
      },
      {
        q: 'Under accrual accounting, when is revenue recognized?',
        options: ['When earned, regardless of cash timing', 'Only when cash arrives', 'At fiscal year-end only', 'When printed'],
        answer: 0,
        explanation: 'Accrual accounting recognizes revenue when earned.'
      },
      {
        q: 'Which item is a current asset?',
        options: ['Accounts Receivable', 'Accounts Payable', 'Long-Term Debt', 'Common Stock'],
        answer: 0,
        explanation: 'Accounts receivable is money owed by customers, typically collected short-term.'
      },
      {
        q: 'A debit increases which accounts?',
        options: ['Assets and Expenses', 'Liabilities and Revenue', 'Common Equity', 'Retained Earnings'],
        answer: 0,
        explanation: 'Debits increase asset and expense accounts.'
      },
      {
        q: 'Liabilities + Equity equals:',
        options: ['Assets', 'Expenses', 'Net Loss', 'Cash outflow'],
        answer: 0,
        explanation: 'By Assets = Liabilities + Equity.'
      },
      {
        q: 'Revenues minus expenses over a reporting period appears on the:',
        options: ['Income Statement', 'Cash register receipt', 'Employee badge', 'Tax map'],
        answer: 0,
        explanation: 'The income statement summarizes revenues, expenses, and net income/loss.'
      },
      {
        q: 'A debit to an Expense account:',
        options: ['Increases the expense balance', 'Decreases the expense balance', 'Deletes the asset', 'Changes the date'],
        answer: 0,
        explanation: 'Expenses increase with debits.'
      },
      {
        q: 'Money expected from customers on credit is recorded as:',
        options: ['Accounts Receivable', 'Long-Term Debt', 'Common Stock', 'Payroll tax'],
        answer: 0,
        explanation: 'Amounts customers owe are accounts receivable.'
      },
      {
        q: 'Accrual accounting focuses on when economic activity occurs rather than:',
        options: ['Solely when cash is received or paid', 'Font size', 'Office location', 'Logo color'],
        answer: 0,
        explanation: 'Accrual accounting records events when earned or incurred.'
      }
    ],
    extraExamItems: [
      {
        q: 'Assets = Liabilities + Equity is called:',
        options: ['The fundamental accounting equation', 'Ohm’s Law', 'Supply curve', 'Newton’s Second Law'],
        answer: 0,
        explanation: 'It is the foundational accounting equation.'
      },
      {
        q: 'Accounts Receivable is generally a:',
        options: ['Current asset', 'Long-term liability', 'Revenue expense', 'Fixed land parcel'],
        answer: 0,
        explanation: 'Accounts receivable is a current asset.'
      },
      {
        q: 'Revenues and expenses appear on the:',
        options: ['Income Statement', 'Warranty card', 'Shipping label', 'Org chart'],
        answer: 0,
        explanation: 'The income statement reports revenues and expenses.'
      },
      {
        q: 'Debits increase:',
        options: ['Assets and Expenses', 'Revenue and Liabilities', 'Equity only', 'Nothing'],
        answer: 0,
        explanation: 'Assets and expenses increase on the debit side.'
      },
      {
        q: 'Recognizing revenue when earned is:',
        options: ['Accrual accounting', 'Cash-only counting', 'Bartering', 'Auditing'],
        answer: 0,
        explanation: 'That defines accrual revenue recognition.'
      }
    ]
  },
  {
    id: 'business-management',
    title: 'Business & Entrepreneurship',
    category: 'Business',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-sky-600 to-indigo-700',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'SWOT internal factors, 4Ps of marketing, ROI, Minimum Viable Product (MVP), and participative leadership.',
    lessons: [
      {
        title: 'SWOT & MVP',
        content: 'SWOT evaluates internal Strengths and Weaknesses plus external Opportunities and Threats. An MVP tests core value quickly with minimal build effort.'
      },
      {
        title: '4Ps, ROI & Leadership',
        content: 'The 4Ps are Product, Price, Place, and Promotion. ROI measures return relative to investment cost. Democratic/participative leadership involves team members in decisions.'
      }
    ],
    studyBank: [
      {
        q: 'Which two SWOT elements are internal?',
        options: ['Strengths and Weaknesses', 'Opportunities and Threats', 'Strengths and Opportunities', 'Weaknesses and Threats'],
        answer: 0,
        explanation: 'Strengths and weaknesses are internal; opportunities and threats are external.'
      },
      {
        q: 'What are the 4Ps of the Marketing Mix?',
        options: ['Product, Price, Place, Promotion', 'People, Process, Profit, Plan', 'Product, Patent, Profit, Public', 'Price, Policy, Platform, Pitch'],
        answer: 0,
        explanation: 'Product, Price, Place, and Promotion are the 4Ps.'
      },
      {
        q: 'What does ROI stand for?',
        options: ['Return on Investment', 'Rate of Inflation', 'Revenue Over Inventory', 'Risk of Insolvency'],
        answer: 0,
        explanation: 'ROI stands for Return on Investment.'
      },
      {
        q: 'What is a Minimum Viable Product (MVP)?',
        options: ['Core version built to validate demand quickly', 'Final mass-produced flagship item', 'Item sold below cost', 'Hidden internal note'],
        answer: 0,
        explanation: 'An MVP validates customer demand early with core features.'
      },
      {
        q: 'Which leadership style invites team participation in decisions?',
        options: ['Democratic / Participative', 'Autocratic', 'Laissez-faire', 'Bureaucratic'],
        answer: 0,
        explanation: 'Democratic/participative leadership engages team input.'
      },
      {
        q: 'Opportunities and Threats in SWOT are:',
        options: ['External factors', 'Internal assets', 'Employee names', 'Server logs'],
        answer: 0,
        explanation: 'Opportunities and threats come from the external environment.'
      },
      {
        q: 'Pricing and distribution channels ("Place") belong to:',
        options: ['The 4Ps of Marketing', 'Newton’s Laws', 'DNA codons', 'Plate tectonics'],
        answer: 0,
        explanation: 'Price and Place are two of the 4Ps.'
      },
      {
        q: 'Testing a product idea with minimal features to learn from users is:',
        options: ['Building an MVP', 'Filing a patent', 'Hiring a sheriff', 'Writing a novel'],
        answer: 0,
        explanation: 'An MVP tests hypotheses rapidly with core functionality.'
      },
      {
        q: 'ROI evaluates:',
        options: ['Return relative to investment cost', 'Air pressure', 'Word count', 'Tidal height'],
        answer: 0,
        explanation: 'ROI measures financial return compared to cost.'
      },
      {
        q: 'Encouraging team input in decision-making reflects:',
        options: ['Participative leadership', 'Zero communication', 'Random guessing', 'Monopoly'],
        answer: 0,
        explanation: 'Participative leadership includes team members in decisions.'
      }
    ],
    extraExamItems: [
      {
        q: 'The 4Ps are Product, Price, Place, and:',
        options: ['Promotion', 'Physics', 'Pebble', 'Pillar'],
        answer: 0,
        explanation: 'Promotion completes the 4Ps.'
      },
      {
        q: 'Strengths and Weaknesses are:',
        options: ['Internal SWOT factors', 'External SWOT factors', 'Accounting debits', 'Chemical bonds'],
        answer: 0,
        explanation: 'Strengths and weaknesses are internal to the organization.'
      },
      {
        q: 'ROI stands for:',
        options: ['Return on Investment', 'Rate of Interest', 'Run of Index', 'Rule of Input'],
        answer: 0,
        explanation: 'ROI = Return on Investment.'
      },
      {
        q: 'An MVP is used to:',
        options: ['Validate demand quickly with core features', 'Delay launch for ten years', 'Hide features from users', 'Avoid feedback'],
        answer: 0,
        explanation: 'MVPs validate demand early.'
      },
      {
        q: 'Democratic leadership involves:',
        options: ['Team participation in decisions', 'Single-person dictates only', 'Ignoring staff', 'No goals'],
        answer: 0,
        explanation: 'It invites participation.'
      }
    ]
  },
  {
    id: 'statistics',
    title: 'Statistics & Data Science',
    category: 'STEM',
    level: 'Advanced',
    duration: '35 Mins',
    color: 'from-fuchsia-600 to-purple-700',
    badgeBg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    description: 'Median vs. mean, empirical rule (95% within ±2 SD), correlation r = -0.92, and p-values.',
    lessons: [
      {
        title: 'Central Tendency & Outliers',
        content: 'The median is the middle value of ordered data and is less affected by extreme outliers than the mean.'
      },
      {
        title: 'Normal Curve, Correlation & Hypothesis Tests',
        content: 'In a normal distribution, ~95% lies within ±2 standard deviations. Correlation r = -0.92 shows a strong negative linear relationship. If p < α (e.g., 0.01 < 0.05), reject the null hypothesis.'
      }
    ],
    studyBank: [
      {
        q: 'Which measure is least affected by extreme outliers?',
        options: ['Median', 'Mean', 'Range', 'Variance'],
        answer: 0,
        explanation: 'The median resists extreme outliers.'
      },
      {
        q: 'In a normal distribution, roughly what percentage lies within ±2 SD?',
        options: ['95%', '68%', '99.7%', '50%'],
        answer: 0,
        explanation: 'About 95% of data falls within two standard deviations of the mean.'
      },
      {
        q: 'What does correlation r = -0.92 indicate?',
        options: ['Strong negative linear relationship', 'Weak positive relationship', 'No correlation', 'Causal proof'],
        answer: 0,
        explanation: 'Close to -1 means a strong negative linear association.'
      },
      {
        q: 'If p = 0.01 and α = 0.05, what is the decision?',
        options: ['Reject the null hypothesis', 'Accept the null hypothesis', 'Set variance to zero', 'Ignore data'],
        answer: 0,
        explanation: 'Since p < α (0.01 < 0.05), reject the null hypothesis.'
      },
      {
        q: 'Find the median of [4, 12, 7, 19, 9].',
        options: ['9', '10.2', '7', '12'],
        answer: 0,
        explanation: 'Sorted: [4, 7, 9, 12, 19] → middle value is 9.'
      },
      {
        q: 'Correlation r values near -1 indicate:',
        options: ['Strong negative linear trend', 'Zero trend', 'Strong positive trend', 'A p-value'],
        answer: 0,
        explanation: 'r near -1 signals a strong negative linear relationship.'
      },
      {
        q: 'Within ±2 standard deviations of a normal mean lies about:',
        options: ['95%', '10%', '25%', '5%'],
        answer: 0,
        explanation: 'The 68-95-99.7 rule places ~95% within ±2 SD.'
      },
      {
        q: 'When p is smaller than significance level α:',
        options: ['Reject the null hypothesis', 'Double the mean', 'Delete the sample', 'Change the question'],
        answer: 0,
        explanation: 'p < α leads to rejecting the null hypothesis.'
      },
      {
        q: 'Middle value of ordered numbers is the:',
        options: ['Median', 'Mode', 'Range', 'Slope'],
        answer: 0,
        explanation: 'Median is the middle ordered value.'
      },
      {
        q: 'r = -0.92 shows:',
        options: ['Strong negative linear correlation', 'No correlation', 'Positive correlation', 'A mode'],
        answer: 0,
        explanation: 'Strong negative linear correlation.'
      }
    ],
    extraExamItems: [
      {
        q: 'Median of [4, 12, 7, 19, 9] is:',
        options: ['9', '19', '4', '12'],
        answer: 0,
        explanation: 'Ordered: 4, 7, 9, 12, 19 → 9.'
      },
      {
        q: 'p = 0.01 with α = 0.05 means:',
        options: ['Reject the null hypothesis', 'Accept the null hypothesis', 'r = 1', 'Mean = 0'],
        answer: 0,
        explanation: '0.01 < 0.05 so reject the null hypothesis.'
      },
      {
        q: 'Roughly what share is within ±2 SD in a normal distribution?',
        options: ['95%', '68%', '50%', '30%'],
        answer: 0,
        explanation: 'Approximately 95%.'
      },
      {
        q: 'Least affected by outliers among mean, range, variance, median:',
        options: ['Median', 'Mean', 'Range', 'Variance'],
        answer: 0,
        explanation: 'Median is resistant to extreme outliers.'
      },
      {
        q: 'r = -0.92 means:',
        options: ['Strong negative linear relationship', 'Weak positive relationship', 'No relationship', 'Causation'],
        answer: 0,
        explanation: 'Strong negative linear relationship.'
      }
    ]
  },
  {
    id: 'psychology',
    title: 'Psychology',
    category: 'Social Sciences',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-pink-600 to-rose-700',
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
    description: 'Pavlov conditioning, positive reinforcement, hippocampus memory, confirmation bias, and Maslow’s hierarchy.',
    lessons: [
      {
        title: 'Conditioning & Reinforcement',
        content: 'Ivan Pavlov studied classical conditioning. Positive reinforcement increases a behavior by adding a desirable stimulus.'
      },
      {
        title: 'Memory, Bias & Needs',
        content: 'The hippocampus helps consolidate explicit long-term memories. Confirmation bias favors supporting evidence. Maslow’s hierarchy starts with physiological needs.'
      }
    ],
    studyBank: [
      {
        q: 'Who is known for classical conditioning experiments with dogs?',
        options: ['Ivan Pavlov', 'B.F. Skinner', 'Sigmund Freud', 'Jean Piaget'],
        answer: 0,
        explanation: 'Ivan Pavlov demonstrated classical conditioning.'
      },
      {
        q: 'What does positive reinforcement aim to do?',
        options: ['Increase a behavior by adding a desirable stimulus', 'Decrease a behavior by removing a privilege', 'Eliminate reflexes', 'Induce amnesia'],
        answer: 0,
        explanation: 'Reinforcement strengthens/increases a behavior.'
      },
      {
        q: 'Which brain region helps consolidate explicit long-term memories?',
        options: ['Hippocampus', 'Cerebellum', 'Medulla oblongata', 'Occipital lobe'],
        answer: 0,
        explanation: 'The hippocampus supports memory consolidation.'
      },
      {
        q: 'What is confirmation bias?',
        options: ['Favoring information supporting existing beliefs', 'Forgetting recent events', 'Overestimating rare dangers', 'Peer conformity'],
        answer: 0,
        explanation: 'Confirmation bias favors evidence consistent with existing beliefs.'
      },
      {
        q: 'What is at the base of Maslow’s hierarchy?',
        options: ['Physiological needs', 'Self-actualization', 'Esteem needs', 'Belongingness'],
        answer: 0,
        explanation: 'Physiological needs come first in Maslow’s hierarchy.'
      },
      {
        q: 'Adding a pleasant stimulus to strengthen a behavior is:',
        options: ['Positive reinforcement', 'Punishment', 'Extinction', 'Hibernation'],
        answer: 0,
        explanation: 'That is positive reinforcement.'
      },
      {
        q: 'Memory consolidation involves the:',
        options: ['Hippocampus', 'Tongue', 'Earwax', 'Fingernail'],
        answer: 0,
        explanation: 'Hippocampus plays a key role in memory consolidation.'
      },
      {
        q: 'Seeking evidence that confirms what you already believe is:',
        options: ['Confirmation bias', 'Newton’s law', 'Mitosis', 'Osmosis'],
        answer: 0,
        explanation: 'Confirmation bias.'
      },
      {
        q: 'Physiological needs sit at the foundation of:',
        options: ['Maslow’s hierarchy', 'Ohm’s law', 'Periodic table', 'ACID rules'],
        answer: 0,
        explanation: 'Maslow’s hierarchy of needs.'
      },
      {
        q: 'Classical conditioning is associated with:',
        options: ['Ivan Pavlov', 'Adam Smith', 'Euclid', 'Marie Curie'],
        answer: 0,
        explanation: 'Ivan Pavlov.'
      }
    ],
    extraExamItems: [
      {
        q: 'Ivan Pavlov is linked to:',
        options: ['Classical conditioning', 'Plate tectonics', 'Double entry', 'Binary search'],
        answer: 0,
        explanation: 'Classical conditioning.'
      },
      {
        q: 'Hippocampus is associated with:',
        options: ['Long-term memory consolidation', 'Digesting cellulose', 'Filtering blood', 'Pumping bile'],
        answer: 0,
        explanation: 'Memory consolidation.'
      },
      {
        q: 'Confirmation bias means:',
        options: ['Favoring info supporting existing beliefs', 'Perfect recall', 'Zero emotion', 'Random guessing'],
        answer: 0,
        explanation: 'Favoring supporting information.'
      },
      {
        q: 'First level in Maslow’s hierarchy:',
        options: ['Physiological needs', 'Self-actualization', 'Esteem', 'Status'],
        answer: 0,
        explanation: 'Physiological needs.'
      },
      {
        q: 'Positive reinforcement:',
        options: ['Increases behavior via a desirable stimulus', 'Deletes memory', 'Reduces speed', 'Stops growth'],
        answer: 0,
        explanation: 'Increases behavior.'
      }
    ]
  },
  {
    id: 'sociology',
    title: 'Sociology',
    category: 'Social Sciences',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-orange-600 to-red-700',
    badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
    description: 'Structural functionalism, ethnocentrism, family socialization, stratification, and Karl Marx.',
    lessons: [
      {
        title: 'Sociological Perspectives & Marx',
        content: 'Structural functionalism views society as interconnected parts promoting stability. Karl Marx is associated with conflict theory and class struggle.'
      },
      {
        title: 'Culture, Socialization & Stratification',
        content: 'Ethnocentrism judges other cultures by one’s own cultural standards. Family is an early agent of socialization. Social stratification is hierarchical ranking in society.'
      }
    ],
    studyBank: [
      {
        q: 'Which perspective sees society as interconnected parts promoting stability?',
        options: ['Structural Functionalism', 'Conflict Theory', 'Symbolic Interactionism', 'Dramaturgy'],
        answer: 0,
        explanation: 'Structural functionalism emphasizes social stability and interdependence.'
      },
      {
        q: 'Judging another culture by your own cultural standards is:',
        options: ['Ethnocentrism', 'Cultural relativism', 'Assimilation', 'Social mobility'],
        answer: 0,
        explanation: 'Ethnocentrism uses one’s own culture as the standard.'
      },
      {
        q: 'Which agent typically has the earliest socialization impact?',
        options: ['Family', 'Workplace', 'Mass media', 'University'],
        answer: 0,
        explanation: 'Family is the earliest socialization agent.'
      },
      {
        q: 'Hierarchical ranking of people in a society is:',
        options: ['Social stratification', 'Migration', 'Language shift', 'Zoning'],
        answer: 0,
        explanation: 'Social stratification is hierarchical social ranking.'
      },
      {
        q: 'Which theorist is closely tied to Conflict Theory?',
        options: ['Karl Marx', 'Émile Durkheim', 'Max Weber', 'Auguste Comte'],
        answer: 0,
        explanation: 'Karl Marx analyzed class conflict and conflict theory.'
      },
      {
        q: 'Evaluating cultures using your own norms as the yardstick is:',
        options: ['Ethnocentrism', 'Gravity', 'Entropy', 'Osmosis'],
        answer: 0,
        explanation: 'Ethnocentrism.'
      },
      {
        q: 'Earliest socialization typically starts in the:',
        options: ['Family', 'Stock market', 'Supreme court', 'Factory'],
        answer: 0,
        explanation: 'Family.'
      },
      {
        q: 'Conflict theory is closely linked with:',
        options: ['Karl Marx', 'Isaac Newton', 'Gregor Mendel', 'Archimedes'],
        answer: 0,
        explanation: 'Karl Marx.'
      },
      {
        q: 'Hierarchical social ranking is called:',
        options: ['Social stratification', 'Sublimation', 'Refraction', 'Titration'],
        answer: 0,
        explanation: 'Social stratification.'
      },
      {
        q: 'Viewing social institutions as supporting stability aligns with:',
        options: ['Structural functionalism', 'Catalysis', 'Encryption', 'Photosynthesis'],
        answer: 0,
        explanation: 'Structural functionalism.'
      }
    ],
    extraExamItems: [
      {
        q: 'Karl Marx is associated with:',
        options: ['Conflict Theory', 'Ohm’s Law', 'DNA double helix', 'Binary tree'],
        answer: 0,
        explanation: 'Conflict theory.'
      },
      {
        q: 'Ethnocentrism means:',
        options: ['Judging other cultures by one’s own standards', 'Measuring rainfall', 'Balancing equations', 'Sorting arrays'],
        answer: 0,
        explanation: 'Judging by one’s own cultural standards.'
      },
      {
        q: 'Earliest agent of socialization:',
        options: ['Family', 'Satellite', 'Compass', 'Prism'],
        answer: 0,
        explanation: 'Family.'
      },
      {
        q: 'Social stratification is:',
        options: ['Hierarchical ranking in society', 'Boiling water', 'Adding fractions', 'Typing text'],
        answer: 0,
        explanation: 'Hierarchical ranking in society.'
      },
      {
        q: 'Parts working together for stability describes:',
        options: ['Structural functionalism', 'Mitosis', 'Inflation', 'Subduction'],
        answer: 0,
        explanation: 'Structural functionalism.'
      }
    ]
  },
  {
    id: 'philosophy',
    title: 'Philosophy & Ethics',
    category: 'Humanities',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-purple-700 to-indigo-800',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'Utilitarianism, Kant’s deontology, epistemology, Plato’s The Republic, and ad hominem fallacies.',
    lessons: [
      {
        title: 'Ethics: Utilitarianism & Deontology',
        content: 'Utilitarianism focuses on maximizing overall happiness/well-being. Deontology (Kant) centers on moral duty and universal rules.'
      },
      {
        title: 'Epistemology, Plato & Fallacies',
        content: 'Epistemology studies knowledge. Plato wrote The Republic. Attacking the person instead of the argument is an ad hominem fallacy.'
      }
    ],
    studyBank: [
      {
        q: 'Which theory judges actions by maximizing overall happiness?',
        options: ['Utilitarianism', 'Deontology', 'Virtue Ethics', 'Nihilism'],
        answer: 0,
        explanation: 'Utilitarianism focuses on maximizing overall happiness/well-being.'
      },
      {
        q: 'Kant’s Categorical Imperative belongs to:',
        options: ['Deontology', 'Hedonism', 'Relativism', 'Pragmatism'],
        answer: 0,
        explanation: 'Kant’s deontology centers on duty and universalizable rules.'
      },
      {
        q: 'Which branch studies the nature and scope of knowledge?',
        options: ['Epistemology', 'Aesthetics', 'Metaphysics', 'Axiology'],
        answer: 0,
        explanation: 'Epistemology is the study of knowledge.'
      },
      {
        q: 'Who wrote "The Republic"?',
        options: ['Plato', 'Aristotle', 'Socrates', 'Epicurus'],
        answer: 0,
        explanation: 'Plato wrote The Republic.'
      },
      {
        q: 'Attacking the arguer rather than the argument is:',
        options: ['Ad Hominem', 'Straw Man', 'Slippery Slope', 'Circular Reasoning'],
        answer: 0,
        explanation: 'Ad hominem targets the person instead of the argument.'
      },
      {
        q: 'Study of knowledge is:',
        options: ['Epistemology', 'Botany', 'Optics', 'Geology'],
        answer: 0,
        explanation: 'Epistemology.'
      },
      {
        q: '"The Republic" was written by:',
        options: ['Plato', 'Newton', 'Pavlov', 'Marx'],
        answer: 0,
        explanation: 'Plato.'
      },
      {
        q: 'Duty-based ethics associated with Kant is:',
        options: ['Deontology', 'Utilitarianism', 'Chemistry', 'Algebra'],
        answer: 0,
        explanation: 'Deontology.'
      },
      {
        q: 'Personal attack instead of addressing the claim is:',
        options: ['Ad hominem', 'Equilibrium', 'Mitosis', 'Leverage'],
        answer: 0,
        explanation: 'Ad hominem.'
      },
      {
        q: 'Maximizing overall happiness is central to:',
        options: ['Utilitarianism', 'Deontology', 'Cartography', 'Syntax'],
        answer: 0,
        explanation: 'Utilitarianism.'
      }
    ],
    extraExamItems: [
      {
        q: 'Epistemology studies:',
        options: ['Knowledge', 'Tides', 'Bones', 'Taxes'],
        answer: 0,
        explanation: 'Epistemology is the theory of knowledge.'
      },
      {
        q: 'Plato authored:',
        options: ['The Republic', 'Principia', 'Wealth of Nations', 'Origin of Species'],
        answer: 0,
        explanation: 'Plato wrote The Republic.'
      },
      {
        q: 'Ad hominem attacks:',
        options: ['The person rather than the argument', 'The number zero', 'The horizon', 'The nucleus'],
        answer: 0,
        explanation: 'Ad hominem targets the person.'
      },
      {
        q: 'Kant’s duty-based ethics is:',
        options: ['Deontology', 'Utilitarianism', 'Stoicism only', 'Alchemy'],
        answer: 0,
        explanation: 'Deontology.'
      },
      {
        q: 'Maximizing overall happiness describes:',
        options: ['Utilitarianism', 'Ad hominem', 'Fission', 'Debit'],
        answer: 0,
        explanation: 'Utilitarianism.'
      }
    ]
  },
  {
    id: 'environmental-science',
    title: 'Environmental Science',
    category: 'STEM',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-lime-600 to-emerald-700',
    badgeBg: 'bg-lime-50 text-lime-700 border-lime-200',
    description: 'CO₂ and warming, nitrogen fixation, non-renewable natural gas, biodiversity, and eutrophication.',
    lessons: [
      {
        title: 'Cycles, Biodiversity & Eutrophication',
        content: 'Nitrogen fixation converts atmospheric N₂ into usable ammonia. Biodiversity covers variety across genes, species, and ecosystems. Excess nutrients cause eutrophication.'
      },
      {
        title: 'Greenhouse Gases & Energy',
        content: 'Carbon dioxide (CO₂) from fossil fuels is a major driver of modern warming. Natural gas is non-renewable, unlike solar, wind, and geothermal.'
      }
    ],
    studyBank: [
      {
        q: 'Primary driver of modern global warming among these gases?',
        options: ['Carbon Dioxide (CO₂)', 'Nitrogen (N₂)', 'Argon (Ar)', 'Oxygen (O₂)'],
        answer: 0,
        explanation: 'CO₂ from fossil fuels drives modern warming.'
      },
      {
        q: 'Converting atmospheric N₂ into ammonia is:',
        options: ['Nitrogen fixation', 'Photosynthesis', 'Transpiration', 'Eutrophication'],
        answer: 0,
        explanation: 'Nitrogen fixation converts N₂ into reactive nitrogen like ammonia.'
      },
      {
        q: 'Which is a non-renewable energy source?',
        options: ['Natural Gas', 'Geothermal', 'Solar Photovoltaic', 'Offshore Wind'],
        answer: 0,
        explanation: 'Natural gas is a fossil fuel (non-renewable).'
      },
      {
        q: 'What is biodiversity?',
        options: ['Variety of life across genes, species, and ecosystems', 'Tree count only', 'Soil density', 'Humidity'],
        answer: 0,
        explanation: 'Biodiversity spans genes, species, and ecosystems.'
      },
      {
        q: 'Excess nutrient runoff causing algal blooms in lakes is:',
        options: ['Eutrophication', 'Desalination', 'Sublimation', 'Desertification'],
        answer: 0,
        explanation: 'Nutrient enrichment causing excess algal growth is eutrophication.'
      },
      {
        q: 'Natural gas is:',
        options: ['Non-renewable', 'Renewable solar', 'Wind power', 'Hydroelectric'],
        answer: 0,
        explanation: 'Natural gas is non-renewable.'
      },
      {
        q: 'Nitrogen fixation turns N₂ into:',
        options: ['Ammonia / usable nitrogen compounds', 'Pure gold', 'Glass', 'Salt'],
        answer: 0,
        explanation: 'Nitrogen fixation makes atmospheric nitrogen biologically usable.'
      },
      {
        q: 'Biodiversity includes:',
        options: ['Genes, species, and ecosystems', 'Only rocks', 'Only clouds', 'Only metals'],
        answer: 0,
        explanation: 'All three levels of biological diversity.'
      },
      {
        q: 'Eutrophication is triggered by:',
        options: ['Excess nutrients (like nitrogen and phosphorus)', 'Zero water', 'Subzero stars', 'High voltage'],
        answer: 0,
        explanation: 'Excess nutrients fuel algal blooms and eutrophication.'
      },
      {
        q: 'Main greenhouse gas noted here:',
        options: ['Carbon Dioxide (CO₂)', 'Argon', 'Neon', 'Helium'],
        answer: 0,
        explanation: 'Carbon dioxide (CO₂).'
      }
    ],
    extraExamItems: [
      {
        q: 'Non-renewable energy among these:',
        options: ['Natural Gas', 'Solar', 'Wind', 'Geothermal'],
        answer: 0,
        explanation: 'Natural gas is non-renewable.'
      },
      {
        q: 'Eutrophication is:',
        options: ['Excess nutrient enrichment leading to algal blooms', 'Evaporation of ice', 'Splitting atoms', 'Recording audio'],
        answer: 0,
        explanation: 'Eutrophication.'
      },
      {
        q: 'Nitrogen fixation converts N₂ into:',
        options: ['Ammonia', 'Diamond', 'Ozone', 'Sand'],
        answer: 0,
        explanation: 'Ammonia.'
      },
      {
        q: 'Biodiversity means:',
        options: ['Variety of life across genes, species, and ecosystems', 'Single crop field', 'Empty desert', 'Dry soil'],
        answer: 0,
        explanation: 'Variety of life across levels.'
      },
      {
        q: 'CO₂ is a key driver of:',
        options: ['Modern global warming', 'Tidal locking', 'Sound waves', 'Magnetic poles'],
        answer: 0,
        explanation: 'Global warming.'
      }
    ]
  },
  {
    id: 'health-medicine',
    title: 'Health & Human Anatomy',
    category: 'STEM',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-red-600 to-rose-700',
    badgeBg: 'bg-red-50 text-red-700 border-red-200',
    description: 'Alveoli gas exchange, B cells and antibodies, insulin from pancreas, carbohydrates, and skin.',
    lessons: [
      {
        title: 'Lungs, Pancreas & Skin',
        content: 'Gas exchange in lungs occurs in alveoli. The pancreas produces insulin. Skin is the body’s largest organ.'
      },
      {
        title: 'Adaptive Immunity & Energy Nutrients',
        content: 'B lymphocytes produce antibodies. Carbohydrates serve as a primary rapid energy source.'
      }
    ],
    studyBank: [
      {
        q: 'Where does gas exchange occur in the human lungs?',
        options: ['Alveoli', 'Trachea', 'Bronchi', 'Epiglottis'],
        answer: 0,
        explanation: 'Alveoli are the site of oxygen/carbon dioxide gas exchange.'
      },
      {
        q: 'Which white blood cells produce antibodies?',
        options: ['B lymphocytes (B cells)', 'Red blood cells', 'Platelets', 'Osteocytes'],
        answer: 0,
        explanation: 'B cells produce antibodies.'
      },
      {
        q: 'Which organ produces insulin?',
        options: ['Pancreas', 'Liver', 'Spleen', 'Gallbladder'],
        answer: 0,
        explanation: 'The pancreas produces insulin.'
      },
      {
        q: 'Primary rapid energy macronutrient:',
        options: ['Carbohydrates', 'Vitamins', 'Minerals', 'Water'],
        answer: 0,
        explanation: 'Carbohydrates provide rapid energy.'
      },
      {
        q: 'Largest organ of the human body:',
        options: ['Skin', 'Liver', 'Brain', 'Small Intestine'],
        answer: 0,
        explanation: 'Skin is the body’s largest organ.'
      },
      {
        q: 'Insulin is secreted by the:',
        options: ['Pancreas', 'Lung', 'Femur', 'Cornea'],
        answer: 0,
        explanation: 'Pancreas.'
      },
      {
        q: 'Antibodies are produced by:',
        options: ['B lymphocytes', 'Platelets', 'Enamel', 'Tendons'],
        answer: 0,
        explanation: 'B lymphocytes.'
      },
      {
        q: 'Alveoli are structures in the:',
        options: ['Lungs', 'Stomach', 'Kidneys', 'Heart valves'],
        answer: 0,
        explanation: 'Lungs.'
      },
      {
        q: 'Carbohydrates supply:',
        options: ['Rapid energy', 'Iron ore', 'Sound waves', 'Sunlight'],
        answer: 0,
        explanation: 'Rapid energy.'
      },
      {
        q: 'Largest human organ:',
        options: ['Skin', 'Tongue', 'Ear', 'Nail'],
        answer: 0,
        explanation: 'Skin.'
      }
    ],
    extraExamItems: [
      {
        q: 'Pancreas produces:',
        options: ['Insulin', 'Chlorophyll', 'Keratin', 'Melanin'],
        answer: 0,
        explanation: 'Insulin.'
      },
      {
        q: 'Alveoli perform:',
        options: ['Gas exchange', 'Bone growth', 'Hair color', 'Vision'],
        answer: 0,
        explanation: 'Gas exchange.'
      },
      {
        q: 'B cells produce:',
        options: ['Antibodies', 'Starch', 'Salt', 'Marble'],
        answer: 0,
        explanation: 'Antibodies.'
      },
      {
        q: 'Largest human organ is:',
        options: ['Skin', 'Heart', 'Liver', 'Brain'],
        answer: 0,
        explanation: 'Skin.'
      },
      {
        q: 'Rapid energy source among these:',
        options: ['Carbohydrates', 'Water', 'Minerals', 'Vitamins'],
        answer: 0,
        explanation: 'Carbohydrates.'
      }
    ]
  },
  {
    id: 'law-jurisprudence',
    title: 'Law & Jurisprudence',
    category: 'Professional',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-zinc-700 to-slate-800',
    badgeBg: 'bg-zinc-100 text-zinc-800 border-zinc-300',
    description: 'Contract consideration, criminal proof standard, copyright, torts, and stare decisis.',
    lessons: [
      {
        title: 'Contracts, Torts & Copyright',
        content: 'Contracts require consideration (exchange of value). Torts are civil wrongs. Copyright protects original creative works.'
      },
      {
        title: 'Criminal Proof & Precedent',
        content: 'Criminal trials require proof beyond a reasonable doubt. Stare decisis means standing by decided cases (precedent).'
      }
    ],
    studyBank: [
      {
        q: 'What is "consideration" in contract law?',
        options: ['Exchange of value', 'Jurisdiction', 'Subpoena', 'Arbitration'],
        answer: 0,
        explanation: 'Consideration is the exchange of value in a contract.'
      },
      {
        q: 'Standard of proof in a criminal trial:',
        options: ['Beyond a reasonable doubt', 'Preponderance of evidence', 'Reasonable suspicion', 'Probable cause'],
        answer: 0,
        explanation: 'Criminal guilt must be proved beyond a reasonable doubt.'
      },
      {
        q: 'Which IP protects original creative/literary/software works?',
        options: ['Copyright', 'Trademark', 'Utility Patent', 'Trade Secret'],
        answer: 0,
        explanation: 'Copyright protects original creative expression.'
      },
      {
        q: 'A civil wrong causing harm/liability is a:',
        options: ['Tort', 'Felony', 'Statute', 'Indictment'],
        answer: 0,
        explanation: 'A tort is a civil wrong.'
      },
      {
        q: 'What does "stare decisis" mean?',
        options: ['Following judicial precedent', 'Mens rea', 'Caveat emptor', 'Pro bono'],
        answer: 0,
        explanation: 'Stare decisis refers to following precedent.'
      },
      {
        q: 'Exchange of value in a contract is:',
        options: ['Consideration', 'Pardon', 'Veto', 'Quorum'],
        answer: 0,
        explanation: 'Consideration.'
      },
      {
        q: 'Criminal standard of proof is:',
        options: ['Beyond a reasonable doubt', 'Guesswork', 'Coin flip', 'Hearsay'],
        answer: 0,
        explanation: 'Beyond a reasonable doubt.'
      },
      {
        q: 'Original creative works are protected by:',
        options: ['Copyright', 'Barcode', 'License plate', 'Receipt'],
        answer: 0,
        explanation: 'Copyright.'
      },
      {
        q: 'Civil wrong causing actionable harm:',
        options: ['Tort', 'Equation', 'Planet', 'Alloy'],
        answer: 0,
        explanation: 'Tort.'
      },
      {
        q: 'Standing by decided cases is:',
        options: ['Stare decisis', 'Osmosis', 'Mitosis', 'Catalysis'],
        answer: 0,
        explanation: 'Stare decisis.'
      }
    ],
    extraExamItems: [
      {
        q: 'Stare decisis means:',
        options: ['Standing by precedent', 'Ignoring courts', 'Printing money', 'Voting once'],
        answer: 0,
        explanation: 'Following precedent.'
      },
      {
        q: 'Criminal proof standard:',
        options: ['Beyond a reasonable doubt', '50.1% only', 'Rumors', 'Opinion'],
        answer: 0,
        explanation: 'Beyond a reasonable doubt.'
      },
      {
        q: 'Copyright protects:',
        options: ['Original creative works', 'Rivers', 'Mountains', 'Tides'],
        answer: 0,
        explanation: 'Original creative works.'
      },
      {
        q: 'Contract consideration is:',
        options: ['Exchange of value', 'Silence', 'Weather', 'Distance'],
        answer: 0,
        explanation: 'Exchange of value.'
      },
      {
        q: 'A tort is a:',
        options: ['Civil wrong', 'Star', 'Prime number', 'Verb'],
        answer: 0,
        explanation: 'Civil wrong.'
      }
    ]
  },
  {
    id: 'astronomy',
    title: 'Astronomy & Astrophysics',
    category: 'STEM',
    level: 'Core & Advanced',
    duration: '30 Mins',
    color: 'from-indigo-800 to-violet-900',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    description: 'Hydrogen fusion in stars, light-years as distance, Jupiter’s mass, galactic redshift, and event horizons.',
    lessons: [
      {
        title: 'Stars, Fusion & Black Holes',
        content: 'Main-sequence stars fuse hydrogen into helium. A black hole’s event horizon is the boundary where escape velocity exceeds light speed.'
      },
      {
        title: 'Light-Years, Jupiter & Redshift',
        content: 'A light-year measures distance. Jupiter has the largest mass in our solar system. Galactic redshift supports an expanding universe.'
      }
    ],
    studyBank: [
      {
        q: 'What powers main-sequence stars?',
        options: ['Nuclear fusion of hydrogen into helium', 'Nuclear fission of uranium', 'Simple burning', 'Friction alone'],
        answer: 0,
        explanation: 'Hydrogen fuses into helium in main-sequence stars.'
      },
      {
        q: 'What does a light-year measure?',
        options: ['Distance', 'Time', 'Luminosity', 'Mass'],
        answer: 0,
        explanation: 'A light-year is a unit of distance.'
      },
      {
        q: 'Which solar system planet has the largest mass?',
        options: ['Jupiter', 'Saturn', 'Neptune', 'Earth'],
        answer: 0,
        explanation: 'Jupiter is the most massive planet in our solar system.'
      },
      {
        q: 'What observation supported an expanding universe?',
        options: ['Redshift of distant galaxies', 'Solar eclipses', 'Lunar phases', 'Asteroids'],
        answer: 0,
        explanation: 'Galactic redshift supports cosmic expansion.'
      },
      {
        q: 'Boundary around a black hole beyond which nothing escapes:',
        options: ['Event Horizon', 'Corona', 'Photosphere', 'Kuiper Belt'],
        answer: 0,
        explanation: 'The event horizon.'
      },
      {
        q: 'Distance light travels in one year is a:',
        options: ['Light-year', 'Kilogram', 'Volt', 'Decibel'],
        answer: 0,
        explanation: 'Light-year measures distance.'
      },
      {
        q: 'Most massive planet in our solar system:',
        options: ['Jupiter', 'Mars', 'Venus', 'Mercury'],
        answer: 0,
        explanation: 'Jupiter.'
      },
      {
        q: 'Main-sequence fusion converts:',
        options: ['Hydrogen into helium', 'Gold into lead', 'Water into salt', 'Ice into iron'],
        answer: 0,
        explanation: 'Hydrogen into helium.'
      },
      {
        q: 'Black hole boundary:',
        options: ['Event horizon', 'Equator', 'Ozone', 'Troposphere'],
        answer: 0,
        explanation: 'Event horizon.'
      },
      {
        q: 'Galactic redshift is linked to:',
        options: ['Expanding universe', 'Flat glass', 'Sound echo', 'Magnetism'],
        answer: 0,
        explanation: 'Expanding universe.'
      }
    ],
    extraExamItems: [
      {
        q: 'Light-year is a measure of:',
        options: ['Distance', 'Time', 'Weight', 'Speed'],
        answer: 0,
        explanation: 'Distance.'
      },
      {
        q: 'Largest mass planet in our solar system:',
        options: ['Jupiter', 'Earth', 'Mars', 'Pluto'],
        answer: 0,
        explanation: 'Jupiter.'
      },
      {
        q: 'Event horizon belongs to a:',
        options: ['Black hole', 'Comet', 'Rainbow', 'Cloud'],
        answer: 0,
        explanation: 'Black hole.'
      },
      {
        q: 'Stars fuse:',
        options: ['Hydrogen into helium', 'Lead into silver', 'Salt into sugar', 'Air into stone'],
        answer: 0,
        explanation: 'Hydrogen into helium.'
      },
      {
        q: 'Redshift of distant galaxies supports:',
        options: ['Expanding universe', 'Still air', 'Flat Earth', 'Zero gravity'],
        answer: 0,
        explanation: 'Expanding universe.'
      }
    ]
  },
  {
    id: 'french-language',
    title: 'French Language',
    category: 'Languages',
    level: 'Core',
    duration: '30 Mins',
    color: 'from-blue-500 to-rose-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Être ("Nous sommes"), feminine article "La", "Bibliothèque", "J’ai vingt ans", and "De rien".',
    lessons: [
      {
        title: 'Être, Avoir & Age',
        content: '"Nous sommes" means "We are" (être). French uses avoir for age: "J’ai vingt ans" means "I am twenty years old."'
      },
      {
        title: 'Articles & Common Expressions',
        content: '"La" is a feminine singular definite article. "Bibliothèque" means library. "De rien" means "You’re welcome."'
      }
    ],
    studyBank: [
      {
        q: 'How do you say "We are" with être?',
        options: ['Nous sommes', 'Nous avons', 'Vous êtes', 'Ils sont'],
        answer: 0,
        explanation: '"Nous sommes" means we are.'
      },
      {
        q: 'Feminine singular definite article before a consonant:',
        options: ['La', 'Le', 'Les', 'Un'],
        answer: 0,
        explanation: '"La" is feminine singular.'
      },
      {
        q: 'What does "Bibliothèque" mean?',
        options: ['Library', 'Bookstore', 'Museum', 'University'],
        answer: 0,
        explanation: 'Bibliothèque = library.'
      },
      {
        q: 'Translate: "J’ai vingt ans."',
        options: ['I am twenty years old.', 'I have twenty books.', 'It is twenty o’clock.', 'I want twenty apples.'],
        answer: 0,
        explanation: 'Literally "I have twenty years" = I am twenty years old.'
      },
      {
        q: 'Phrase for "You’re welcome":',
        options: ['De rien', 'Au revoir', 'Bonne nuit', 'Excusez-moi'],
        answer: 0,
        explanation: '"De rien" means you’re welcome.'
      },
      {
        q: '"Nous sommes" translates to:',
        options: ['We are', 'They are', 'I am', 'You are'],
        answer: 0,
        explanation: 'We are.'
      },
      {
        q: '"Bibliothèque" in English is:',
        options: ['Library', 'Kitchen', 'Garden', 'Train'],
        answer: 0,
        explanation: 'Library.'
      },
      {
        q: '"De rien" in English is:',
        options: ['You’re welcome', 'Good morning', 'Goodbye', 'Please'],
        answer: 0,
        explanation: 'You’re welcome.'
      },
      {
        q: '"J’ai vingt ans" expresses:',
        options: ['Age (twenty years old)', 'Weather', 'Color', 'Speed'],
        answer: 0,
        explanation: 'Age.'
      },
      {
        q: 'Feminine singular definite article:',
        options: ['La', 'Ils', 'Nous', 'Vous'],
        answer: 0,
        explanation: 'La.'
      }
    ],
    extraExamItems: [
      {
        q: '"Nous sommes" means:',
        options: ['We are', 'We have', 'They have', 'She is'],
        answer: 0,
        explanation: 'We are.'
      },
      {
        q: '"Bibliothèque" means:',
        options: ['Library', 'Bakery', 'Bank', 'Park'],
        answer: 0,
        explanation: 'Library.'
      },
      {
        q: '"De rien" means:',
        options: ['You’re welcome', 'Hello', 'Sorry', 'Monday'],
        answer: 0,
        explanation: 'You’re welcome.'
      },
      {
        q: '"J’ai vingt ans" means:',
        options: ['I am twenty years old', 'I have two cars', 'It is raining', 'See you later'],
        answer: 0,
        explanation: 'I am twenty years old.'
      },
      {
        q: 'Feminine singular article:',
        options: ['La', 'Le', 'Les', 'Des'],
        answer: 0,
        explanation: 'La.'
      }
    ]
  },
  {
    id: 'critical-thinking',
    title: 'Quantitative & Critical Reasoning',
    category: 'Aptitude',
    level: 'Exam Prep',
    duration: '30 Mins',
    color: 'from-emerald-700 to-cyan-800',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    description: 'Sequences, set deduction, percentage discounts, parallel rates, and ratio proportions.',
    lessons: [
      {
        title: 'Sequences & Logic',
        content: 'In 2, 6, 18, 54..., each term multiplies by 3. If all A are B, some B are A.'
      },
      {
        title: 'Percentages, Rates & Ratios',
        content: '25% off $800 is $600. 5 machines taking 5 min for 5 widgets means each takes 5 min per widget. Ratio 3:5 out of 40 gives 25 for the 5-part group.'
      }
    ],
    studyBank: [
      {
        q: 'Next number in 2, 6, 18, 54, ...',
        options: ['162', '108', '72', '216'],
        answer: 0,
        explanation: '54 × 3 = 162.'
      },
      {
        q: 'If all engineers are problem-solvers and some problem-solvers are musicians, what must be true?',
        options: ['Some problem-solvers are engineers', 'All musicians are engineers', 'No engineers are musicians', 'All problem-solvers are musicians'],
        answer: 0,
        explanation: 'All engineers are in problem-solvers, so some problem-solvers are engineers.'
      },
      {
        q: '$800 discounted by 25% equals:',
        options: ['$600', '$650', '$775', '$550'],
        answer: 0,
        explanation: '25% of $800 is $200; $800 - $200 = $600.'
      },
      {
        q: '5 machines make 5 widgets in 5 minutes; 100 machines make 100 widgets in:',
        options: ['5 minutes', '100 minutes', '1 minute', '20 minutes'],
        answer: 0,
        explanation: 'Each machine takes 5 minutes per widget, so 100 work in parallel in 5 minutes.'
      },
      {
        q: 'Boys:girls = 3:5 out of 40 students. How many girls?',
        options: ['25', '15', '24', '30'],
        answer: 0,
        explanation: '3 + 5 = 8 parts; 40 / 8 = 5 per part; girls = 5 × 5 = 25.'
      },
      {
        q: 'Multiplier in sequence 2, 6, 18, 54 is:',
        options: ['×3', '+4', '÷2', '-3'],
        answer: 0,
        explanation: 'Multiply by 3 each step.'
      },
      {
        q: '25% of $800 is:',
        options: ['$200', '$80', '$400', '$25'],
        answer: 0,
        explanation: '0.25 × 800 = $200.'
      },
      {
        q: 'Sum of parts in a 3:5 ratio is:',
        options: ['8', '15', '2', '35'],
        answer: 0,
        explanation: '3 + 5 = 8.'
      },
      {
        q: 'If all X are Y, then:',
        options: ['Some Y are X', 'All Y are X', 'No X are Y', 'X = 0'],
        answer: 0,
        explanation: 'Inclusion of all X in Y implies some Y are X.'
      },
      {
        q: 'Discounted price of $800 after 25% off is:',
        options: ['$600', '$200', '$825', '$1000'],
        answer: 0,
        explanation: '$800 - $200 = $600.'
      }
    ],
    extraExamItems: [
      {
        q: '2, 6, 18, 54, next term:',
        options: ['162', '60', '108', '81'],
        answer: 0,
        explanation: '54 × 3 = 162.'
      },
      {
        q: '$800 minus 25%:',
        options: ['$600', '$700', '$500', '$640'],
        answer: 0,
        explanation: '$800 - $200 = $600.'
      },
      {
        q: 'Ratio 3:5 of 40 has 5-part share equal to:',
        options: ['25', '15', '8', '40'],
        answer: 0,
        explanation: '5 × (40/8) = 25.'
      },
      {
        q: '5 machines, 5 widgets, 5 mins → 100 machines, 100 widgets:',
        options: ['5 minutes', '100 minutes', '500 minutes', '10 minutes'],
        answer: 0,
        explanation: '5 minutes.'
      },
      {
        q: 'All A are B implies:',
        options: ['Some B are A', 'All B are A', 'No B are A', 'A is empty'],
        answer: 0,
        explanation: 'Some B are A.'
      }
    ]
  }
];

const SUBJECTS_CATALOG = RAW_SUBJECTS.map(buildSubjectCurriculum);

const ONLINE_STALE_MS = 2 * 60 * 1000; // 2 minutes without heartbeat counts as offline

function isStudentCurrentlyOnline(row, livePresenceIds) {
  if (!row) return false;
  if (livePresenceIds.has(row.user_id)) return true;
  if (!row.is_online) return false;
  if (!row.last_seen_at) return false;
  return Date.now() - new Date(row.last_seen_at).getTime() <= ONLINE_STALE_MS;
}

function formatLastSeen(isoString, isOnline) {
  if (isOnline) return 'Online now';
  if (!isoString) return 'Offline';
  const diffMs = Math.max(0, Date.now() - new Date(isoString).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Last seen just now';
  if (mins < 60) return `Last seen ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Last seen ${hrs}h ago`;
  return `Last seen on ${new Date(isoString).toLocaleDateString()}`;
}

function formatMessageTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatFullSentStamp(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })}`;
}

// Safe Math Expression Evaluator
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

// Universal & Platform-Grounded Academic Tutor Engine
function generateAcademicResponse(prompt, activeSubject) {
  const trimmed = prompt.trim();
  const q = trimmed.toLowerCase();

  // 1. Universal question: "what is english" / "whats english"
  if (
    /^(what is|define|explain|tell me about)\s+(the\s+)?english(\s+language)?\??$/i.test(trimmed) ||
    q.includes('what is english') ||
    q.includes('whats english')
  ) {
    return (
      `**What is English?**\n\n` +
      `• **Definition**: **English** is a West Germanic language within the Indo-European language family that originated in early medieval Britain and is now spoken worldwide as a first, second, and foreign language.\n` +
      `• **Global Role**: It functions widely as an international *lingua franca* across global business, science, academia, aviation, diplomacy, and digital communication.\n` +
      `• **Grammar & Writing**: Written in the 26-letter Latin alphabet, standard English typically uses **Subject–Verb–Object (SVO)** word order and draws vocabulary from Germanic roots alongside heavy lexical influence from French, Latin, and Greek.\n` +
      `• **Four Core Pillars**: Proficiency spans **reading**, **writing**, **speaking**, and **listening**.\n\n` +
      `You can also open **English Language & Literature** in Hamak Global to review rhetoric, figurative devices, and grammar or take the 30-question exam.`
    );
  }

  // 2. Simple Interest calculation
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
      `• Working: $\\frac{${p} \\times ${r} \\times ${t}}{100} = \\mathbf{${Number(si.toFixed(4))}}$\n` +
      `• Total Amount ($P + SI$): **${Number(total.toFixed(4))}**`
    );
  }

  // 3. Percentage of a number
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

  // 4. Direct arithmetic / math expression evaluation
  const mathCandidate = q.replace(/^(what is|calculate|solve|evaluate|find)\s+/i, '').trim();
  const evaluated = evaluateMathExpression(mathCandidate);
  if (evaluated !== null) {
    return (
      `**Calculation Result:**\n` +
      `• Expression: \`${mathCandidate}\`\n` +
      `• Exact Answer: **${evaluated}**`
    );
  }

  // 5. Match against study/exam questions across subjects
  for (const subj of SUBJECTS_CATALOG) {
    for (const item of subj.studyQuestions) {
      const qWords = item.q
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const overlap = qWords.filter((w) => q.includes(w)).length;
      if (overlap >= 3 || (qWords.length > 0 && overlap / qWords.length >= 0.65)) {
        const correctOpt = item.options[item.answer];
        return (
          `**${subj.title} — Study & Exam Answer:**\n` +
          `• **Question:** ${item.q}\n` +
          `• **Correct Answer:** **${correctOpt}**\n` +
          `• **Explanation:** ${item.explanation}`
        );
      }
    }
  }

  // 6. Platform exam & study rules
  if (q.includes('how many') && (q.includes('question') || q.includes('exam') || q.includes('study'))) {
    return (
      `Each of the **${SUBJECTS_CATALOG.length} subjects** on **Hamak Global** includes:\n` +
      `• **10 Study Questions** (with instant answer & explanation toggles) for active learning\n` +
      `• **30 Examination Questions** derived directly from the platform's lessons and study materials\n` +
      `• Score **70% or higher** on the exam to earn your printable certificate.`
    );
  }

  // 7. Subject-specific lookup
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
      `**${matchedSubject.title}** (${matchedSubject.category} • ${matchedSubject.studyQuestions.length} Study Qs • ${matchedSubject.questions.length} Exam Qs):\n\n` +
      `${lessonSummary}`
    );
  }

  // 8. Cross-subject concept search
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
      `You're currently in **${activeSubject.title}** (${activeSubject.studyQuestions.length} study questions and ${activeSubject.questions.length} exam questions). Ask a specific question about this topic, another subject, or a calculation.`
    );
  }

  return (
    `Ask me general academic definitions (such as *"what is english"*), subject concepts across all **${SUBJECTS_CATALOG.length} subjects**, exam questions, percentages, simple interest, or math calculations.`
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

  // Study Questions Reveal State
  const [revealedStudyQs, setRevealedStudyQs] = useState({});
  const [selectedStudyChoices, setSelectedStudyChoices] = useState({});

  // Exam State (30 Questions)
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(2100);

  // Real Registered Students, Live Presence, Real Messages & Real Notifications State (NO DEMO DATA)
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [livePresenceIds, setLivePresenceIds] = useState(() => new Set());
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [selectedPeerId, setSelectedPeerId] = useState(null);
  const [peerFilter, setPeerFilter] = useState('all'); // 'all' | 'online'
  const [peerSearch, setPeerSearch] = useState('');
  const [messages, setMessages] = useState([]); // Real rows from public.student_messages
  const [peerMessageInput, setPeerMessageInput] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [chatError, setChatError] = useState('');
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const [, setClockTick] = useState(0);
  const peerChatEndRef = useRef(null);

  // AI Tutor State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'ai',
      text: `Welcome to **Hamak Global**! Ask me universal academic questions (like *"what is english"*), subject concepts across all ${SUBJECTS_CATALOG.length} subjects, or math/percentage/interest problems.`
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const chatEndRef = useRef(null);

  const displayName = studentName || (user?.email ? user.email.split('@')[0] : 'Distinguished Student');

  // Periodic 30s tick so relative "Last seen Xm ago" timestamps stay fresh
  useEffect(() => {
    const interval = setInterval(() => setClockTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  // Upsert current authenticated user's online / offline presence in `student_presence`
  const syncMyPresence = useCallback(async (authUser, nameOverride, onlineFlag) => {
    if (!authUser) return;
    const resolvedName =
      (nameOverride || authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Student').trim();
    const nowIso = new Date().toISOString();

    try {
      await cloudClient.from('student_presence').upsert(
        {
          user_id: authUser.id,
          display_name: resolvedName,
          is_online: onlineFlag,
          last_seen_at: nowIso,
          updated_at: nowIso
        },
        { onConflict: 'user_id' }
      );
    } catch {
      // Ignore network hiccup; next heartbeat retries
    }
  }, []);

  // Load all real registered students (excluding self) from `student_presence`
  const fetchRegisteredStudents = useCallback(async (myUserId) => {
    if (!myUserId) {
      setRegisteredStudents([]);
      return;
    }
    setLoadingDirectory(true);
    try {
      const { data, error } = await cloudClient
        .from('student_presence')
        .select('user_id, display_name, is_online, last_seen_at, updated_at')
        .neq('user_id', myUserId)
        .order('last_seen_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        setRegisteredStudents(data);
        setSelectedPeerId((prev) => {
          if (prev && data.some((s) => s.user_id === prev)) return prev;
          return data.length > 0 ? data[0].user_id : null;
        });
      }
    } finally {
      setLoadingDirectory(false);
    }
  }, []);

  // Load real direct messages involving the signed-in user from `student_messages`
  const fetchUserMessages = useCallback(async (myUserId) => {
    if (!myUserId) {
      setMessages([]);
      return;
    }
    try {
      const { data, error } = await cloudClient
        .from('student_messages')
        .select('id, sender_id, recipient_id, body, sent_at, read_at')
        .or(`sender_id.eq.${myUserId},recipient_id.eq.${myUserId}`)
        .order('sent_at', { ascending: true });

      if (!error && Array.isArray(data)) {
        setMessages(data);
      }
    } catch {
      // Ignore transient fetch errors
    }
  }, []);

  // Mark incoming messages from a specific peer as read in `student_messages`
  const markThreadAsRead = useCallback(async (myUserId, peerId) => {
    if (!myUserId || !peerId) return;
    const nowIso = new Date().toISOString();

    setMessages((prev) =>
      prev.map((m) =>
        m.sender_id === peerId && m.recipient_id === myUserId && !m.read_at
          ? { ...m, read_at: nowIso }
          : m
      )
    );

    try {
      await cloudClient
        .from('student_messages')
        .update({ read_at: nowIso })
        .eq('sender_id', peerId)
        .eq('recipient_id', myUserId)
        .is('read_at', null);
    } catch {
      // Ignore
    }
  }, []);

  // Initialize Auth Session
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
          await syncMyPresence(currentUser, metaName, true);
          await Promise.all([
            fetchRegisteredStudents(currentUser.id),
            fetchUserMessages(currentUser.id)
          ]);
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
        await syncMyPresence(session.user, metaName, true);
        await Promise.all([
          fetchRegisteredStudents(session.user.id),
          fetchUserMessages(session.user.id)
        ]);
      } else {
        setUser(null);
        setStudentName('');
        setRegisteredStudents([]);
        setMessages([]);
        setSelectedPeerId(null);
        setLivePresenceIds(new Set());
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [syncMyPresence, fetchRegisteredStudents, fetchUserMessages]);

  // Heartbeat & Tab-Close / Visibility Offline Tracking for Real Registered Users
  useEffect(() => {
    if (!user) return;

    const heartbeat = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncMyPresence(user, studentName, true);
      }
    }, 25000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        syncMyPresence(user, studentName, false);
      } else {
        syncMyPresence(user, studentName, true);
      }
    };

    const handleBeforeUnload = () => {
      syncMyPresence(user, studentName, false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user, studentName, syncMyPresence]);

  // Realtime Postgres + Presence Subscription for Real Users, Last Seen & Incoming Messages
  useEffect(() => {
    if (!user) return;

    const channel = cloudClient
      .channel('hamak-live-students', {
        config: { presence: { key: user.id } }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setLivePresenceIds(new Set(Object.keys(state)));
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'student_presence' },
        (payload) => {
          const row = payload.new;
          if (!row || row.user_id === user.id) return;
          setRegisteredStudents((prev) => {
            const exists = prev.some((s) => s.user_id === row.user_id);
            if (exists) {
              return prev.map((s) => (s.user_id === row.user_id ? row : s));
            }
            return [row, ...prev];
          });
          setSelectedPeerId((prev) => prev || row.user_id);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'student_messages' },
        (payload) => {
          const msg = payload.new;
          if (!msg) return;
          if (msg.sender_id !== user.id && msg.recipient_id !== user.id) return;

          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, msg];
          });

          // If incoming message and we are currently viewing this peer thread, mark read immediately
          if (msg.recipient_id === user.id && activeTab === 'chat' && selectedPeerId === msg.sender_id) {
            markThreadAsRead(user.id, msg.sender_id);
          } else if (
            msg.recipient_id === user.id &&
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted' &&
            document.visibilityState !== 'visible'
          ) {
            new Notification('New Message on Hamak Global', { body: msg.body });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'student_messages' },
        (payload) => {
          const updated = payload.new;
          if (!updated) return;
          setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            display_name: displayName,
            online_at: new Date().toISOString()
          });
        }
      });

    return () => {
      cloudClient.removeChannel(channel);
    };
  }, [user, displayName, activeTab, selectedPeerId, markThreadAsRead]);

  // Mark incoming messages read when opening a chat thread
  useEffect(() => {
    if (user && activeTab === 'chat' && selectedPeerId) {
      const hasUnread = messages.some(
        (m) => m.sender_id === selectedPeerId && m.recipient_id === user.id && !m.read_at
      );
      if (hasUnread) {
        markThreadAsRead(user.id, selectedPeerId);
      }
    }
  }, [user, activeTab, selectedPeerId, messages, markThreadAsRead]);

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

  useEffect(() => {
    peerChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedPeerId, activeTab]);

  // Derived Real Student Directory, Online Counts & Real Unread Notifications
  const studentLookup = useMemo(() => {
    const map = {};
    registeredStudents.forEach((s) => {
      map[s.user_id] = s;
    });
    return map;
  }, [registeredStudents]);

  const onlineStudentsCount = useMemo(
    () => registeredStudents.filter((s) => isStudentCurrentlyOnline(s, livePresenceIds)).length,
    [registeredStudents, livePresenceIds]
  );

  const visibleStudents = useMemo(() => {
    return registeredStudents.filter((s) => {
      const online = isStudentCurrentlyOnline(s, livePresenceIds);
      if (peerFilter === 'online' && !online) return false;
      if (peerSearch.trim()) {
        const name = (s.display_name || '').toLowerCase();
        if (!name.includes(peerSearch.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [registeredStudents, livePresenceIds, peerFilter, peerSearch]);

  const activePeer = useMemo(
    () => registeredStudents.find((s) => s.user_id === selectedPeerId) || null,
    [registeredStudents, selectedPeerId]
  );

  const activePeerMessages = useMemo(() => {
    if (!user || !activePeer) return [];
    return messages.filter(
      (m) =>
        (m.sender_id === user.id && m.recipient_id === activePeer.user_id) ||
        (m.sender_id === activePeer.user_id && m.recipient_id === user.id)
    );
  }, [messages, user, activePeer]);

  // Real incoming notifications derived strictly from incoming `student_messages`
  const incomingNotifications = useMemo(() => {
    if (!user) return [];
    return messages
      .filter((m) => m.recipient_id === user.id)
      .slice()
      .sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime())
      .slice(0, 25);
  }, [messages, user]);

  const unreadNotificationsCount = useMemo(
    () => incomingNotifications.filter((m) => !m.read_at).length,
    [incomingNotifications]
  );

  const handleMarkAllNotificationsRead = async () => {
    if (!user) return;
    const nowIso = new Date().toISOString();
    setMessages((prev) =>
      prev.map((m) => (m.recipient_id === user.id && !m.read_at ? { ...m, read_at: nowIso } : m))
    );
    try {
      await cloudClient
        .from('student_messages')
        .update({ read_at: nowIso })
        .eq('recipient_id', user.id)
        .is('read_at', null);
    } catch {
      // Ignore
    }
  };

  const handleSendPeerMessage = async (e) => {
    e.preventDefault();
    setChatError('');
    if (!user) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }
    const trimmed = peerMessageInput.trim();
    if (!trimmed || !activePeer || sendingMessage) return;

    setSendingMessage(true);
    setPeerMessageInput('');

    try {
      const { data, error } = await cloudClient
        .from('student_messages')
        .insert({
          sender_id: user.id,
          recipient_id: activePeer.user_id,
          body: trimmed
        })
        .select('id, sender_id, recipient_id, body, sent_at, read_at')
        .single();

      if (error) {
        setChatError(error.message || 'Could not send message.');
        setPeerMessageInput(trimmed);
      } else if (data) {
        setMessages((prev) => (prev.some((m) => m.id === data.id) ? prev : [...prev, data]));
        await syncMyPresence(user, studentName, true);
      }
    } catch {
      setChatError('Network error while sending message.');
      setPeerMessageInput(trimmed);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        if (!authFullName.trim()) {
          setAuthError('Please enter your full name for your certificates and student profile.');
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
          await syncMyPresence(data.user, authFullName.trim(), true);
          await fetchRegisteredStudents(data.user.id);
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
          await syncMyPresence(data.user, name, true);
          await Promise.all([
            fetchRegisteredStudents(data.user.id),
            fetchUserMessages(data.user.id)
          ]);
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
    if (user) {
      await syncMyPresence(user, studentName, false);
    }
    await cloudClient.auth.signOut();
    setUser(null);
    setStudentName('');
    setProgress({});
    setRegisteredStudents([]);
    setMessages([]);
    setSelectedPeerId(null);
    setLivePresenceIds(new Set());
  };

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

  const completedCount = Object.values(progress).filter((p) => p.passed).length;
  const certificatesList = useMemo(() => {
    return SUBJECTS_CATALOG.filter((s) => progress[s.id]?.passed).map((s) => ({
      subject: s,
      record: progress[s.id]
    }));
  }, [progress]);

  const openSubject = (subject, initialMode = 'notes') => {
    setActiveSubject(subject);
    setStudyMode(initialMode);
    setRevealedStudyQs({});
    setSelectedStudyChoices({});
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setExamResult(null);
    setTimeLeft(2100);
    setActiveTab('study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStudyChoice = (qIdx, optIdx) => {
    setSelectedStudyChoices((prev) => ({ ...prev, [qIdx]: optIdx }));
    setRevealedStudyQs((prev) => ({ ...prev, [qIdx]: true }));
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

          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'catalog' || activeTab === 'study'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Subjects ({SUBJECTS_CATALOG.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('chat');
                if (user) {
                  fetchRegisteredStudents(user.id);
                  fetchUserMessages(user.id);
                }
              }}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'chat'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Student Chat
              {user && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-emerald-100 text-emerald-700 font-bold">
                  {onlineStudentsCount} online
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('certificates')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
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
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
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
            {/* Real Notification Bell & Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifPopoverOpen((prev) => !prev)}
                title="Message Notifications"
                className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {user && unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {notifPopoverOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      Notifications {user ? `(${unreadNotificationsCount} unread)` : ''}
                    </span>
                    {user && unreadNotificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllNotificationsRead}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {!user ? (
                      <div className="p-6 text-center space-y-2">
                        <p className="text-xs text-slate-600">
                          Sign in to receive real-time message notifications from registered students.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifPopoverOpen(false);
                            setAuthMode('login');
                            setAuthModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                        >
                          Sign In
                        </button>
                      </div>
                    ) : incomingNotifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No messages received yet.
                      </div>
                    ) : (
                      incomingNotifications.map((msg) => {
                        const sender = studentLookup[msg.sender_id];
                        const senderName = sender?.display_name || 'Registered Student';
                        const isUnread = !msg.read_at;
                        return (
                          <button
                            key={msg.id}
                            type="button"
                            onClick={() => {
                              setSelectedPeerId(msg.sender_id);
                              markThreadAsRead(user.id, msg.sender_id);
                              setNotifPopoverOpen(false);
                              setActiveTab('chat');
                            }}
                            className={`w-full text-left p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                              isUnread ? 'bg-indigo-50/50' : ''
                            }`}
                          >
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                                isUnread ? 'bg-indigo-600' : 'bg-slate-300'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {senderName}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  {formatMessageTime(msg.sent_at)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-0.5">{msg.body}</p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-bold text-slate-800 leading-tight">
                    {displayName}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {syncStatus === 'saving' ? 'Saving progress...' : 'Online • Synced'}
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

        {/* Mobile / Tablet Secondary Nav Bar */}
        <div className="flex lg:hidden items-center gap-1.5 px-4 pb-2.5 overflow-x-auto border-t border-slate-100 pt-2">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              activeTab === 'catalog' || activeTab === 'study'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Subjects ({SUBJECTS_CATALOG.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('chat');
              if (user) {
                fetchRegisteredStudents(user.id);
                fetchUserMessages(user.id);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Student Chat {user ? `(${onlineStudentsCount} online)` : ''}
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              activeTab === 'certificates'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Certificates ({completedCount})
          </button>
          <button
            onClick={() => setActiveTab('tutor')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              activeTab === 'tutor'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            AI Tutor
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TAB 1: SUBJECT CATALOG */}
        {activeTab === 'catalog' && (
          <div className="space-y-8">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white p-8 sm:p-10 shadow-xl">
              <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    {SUBJECTS_CATALOG.length} Subjects • 10 Study Qs & 30 Derived Exam Qs Each
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    Master Every Subject. <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-300">
                      Ace Every Examination.
                    </span>
                  </h1>
                  <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                    Study structured lessons and 10 study questions per subject, sit 30-question exams derived directly from what you study, chat live with registered classmates, and earn certificates.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {!user && (
                      <button
                        onClick={() => {
                          setAuthMode('register');
                          setAuthModalOpen(true);
                        }}
                        className="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg transition-all flex items-center gap-2"
                      >
                        Create Student Account <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('chat')}
                      className="px-5 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/30 text-emerald-100 font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-300" />
                      Student Chat {user ? `(${onlineStudentsCount} Online)` : ''}
                    </button>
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
                  placeholder="Search subjects..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                          <span>{subject.studyQuestions.length} Study Qs</span>
                          <span>{subject.questions.length} Exam Qs</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-1 flex items-center gap-2">
                      <button
                        onClick={() => openSubject(subject, 'notes')}
                        className="flex-1 py-2.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <BookOpen className="w-4 h-4" /> Study
                      </button>
                      <button
                        onClick={() => openSubject(subject, 'study-qs')}
                        className="flex-1 py-2.5 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        10 Qs
                      </button>
                      <button
                        onClick={() => openSubject(subject, 'exam')}
                        className="flex-1 py-2.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Target className="w-4 h-4" /> 30-Q Exam
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* TAB 2: STUDY NOTES, 10 STUDY QUESTIONS, 30-QUESTION EXAM & CERTIFICATE */}
        {activeTab === 'study' && activeSubject && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <button
                onClick={() => setActiveTab('catalog')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-700"
              >
                <ArrowLeft className="w-4 h-4" /> All Subjects
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setStudyMode('notes')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    studyMode === 'notes'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  1. Study Notes
                </button>
                <button
                  onClick={() => setStudyMode('study-qs')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    studyMode === 'study-qs'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  2. Study Questions ({activeSubject.studyQuestions.length})
                </button>
                <button
                  onClick={() => {
                    setStudyMode('exam');
                    setCurrentQuestionIdx(0);
                    setSelectedAnswers({});
                    setTimeLeft(2100);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    studyMode === 'exam'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  3. Exam ({activeSubject.questions.length} Qs)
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
                      onClick={() => setStudyMode('study-qs')}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center gap-2"
                    >
                      Practice {activeSubject.studyQuestions.length} Study Questions <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        setStudyMode('exam');
                        setCurrentQuestionIdx(0);
                        setSelectedAnswers({});
                        setTimeLeft(2100);
                      }}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                    >
                      Take {activeSubject.questions.length}-Question Exam <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {studyMode === 'study-qs' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {activeSubject.title} • Study Practice
                    </span>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      {activeSubject.studyQuestions.length} Study Questions
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setStudyMode('exam');
                      setCurrentQuestionIdx(0);
                      setSelectedAnswers({});
                      setTimeLeft(2100);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center gap-2"
                  >
                    Proceed to 30-Q Exam <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-5">
                  {activeSubject.studyQuestions.map((sq, idx) => {
                    const chosen = selectedStudyChoices[idx];
                    const isRevealed = Boolean(revealedStudyQs[idx]);
                    const correctOpt = sq.options[sq.answer];

                    return (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-bold text-slate-900 text-sm sm:text-base">
                            Study Q{idx + 1}: {sq.q}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedStudyQs((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1 shrink-0"
                          >
                            {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {isRevealed ? 'Hide' : 'Show Answer'}
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2">
                          {sq.options.map((opt, optIdx) => {
                            const isPicked = chosen === optIdx;
                            const isRight = optIdx === sq.answer;
                            let btnClass = 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                            if (isRevealed && isRight) {
                              btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                            } else if (isPicked && !isRight) {
                              btnClass = 'bg-rose-50 border-rose-400 text-rose-900';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleStudyChoice(idx, optIdx)}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${btnClass}`}
                              >
                                <span className="font-bold mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isRevealed && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                            <span className="font-bold text-emerald-700">Answer: {correctOpt}</span> — {sq.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {studyMode === 'exam' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {activeSubject.title} • Derived from Study Notes & Questions
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Exam Question {currentQuestionIdx + 1} of {activeSubject.questions.length}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-mono font-bold text-sm">
                    <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
                  </div>
                </div>

                <div className="grid grid-cols-10 sm:grid-cols-15 gap-1.5">
                  {activeSubject.questions.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentQuestionIdx(i)}
                      className={`h-7 rounded-md text-xs font-bold transition-all ${
                        i === currentQuestionIdx
                          ? 'bg-indigo-600 text-white'
                          : selectedAnswers[i] !== undefined
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {i + 1}
                    </button>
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
                              type="button"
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
                    type="button"
                    disabled={currentQuestionIdx === 0}
                    onClick={() => setCurrentQuestionIdx((p) => p - 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {currentQuestionIdx < activeSubject.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQuestionIdx((p) => p + 1)}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center gap-2"
                    >
                      Next Question <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center gap-2"
                    >
                      Submit 30-Q Exam <CheckCircle2 className="w-4 h-4" />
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
                        <strong>{activeSubject.title}</strong>.
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Keep Going, {displayName}!
                      </h2>
                      <p className="text-slate-700 max-w-xl mx-auto mt-2">
                        You scored <strong>{examResult.score}/{examResult.total} ({examResult.percentage}%)</strong>. A score of <strong>70% or higher</strong> is required for your certificate.
                      </p>
                      <button
                        onClick={() => {
                          setStudyMode('exam');
                          setCurrentQuestionIdx(0);
                          setSelectedAnswers({});
                          setTimeLeft(2100);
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
                          has completed the curriculum and passed the 30-question examination in
                        </p>

                        <div className="text-2xl sm:text-3xl font-extrabold text-indigo-800">
                          {activeSubject.title}
                        </div>

                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                          <ShieldCheck className="w-4 h-4" /> Score: {examResult.score}/{examResult.total} ({examResult.percentage}%)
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
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REAL REGISTERED STUDENT CHAT (NO DEMO DATA) */}
        {activeTab === 'chat' && (
          <>
            {!user ? (
              <div className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Users className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Sign In to Join Student Chat
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Only real registered students appear in Student Chat. Create a free account or sign in to see who is online, check last-seen timestamps, and exchange real-time messages.
                </p>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setAuthModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-800 font-bold text-sm hover:bg-slate-50"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                      setAuthModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm"
                  >
                    Register Free
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-6 h-[74vh] min-h-[540px]">
                {/* Left Sidebar: Real Registered Students, Online Status & Last Seen */}
                <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-extrabold text-slate-900 text-base">
                        Registered Students
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {onlineStudentsCount} Online
                        </span>
                        <button
                          type="button"
                          onClick={() => fetchRegisteredStudents(user.id)}
                          title="Refresh students list"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingDirectory ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={peerSearch}
                        onChange={(e) => setPeerSearch(e.target.value)}
                        placeholder="Search registered students..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPeerFilter('all')}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          peerFilter === 'all'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        All ({registeredStudents.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPeerFilter('online')}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          peerFilter === 'online'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Online ({onlineStudentsCount})
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                    {visibleStudents.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                        <p className="font-semibold text-slate-700">
                          {registeredStudents.length === 0
                            ? 'No other registered students yet.'
                            : 'No matching students found.'}
                        </p>
                        <p>
                          As soon as other students register and sign in, they will appear here automatically.
                        </p>
                      </div>
                    ) : (
                      visibleStudents.map((peer) => {
                        const isSelected = activePeer?.user_id === peer.user_id;
                        const online = isStudentCurrentlyOnline(peer, livePresenceIds);
                        const peerName = peer.display_name || 'Registered Student';

                        const threadMsgs = messages.filter(
                          (m) =>
                            (m.sender_id === user.id && m.recipient_id === peer.user_id) ||
                            (m.sender_id === peer.user_id && m.recipient_id === user.id)
                        );
                        const lastMsg = threadMsgs[threadMsgs.length - 1];
                        const peerUnread = threadMsgs.filter(
                          (m) => m.sender_id === peer.user_id && m.recipient_id === user.id && !m.read_at
                        ).length;

                        return (
                          <button
                            key={peer.user_id}
                            type="button"
                            onClick={() => setSelectedPeerId(peer.user_id)}
                            className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                              isSelected ? 'bg-indigo-50/80' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="relative shrink-0">
                              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                                {peerName.charAt(0).toUpperCase()}
                              </div>
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                  online ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 truncate">
                                  {peerName}
                                </span>
                                {peerUnread > 0 && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                                    {peerUnread}
                                  </span>
                                )}
                              </div>

                              <div className="text-[11px] font-medium flex items-center gap-1 mt-0.5">
                                {online ? (
                                  <span className="text-emerald-600 font-semibold">Online now</span>
                                ) : (
                                  <span className="text-slate-500">
                                    {formatLastSeen(peer.last_seen_at, false)}
                                  </span>
                                )}
                              </div>

                              {lastMsg && (
                                <p className="text-xs text-slate-500 truncate mt-1">
                                  {lastMsg.body} • {formatMessageTime(lastMsg.sent_at)}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </aside>

                {/* Right Pane: Active Real Conversation & Sent Timestamps */}
                <section className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                  {!activePeer ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500">
                      <MessageSquare className="w-10 h-10 text-slate-300 mb-3" />
                      <h3 className="text-base font-bold text-slate-800">
                        Select a Registered Student
                      </h3>
                      <p className="text-xs max-w-sm mt-1">
                        Choose any registered student from the directory to view their online status, last-seen time, and send real-time messages.
                      </p>
                    </div>
                  ) : (
                    <>
                      {(() => {
                        const peerOnline = isStudentCurrentlyOnline(activePeer, livePresenceIds);
                        const peerName = activePeer.display_name || 'Registered Student';
                        return (
                          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                                  {peerName.charAt(0).toUpperCase()}
                                </div>
                                <span
                                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                    peerOnline ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                />
                              </div>
                              <div>
                                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                                  {peerName}
                                </h3>
                                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                  <Circle
                                    className={`w-2.5 h-2.5 fill-current ${
                                      peerOnline ? 'text-emerald-500' : 'text-slate-400'
                                    }`}
                                  />
                                  <span>{formatLastSeen(activePeer.last_seen_at, peerOnline)}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {chatError && (
                        <div className="px-5 py-2 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-medium">
                          {chatError}
                        </div>
                      )}

                      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40">
                        {activePeerMessages.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6">
                            <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
                            <p className="text-sm font-semibold text-slate-700">
                              No messages yet with {activePeer.display_name || 'this student'}
                            </p>
                            <p className="text-xs mt-1">
                              Send a message below—every message records the exact timestamp it was sent.
                            </p>
                          </div>
                        ) : (
                          activePeerMessages.map((msg) => {
                            const isMine = msg.sender_id === user.id;
                            return (
                              <div
                                key={msg.id}
                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                              >
                                <div
                                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                                    isMine
                                      ? 'bg-indigo-600 text-white rounded-br-none'
                                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                                  }`}
                                >
                                  <p>{msg.body}</p>
                                </div>
                                <span
                                  title={`Sent ${formatFullSentStamp(msg.sent_at)}`}
                                  className="text-[11px] text-slate-400 mt-1 px-1 flex items-center gap-1"
                                >
                                  Sent at {formatMessageTime(msg.sent_at)}
                                  {isMine && (
                                    <CheckCheck
                                      className={`w-3.5 h-3.5 ${
                                        msg.read_at ? 'text-emerald-500' : 'text-slate-400'
                                      }`}
                                    />
                                  )}
                                </span>
                              </div>
                            );
                          })
                        )}
                        <div ref={peerChatEndRef} />
                      </div>

                      <form
                        onSubmit={handleSendPeerMessage}
                        className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
                      >
                        <input
                          type="text"
                          value={peerMessageInput}
                          onChange={(e) => setPeerMessageInput(e.target.value)}
                          placeholder={`Message ${activePeer.display_name || 'student'}...`}
                          className="flex-1 px-4 py-3 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-indigo-500 focus:outline-none text-sm"
                        />
                        <button
                          type="submit"
                          disabled={sendingMessage || !peerMessageInput.trim()}
                          className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2"
                        >
                          Send <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </>
                  )}
                </section>
              </div>
            )}
          </>
        )}

        {/* TAB 4: CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Your Earned Certificates</h2>
              <p className="text-sm text-slate-600">
                Score 70% or higher on any 30-question subject exam to earn a certificate.
              </p>
            </div>

            {certificatesList.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No Certificates Earned Yet</h3>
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
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        Verified • {record.percentage}% Score
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-900 mt-2">{subject.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Issued to <strong>{displayName}</strong> on {record.completedAt}
                      </p>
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

        {/* TAB 5: AI STUDY TUTOR */}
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
                    Universal Concepts, Subject Study Notes & Exam Help
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
              {[
                'What is English?',
                'What is 25% of 800?',
                'Simple interest on 5000 at 8% for 3 years',
                'How many study and exam questions are in each subject?'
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
                placeholder="Ask 'what is english', any subject topic, or a calculation..."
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
                  Save exam progress, chat with classmates & personalize certificates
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
                    Full Name (Appears on Certificates & Chat)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder="Enter your full name"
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
