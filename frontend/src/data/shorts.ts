import { ShortVideo } from '../types';

export const SHORTS_DATA: ShortVideo[] = [
  {
    id: 1,
    title: "30-Sec Fire Extinguisher PASS Rule (Pull, Aim, Squeeze, Sweep)",
    trainer: "Master Trainer Vikram",
    org: "L&T Safety Institute",
    category: "Safety First",
    categoryColor: "#FF6B35",
    views: "4.2k live",
    likes: 18400,
    shares: 2300,
    audioLang: "हिन्दी",
    availableAudio: ["हिन्दी", "English", "தமிழ்", "తెలుగు"],
    xpReward: 20,
    videoBgGradient: "from-amber-950/80 via-red-950/70 to-slate-950",
    simulatedAnimation: "flame_sim",
    quiz: {
      question: "In the 'PASS' fire safety rule, what does the first 'P' stand for?",
      options: [
        "Pull the safety pin (सुरक्षा पिन खींचें)",
        "Push the red lever down (लाल लीवर दबाएं)",
        "Pour cold water immediately (तुरंत ठंडा पानी डालें)",
        "Press handle without checking (बिना जांचे हैंडल दबाएं)"
      ],
      correct: 0,
      explanation: "P stands for 'Pull the pin'. This unlocks the trigger mechanism so the fire extinguishing agent can discharge."
    }
  },
  {
    id: 2,
    title: "Safe 3-Point Heavy Lifting Posture (Protect Your Spine!)",
    trainer: "Trainer Priya Verma",
    org: "Amazon Logistics Hub",
    category: "Logistics",
    categoryColor: "#FFB86B",
    views: "3.8k live",
    likes: 14200,
    shares: 1890,
    audioLang: "हिन्दी",
    availableAudio: ["हिन्दी", "English", "मराठी", "తెలుగు"],
    xpReward: 20,
    videoBgGradient: "from-blue-950/80 via-indigo-950/70 to-slate-950",
    simulatedAnimation: "lift_sim",
    quiz: {
      question: "When lifting a heavy 25kg box from the floor, where should your bending power come from?",
      options: [
        "Lower back spinal arch (कमर को झुकाकर)",
        "Knees and thigh muscles with straight back (घुटने मोड़कर और पीठ सीधी रखकर)",
        "Bending neck forward (गर्दन आगे झुकाकर)",
        "Lifting with one arm only (सिर्फ एक हाथ से)"
      ],
      correct: 1,
      explanation: "Always bend at your knees and squat while keeping your back straight. Thigh muscles are the strongest and protect your lumbar spine."
    }
  },
  {
    id: 3,
    title: "440V 3-Phase MCB Tripping Diagnostic Check in 45 Seconds",
    trainer: "Er. Amit Sharma",
    org: "Schneider Electric Certified",
    category: "Electrical",
    categoryColor: "#5B4CFF",
    views: "6.1k live",
    likes: 22800,
    shares: 3400,
    audioLang: "हिन्दी",
    availableAudio: ["हिन्दी", "English", "தமிழ்", "ಕನ್ನಡ"],
    xpReward: 25,
    videoBgGradient: "from-purple-950/80 via-slate-950 to-emerald-950/60",
    simulatedAnimation: "electric_sim",
    quiz: {
      question: "Before touching an opened MCB distribution panel, what is the mandatory first step?",
      options: [
        "Touch with back of hand to test",
        "Lock-Out Tag-Out (LOTO) & Multimeter zero-voltage check (LOTO व मल्टीमीटर से शून्य वोल्टेज जांच)",
        "Blow air to remove internal dust",
        "Switch on main supply to check spark"
      ],
      correct: 1,
      explanation: "Never touch live busbars. Always isolate power with Lock-Out Tag-Out (LOTO) and verify zero potential with a calibrated multimeter."
    }
  },
  {
    id: 4,
    title: "How to Check Your EPF & ESIC Deductions on Mobile Wage Slip",
    trainer: "Advocate Neha Roy",
    org: "Shramik Kalyan Sahayata",
    category: "Soft Skills",
    categoryColor: "#00D084",
    views: "8.5k live",
    likes: 31200,
    shares: 5100,
    audioLang: "हिन्दी",
    availableAudio: ["हिन्दी", "English", "বাংলা", "தமிழ்"],
    xpReward: 20,
    videoBgGradient: "from-emerald-950/80 via-teal-950/70 to-slate-950",
    simulatedAnimation: "finance_sim",
    quiz: {
      question: "What is the standard employee contribution percentage deducted for Employee Provident Fund (EPF)?",
      options: [
        "12% of Basic + Dearness Allowance (मूल वेतन का 12%)",
        "25% of total in-hand salary",
        "5% fixed deduction",
        "0% (it is always voluntary)"
      ],
      correct: 0,
      explanation: "Statutory EPF deduction is 12% of basic pay + DA, matched with an equal contribution from the employer."
    }
  },
  {
    id: 5,
    title: "Zero-Leak Teflon Tape Technique on High-Pressure Brass Fittings",
    trainer: "Ustad Rajesh Kumar",
    org: "Supreme Pipes Training School",
    category: "Construction",
    categoryColor: "#01F5A0",
    views: "2.9k live",
    likes: 9400,
    shares: 1200,
    audioLang: "हिन्दी",
    availableAudio: ["हिन्दी", "English", "తెలుగు", "मराठी"],
    xpReward: 20,
    videoBgGradient: "from-cyan-950/80 via-blue-950/70 to-slate-950",
    simulatedAnimation: "pipe_sim",
    quiz: {
      question: "In which direction should you wind Teflon (PTFE) tape around male pipe threads?",
      options: [
        "Clockwise - same direction as threading (घड़ी की सुई की दिशा में)",
        "Anti-clockwise - opposite direction",
        "Randomly bunched up in middle",
        "Only on the outer fitting"
      ],
      correct: 0,
      explanation: "Always wind clockwise facing the pipe end so the tape doesn't unthread or unravel when screwing into the female socket."
    }
  }
];
