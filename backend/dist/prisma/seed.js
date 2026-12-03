import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
const prisma = new PrismaClient();
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}
async function main() {
    console.log('🌱 Seeding LMS Database...');
    // 1. Seed Initial Demo Users
    const users = [
        {
            phoneNumber: "9876543210",
            name: "Rahul Sharma",
            initials: "RS",
            trade: "Electrician",
            tradeId: "electrician",
            idNumber: "#LMS-IND-88219",
            city: "Delhi NCR",
            level: "NSQF L4 Certified",
            xp: 2450,
            xpMax: 3000,
            streak: 5,
            safetyScore: 98,
            hours: 142.0,
            trackProgress: JSON.stringify({
                'track-safety': 80,
                'track-electric': 75,
                'track-logistics': 40,
                'track-construction': 25,
                'track-finance': 90
            }),
            activeCourse: JSON.stringify({
                id: "track-electric",
                title: "Industrial MCB & 3-Phase Wiring Diagnostics",
                moduleCurrent: 4,
                moduleTotal: 6,
                moduleTitle: "Earthing Pit Resistance & Arc Flash Rules",
                progress: 75
            }),
            badges: [
                { badgeId: 'arc', name: 'Arc Flash Hero', icon: 'electric_bolt', level: 'Grade A', date: 'Nov 2026', signature: 'SIG_ARC_FLASH_001' },
                { badgeId: 'pass', name: 'PASS Fire Extinguisher', icon: 'fire_extinguisher', level: 'Certified', date: 'Oct 2026', signature: 'SIG_PASS_FIRE_002' },
                { badgeId: 'ppe', name: '100% PPE Streak', icon: 'hard_hat', level: '15 Days', date: 'Nov 2026', signature: 'SIG_PPE_15D_003' },
                { badgeId: 'esic', name: 'Digital Wage & PF', icon: 'account_balance_wallet', level: 'Verified', date: 'Sep 2026', signature: 'SIG_ESIC_VERIFIED_004' }
            ]
        },
        {
            phoneNumber: "9876543211",
            name: "Priya Das",
            initials: "PD",
            trade: "Plumber",
            tradeId: "plumber",
            idNumber: "#LMS-IND-54120",
            city: "Bengaluru",
            level: "NSQF L2 Certified",
            xp: 1150,
            xpMax: 2000,
            streak: 3,
            safetyScore: 95,
            hours: 58.0,
            trackProgress: JSON.stringify({
                'track-safety': 60,
                'track-electric': 40,
                'track-logistics': 15,
                'track-construction': 10,
                'track-finance': 50
            }),
            activeCourse: JSON.stringify({
                id: "track-electric",
                title: "Commercial Pipe Fitting & Hydrostatic Testing",
                moduleCurrent: 2,
                moduleTotal: 5,
                moduleTitle: "PPR-C Hot Water Fusion & Joint Inspection",
                progress: 40
            }),
            badges: [
                { badgeId: 'plumb', name: 'Zero-Leak Specialist', icon: 'plumbing', level: 'Grade B', date: 'Oct 2026', signature: 'SIG_PLUMB_LEAK_005' },
                { badgeId: 'ppe', name: 'Site PPE Compliance', icon: 'hard_hat', level: 'Verified', date: 'Nov 2026', signature: 'SIG_PPE_VERIFIED_006' }
            ]
        },
        {
            phoneNumber: "9876543212",
            name: "Amit Kumar",
            initials: "AK",
            trade: "Warehouse Picker",
            tradeId: "warehouse",
            idNumber: "#LMS-IND-32910",
            city: "Mumbai",
            level: "NSQF L2 Certified",
            xp: 850,
            xpMax: 2000,
            streak: 2,
            safetyScore: 92,
            hours: 44.0,
            trackProgress: JSON.stringify({
                'track-safety': 50,
                'track-electric': 20,
                'track-logistics': 65,
                'track-construction': 10,
                'track-finance': 40
            }),
            activeCourse: JSON.stringify({
                id: "track-logistics",
                title: "Forklift Safety, Order Picking & Barcode SOP",
                moduleCurrent: 1,
                moduleTotal: 5,
                moduleTitle: "Pallet Jack Balancing & Barcode Scanner Setup",
                progress: 20
            }),
            badges: [
                { badgeId: 'forklift', name: 'Safe Material Handling', icon: 'inventory_2', level: 'Certified', date: 'Sep 2026', signature: 'SIG_FORKLIFT_007' }
            ]
        }
    ];
    for (const u of users) {
        const { badges, ...userData } = u;
        const existing = await prisma.user.findUnique({ where: { phoneNumber: u.phoneNumber } });
        if (!existing) {
            await prisma.user.create({
                data: {
                    ...userData,
                    passwordHash: hashPassword('123456'),
                    badges: {
                        create: badges
                    }
                }
            });
            console.log(`✓ Seeded user: ${u.name} (+91 ${u.phoneNumber})`);
        }
        else if (!existing.passwordHash) {
            await prisma.user.update({
                where: { phoneNumber: u.phoneNumber },
                data: { passwordHash: hashPassword('123456') }
            });
            console.log(`✓ Updated default password for user: ${u.name}`);
        }
    }
    // 2. Seed Skill Tracks
    const tracks = [
        {
            id: 'track-safety',
            title: 'Workplace Safety & PPE Compliance',
            titleHi: 'कार्यस्थल सुरक्षा व पीपीई अनुपालन',
            tag: 'Zero-Accident Certified',
            modules: 6,
            duration: '45 mins',
            xp: 350,
            icon: 'health_and_safety',
            color: '#FF6B35',
            bg: 'rgba(255, 107, 53, 0.15)',
            badge: 'Safety Sentinel (Lvl 3)',
            activeLesson: 'Module 4: Earthing, Arc Flash Rules & Fire Extinguisher (4 mins left)',
            sops: JSON.stringify([
                { step: 1, title: 'Inspect 5-Point PPE Before Entry', desc: 'Helmet with chin strap, high-vis jacket, steel-toe boots (IS 15298), safety goggles, and rated gloves.', icon: 'hard_hat' },
                { step: 2, title: 'Verify Fire Extinguisher Pressure Gauge', desc: 'Ensure indicator needle is firmly in the GREEN zone. Check inspection tag date validity.', icon: 'fire_extinguisher' },
                { step: 3, title: '3-Point Contact on Scaffolding Ladders', desc: 'Always keep two hands and one foot, or two feet and one hand firmly gripped when climbing.', icon: 'stairs' }
            ]),
            visualQuiz: JSON.stringify({
                question: "Tap the correct electrical safety glove certified for 440V industrial switchboard maintenance:",
                options: [
                    { id: 'opt1', name: '1000V Rubber Insulated Glove (Class 0, IS 4770)', icon: 'pan_tool', correct: true, tag: 'Certified 1000V' },
                    { id: 'opt2', name: 'Thin Cotton Handling Glove', icon: 'front_hand', correct: false, tag: 'High Hazard!' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'Helmet chin-strap fastened securely', checked: true },
                { id: 'c2', label: 'Steel-toe boots inspected for sole grip & puncture damage', checked: true },
                { id: 'c3', label: 'Safety harness anchored above shoulder height (if working > 2m)', checked: false },
                { id: 'c4', label: 'Clear unblocked access to nearest emergency fire exit', checked: true }
            ])
        },
        {
            id: 'track-electric',
            title: 'Electrical & Plumbing Diagnostics',
            titleHi: 'इलेक्ट्रिकल व प्लंबिंग डायग्नोस्टिक्स',
            tag: 'Fault Finding & LOTO',
            modules: 8,
            duration: '1 hr 15 mins',
            xp: 450,
            icon: 'electrical_services',
            color: '#5B4CFF',
            bg: 'rgba(91, 76, 255, 0.15)',
            badge: 'Arc Flash Hero',
            activeLesson: 'Module 5: 3-Phase Voltage Balance & Neutral Float Test',
            sops: JSON.stringify([
                { step: 1, title: 'Lock-Out Tag-Out (LOTO) Procedure', desc: 'Apply personal padlock on the isolator breaker and attach "DANGER: DO NOT OPERATE" warning tag.', icon: 'lock' },
                { step: 2, title: 'Calibrated Multimeter Probing', desc: 'Test Phase-to-Phase (415V ±5%) and Phase-to-Neutral (230V). Confirm 0V to Earth before touching.', icon: 'speed' },
                { step: 3, title: 'Crimping & Heat Shrink Sleeve', desc: 'Use ratchet crimper on copper lugs; seal with heat shrink sleeve to prevent exposed conductor oxidation.', icon: 'cable' }
            ]),
            visualQuiz: JSON.stringify({
                question: "Which tool must you use to safely measure current in a live wire WITHOUT cutting it?",
                options: [
                    { id: 'opt1', name: 'Digital Clamp Meter (क्लिप-ऑन एमीटर)', icon: 'sensors', correct: true, tag: 'Correct Non-Contact' },
                    { id: 'opt2', name: 'Standard Screwdriver Tester', icon: 'build', correct: false, tag: 'Not for Current!' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'LOTO key is strictly in technician personal pocket', checked: true },
                { id: 'c2', label: 'Multimeter leads checked for insulation cracks', checked: true },
                { id: 'c3', label: 'Earthing pit resistance tested under 2 Ohms', checked: false }
            ])
        },
        {
            id: 'track-logistics',
            title: 'Warehouse & Supply Chain Operations',
            titleHi: 'वेयरहाउस व सप्लाई चेन ऑपरेशन्स',
            tag: 'WMS & Forklift Safety',
            modules: 5,
            duration: '50 mins',
            xp: 300,
            icon: 'inventory',
            color: '#FFB86B',
            bg: 'rgba(255, 184, 107, 0.15)',
            badge: 'High-Bay Picker Pro',
            activeLesson: 'Module 2: Handheld Barcode Scanner SOP & FIFO Rotation',
            sops: JSON.stringify([
                { step: 1, title: 'Pre-Shift Forklift Circle Inspection', desc: 'Check hydraulic oil leaks, horn sound, reverse beeper, and brake pedal response.', icon: 'forklift' },
                { step: 2, title: 'Heavy Pallet Stacking Principles', desc: 'Heavier cartons always on bottom layer; interlock brick pattern to prevent tipping.', icon: 'layers' },
                { step: 3, title: 'High-Vis Pedestrian Crossway Protocol', desc: 'Honk at aisle intersections; maintain 3-meter safety bubble from moving reach trucks.', icon: 'traffic' }
            ]),
            visualQuiz: JSON.stringify({
                question: "When stacking pallet racks up to 6 meters, how should heavy cartons be placed?",
                options: [
                    { id: 'opt1', name: 'Heaviest pallets on the ground / lowest beams', icon: 'grid_view', correct: true, tag: 'Correct Centre of Gravity' },
                    { id: 'opt2', name: 'Heaviest pallets on the topmost beam', icon: 'vertical_align_top', correct: false, tag: 'Rack Collapse Hazard!' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'Pallet wrapping plastic tension verified', checked: true },
                { id: 'c2', label: 'Emergency stop button tested on electric pallet truck', checked: true },
                { id: 'c3', label: 'Aisle walkways kept 100% free of loose shrink wrap', checked: false }
            ])
        },
        {
            id: 'track-construction',
            title: 'Construction & Masonry Standards',
            titleHi: 'कंस्ट्रक्शन व राजमिस्त्री मानक',
            tag: 'Quality Mix & Scaffolding',
            modules: 7,
            duration: '1 hr 10 mins',
            xp: 400,
            icon: 'architecture',
            color: '#6C5CE7',
            bg: 'rgba(108, 92, 231, 0.15)',
            badge: 'Master Plasterer',
            activeLesson: 'Module 2: Concrete Slump Test & 1:2:4 Ratio Check',
            sops: JSON.stringify([
                { step: 1, title: 'Sand Silt Content Test', desc: 'Fill glass jar with water and sand; silt layer must be less than 6% after 3 hours of settling.', icon: 'water_drop' },
                { step: 2, title: 'Spirit Level Plumb-Bob Verification', desc: 'Check brick wall vertical alignment every 4 courses; tolerance under 3mm per meter.', icon: 'straighten' },
                { step: 3, title: '28-Day Curing Schedule Checklist', desc: 'Water spray minimum 3 times daily for 14 days to achieve design compressive strength.', icon: 'calendar_month' }
            ]),
            visualQuiz: JSON.stringify({
                question: "Which instrument ensures a newly laid brick wall is perfectly vertical without tilting?",
                options: [
                    { id: 'opt1', name: 'Plumb Bob (साहुल) & Spirit Level', icon: 'construction', correct: true, tag: 'Accurate Verticality' },
                    { id: 'opt2', name: 'Measuring Tape by eye', icon: 'visibility', correct: false, tag: 'Inaccurate!' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'Baseplate and sole board under scaffold standard pipes', checked: true },
                { id: 'c2', label: 'Curing gunny bags kept moist throughout afternoon heat', checked: false }
            ])
        },
        {
            id: 'track-finance',
            title: 'Financial Literacy, PF/ESIC & Digital Safety',
            titleHi: 'वित्तीय साक्षरता, पीएफ व डिजिटल सुरक्षा',
            tag: 'Wage Rights & Cyber Shield',
            modules: 4,
            duration: '35 mins',
            xp: 250,
            icon: 'account_balance',
            color: '#00D084',
            bg: 'rgba(0, 208, 132, 0.15)',
            badge: 'Digital Wage Literate',
            activeLesson: 'Module 4: Spotting Fake WhatsApp Job Offers & OTP Scams',
            sops: JSON.stringify([
                { step: 1, title: 'UAN Portal Mobile Linking', desc: 'Link your Universal Account Number with Aadhaar and bank account for automated PF withdrawal.', icon: 'badge' },
                { step: 2, title: 'ESIC Card Medical Benefit', desc: 'Show your e-Pehchan card at ESIC dispensaries for 100% free medical treatment for self and family.', icon: 'medical_services' },
                { step: 3, title: 'Never Share Bank OTP with Anyone', desc: 'Banks and supervisors NEVER ask for your 6-digit UPI PIN or OTP to credit your monthly salary.', icon: 'shield' }
            ]),
            visualQuiz: JSON.stringify({
                question: "A caller claiming to be your contractor asks for a 6-digit OTP to send your wage bonus. What should you do?",
                options: [
                    { id: 'opt1', name: 'Refuse & Never share OTP! Receiving money NEVER requires an OTP.', icon: 'gpp_bad', correct: true, tag: 'Cyber Shield Safe' },
                    { id: 'opt2', name: 'Share the OTP quickly to get the money', icon: 'send', correct: false, tag: 'Account Cleared Scam!' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'EPF passbook SMS alert active on registered mobile', checked: true },
                { id: 'c2', label: 'ESIC family dependents added on official portal', checked: true },
                { id: 'c3', label: 'Bank account nominee registered', checked: true }
            ])
        },
        {
            id: 'track-ev',
            title: 'EV 2W/3W Delivery & Battery Swapping Safety',
            titleHi: 'ईवी बैटरी स्वैपिंग व सुरक्षित राइडिंग',
            tag: 'GIG & EV MOBILITY',
            modules: 4,
            duration: '35 mins',
            xp: 320,
            icon: 'electric_moped',
            color: '#10B981',
            bg: 'rgba(16, 185, 129, 0.14)',
            badge: 'EV Safety Pro',
            activeLesson: 'Lithium-Ion Thermal Runaway & Swapping Bay Protocol',
            sops: JSON.stringify([
                { step: 1, title: 'Inspect Battery Pack Terminals', desc: 'Check for swelling, cracked casing, or burnt smell before inserting into swap station.', icon: 'battery_charging_full' },
                { step: 2, title: 'Use Dry Insulated Gloves in Rain', desc: 'Never touch high-voltage connector pins with wet hands during monsoon deliveries.', icon: 'thunderstorm' },
                { step: 3, title: 'Thermal Alert Emergency Stop', desc: 'If hissing or smoke appears, park away from buildings immediately and never pour water on lithium cells.', icon: 'local_fire_department' }
            ]),
            visualQuiz: JSON.stringify({
                question: "If an EV lithium-ion battery starts smoking at a swapping bay, what should you NEVER do?",
                options: [
                    { id: 'opt1', name: 'Pour bucket of tap water directly on open cells', icon: 'water_drop', correct: false, tag: 'Dangerous Reaction!' },
                    { id: 'opt2', name: 'Evacuate 15ft, press Emergency Cut-off & use ABC/Sand', icon: 'warning', correct: true, tag: 'Correct EV Protocol' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'ISI certified helmet strap locked', checked: false },
                { id: 'c2', label: 'Battery latch double-click verified', checked: false },
                { id: 'c3', label: 'Regenerative brake indicator checked', checked: false }
            ])
        },
        {
            id: 'track-solar',
            title: 'Solar PV Rooftop & Inverter Installation',
            titleHi: 'सोलर पैनल व इन्वर्टर इंस्टॉलेशन',
            tag: 'GREEN ENERGY',
            modules: 6,
            duration: '1 hr',
            xp: 420,
            icon: 'solar_power',
            color: '#F59E0B',
            bg: 'rgba(245, 158, 11, 0.14)',
            badge: 'PM Surya Ghar Certified',
            activeLesson: 'DC String Polarity, MC4 Crimping & Rooftop Harness',
            sops: JSON.stringify([
                { step: 1, title: 'Wear Full-Body Rooftop Harness', desc: 'Anchor lifeline before stepping near sloped roofs or edges above 2 meters.', icon: 'health_and_safety' },
                { step: 2, title: 'Verify DC Voltage Before MC4 Join', desc: 'Always cover panels with opaque sheet or isolate DC isolator before crimping connectors.', icon: 'electrical_services' },
                { step: 3, title: 'Separate AC & DC Earthing Rods', desc: 'Ensure lightning arrestor and panel frames are bonded to dedicated copper/GI earth pits.', icon: 'bolt' }
            ]),
            visualQuiz: JSON.stringify({
                question: "Why should DC MC4 connectors NEVER be unplugged while the solar inverter is under load?",
                options: [
                    { id: 'opt1', name: 'Causes high-voltage DC arc flash & melts connector', icon: 'flash_on', correct: true, tag: 'Arc Flash Prevented' },
                    { id: 'opt2', name: 'Panel glass changes color', icon: 'wb_sunny', correct: false, tag: 'Incorrect' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'DC SPD & AC MCB ratings verified', checked: false },
                { id: 'c2', label: 'MC4 connector waterproof seal clicked', checked: false },
                { id: 'c3', label: 'Roof structure wind-load bolts torqued', checked: false }
            ])
        },
        {
            id: 'track-hvac',
            title: 'HVAC / Split AC Diagnostics & Refrigerant Safety',
            titleHi: 'एसी रिपेयर व गैस चार्जिंग सुरक्षा',
            tag: 'COOLING & APPLIANCE',
            modules: 5,
            duration: '50 mins',
            xp: 380,
            icon: 'ac_unit',
            color: '#06B6D4',
            bg: 'rgba(6, 182, 212, 0.14)',
            badge: 'R32 Safe Tech',
            activeLesson: 'Nitrogen Pressure Leak Test & R32 Vacuuming SOP',
            sops: JSON.stringify([
                { step: 1, title: 'Use Nitrogen—Never Oxygen—for Pressure Test', desc: 'Pressurizing lines with oxygen + compressor oil causes an instant explosion.', icon: 'science' },
                { step: 2, title: 'Pull Deep Vacuum (-30 inHg) Before Charging', desc: 'Moisture in copper pipes freezes capillary tubes and damages inverter compressors.', icon: 'compress' },
                { step: 3, title: 'R32 Mildly Flammable Precautions', desc: 'Ensure room ventilation and zero open flames/sparks when brazing near R32 units.', icon: 'local_fire_department' }
            ]),
            visualQuiz: JSON.stringify({
                question: "Which gas is strictly safe to use for copper pipe leak pressure testing in Split ACs?",
                options: [
                    { id: 'opt1', name: 'Dry Nitrogen (N2) via two-stage regulator', icon: 'verified', correct: true, tag: 'Safe Industry Standard' },
                    { id: 'opt2', name: 'Compressed Oxygen cylinder', icon: 'dangerous', correct: false, tag: 'Explosion Hazard!' }
                ]
            }),
            checklist: JSON.stringify([
                { id: 'c1', label: 'Flaring tool chamfer inspected', checked: false },
                { id: 'c2', label: 'Outdoor unit earthing & bracket anchor checked', checked: false },
                { id: 'c3', label: 'Ampere clamp reading within nameplate limit', checked: false }
            ])
        }
    ];
    for (const t of tracks) {
        const existing = await prisma.skillTrack.findUnique({ where: { id: t.id } });
        if (!existing) {
            await prisma.skillTrack.create({ data: t });
            console.log(`✓ Seeded skill track: ${t.title}`);
        }
    }
    // 3. Seed Shorts
    const shorts = [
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
            availableAudio: JSON.stringify(["हिन्दी", "English", "தமிழ்", "తెలుగు"]),
            xpReward: 20,
            videoBgGradient: "from-amber-950/80 via-red-950/70 to-slate-950",
            simulatedAnimation: "flame_sim",
            quiz: JSON.stringify({
                question: "In the 'PASS' fire safety rule, what does the first 'P' stand for?",
                options: [
                    "Pull the safety pin (सुरक्षा पिन खींचें)",
                    "Push the red lever down (लाल लीवर दबाएं)",
                    "Pour cold water immediately (तुरंत ठंडा पानी डालें)",
                    "Press handle without checking (बिना जांचे हैंडल दबाएं)"
                ],
                correct: 0,
                explanation: "P stands for 'Pull the pin'. This unlocks the trigger mechanism so the fire extinguishing agent can discharge."
            })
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
            availableAudio: JSON.stringify(["हिन्दी", "English", "मराठी", "తెలుగు"]),
            xpReward: 20,
            videoBgGradient: "from-blue-950/80 via-indigo-950/70 to-slate-950",
            simulatedAnimation: "lift_sim",
            quiz: JSON.stringify({
                question: "When lifting a heavy 25kg box from the floor, where should your bending power come from?",
                options: [
                    "Lower back spinal arch (कमर को झुकाकर)",
                    "Knees and thigh muscles with straight back (घुटने मोड़कर और पीठ सीधी रखकर)",
                    "Bending neck forward (गर्दन आगे झुकाकर)",
                    "Lifting with one arm only (सिर्फ एक हाथ से)"
                ],
                correct: 1,
                explanation: "Always bend at your knees and squat while keeping your back straight. Thigh muscles are the strongest and protect your lumbar spine."
            })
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
            availableAudio: JSON.stringify(["हिन्दी", "English", "தமிழ்", "ಕನ್ನಡ"]),
            xpReward: 25,
            videoBgGradient: "from-purple-950/80 via-slate-950 to-emerald-950/60",
            simulatedAnimation: "electric_sim",
            quiz: JSON.stringify({
                question: "Before touching an opened MCB distribution panel, what is the mandatory first step?",
                options: [
                    "Touch with back of hand to test",
                    "Lock-Out Tag-Out (LOTO) & Multimeter zero-voltage check (LOTO व मल्टीमीटर से शून्य वोल्टेज जांच)",
                    "Blow air to remove internal dust",
                    "Switch on main supply to check spark"
                ],
                correct: 1,
                explanation: "Never touch live busbars. Always isolate power with Lock-Out Tag-Out (LOTO) and verify zero potential with a calibrated multimeter."
            })
        }
    ];
    for (const s of shorts) {
        const existing = await prisma.shortVideo.findUnique({ where: { id: s.id } });
        if (!existing) {
            await prisma.shortVideo.create({ data: s });
            console.log(`✓ Seeded short video: ${s.title}`);
        }
    }
    // 4. Seed Jobs
    const jobs = [
        {
            id: 'j1',
            title: 'Senior Industrial Electrician',
            company: 'L&T Construction',
            location: 'Metro Project, Bengaluru',
            salary: '₹28,000 - ₹34,000 / mo',
            badgeRequired: 'Arc Flash Hero (Grade A)',
            openings: '14 Openings',
            type: 'Permanent • PF + ESIC + Free Quarters',
            tradeId: 'electrician',
            verifiedMatch: 98
        },
        {
            id: 'j2',
            title: 'Safety Compliance Supervisor',
            company: 'Tata Projects Ltd',
            location: 'Airport Expansion, Navi Mumbai',
            salary: '₹32,000 - ₹38,000 / mo',
            badgeRequired: 'Zero-Accident Certified',
            openings: '6 Openings',
            type: 'Direct Payroll • Annual Bonus',
            tradeId: 'all',
            verifiedMatch: 94
        },
        {
            id: 'j3',
            title: 'Certified Home Appliance & AC Diagnostic Specialist',
            company: 'Urban Company',
            location: 'Delhi NCR • Hyderabad',
            salary: '₹35,000 - ₹48,000 / mo',
            badgeRequired: 'Electrical / R32 Safe Tech',
            openings: '50+ Openings',
            type: 'Weekly Payouts • Insurance Cover ₹5 Lakh',
            tradeId: 'electrician',
            verifiedMatch: 92
        },
        {
            id: 'j4',
            title: 'Reach Truck & Forklift Operator',
            company: 'Amazon Fulfilment Center',
            location: 'Bhiwandi, Maharashtra',
            salary: '₹22,000 - ₹27,000 / mo',
            badgeRequired: 'WMS & Forklift Certified',
            openings: '25 Openings',
            type: 'Free Transport • Overtime 2X',
            tradeId: 'warehouse',
            verifiedMatch: 95
        },
        {
            id: 'j5',
            title: 'Commercial Plumber & PPR-C Pipe Fitter',
            company: 'Shapoorji Pallonji',
            location: 'Whitefield, Bengaluru',
            salary: '₹24,000 - ₹30,000 / mo',
            badgeRequired: 'Zero-Leak Specialist',
            openings: '12 Openings',
            type: 'Direct Payroll • PF + ESIC + Accommodation',
            tradeId: 'plumber',
            verifiedMatch: 97
        },
        {
            id: 'j6',
            title: 'EV Quick-Commerce Delivery Partner',
            company: 'Zepto / Blinkit Hub',
            location: 'Delhi NCR • Mumbai • Bengaluru',
            salary: '₹24,000 - ₹32,000 / mo',
            badgeRequired: 'EV Safety Pro',
            openings: '100+ Openings',
            type: 'Free Battery Swap • Accidental Cover ₹5 Lakh',
            tradeId: 'delivery',
            verifiedMatch: 96
        }
    ];
    for (const j of jobs) {
        await prisma.jobOpportunity.upsert({
            where: { id: j.id },
            update: { tradeId: j.tradeId, title: j.title, badgeRequired: j.badgeRequired },
            create: j
        });
        console.log(`✓ Seeded job opportunity: ${j.title}`);
    }
    console.log('✅ Seeding completed successfully!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
