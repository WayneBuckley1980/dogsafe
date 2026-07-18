export interface EmergencyAction {
  title: string;
  detail: string;
}

export interface CprBodyTypeGuide {
  id: string;
  label: string;
  positioning: string;
  compressionTechnique: string;
}

export interface DehydrationTriageStep {
  id: string;
  step: string;
  howTo: string;
  flagIf: string;
}

export type EmergencyModuleType = 'standard' | 'cpr' | 'dehydration';

export interface EmergencyTopic {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  coreRule?: string;
  keywords: string[];
  actions: EmergencyAction[];
  doNot: string[];
  /** Show persistent "seek immediate vet care" banner when this topic is open. */
  requiresImmediateVet?: boolean;
  moduleType?: EmergencyModuleType;
  cprBodyTypes?: CprBodyTypeGuide[];
  dehydrationTriage?: DehydrationTriageStep[];
}

export const EMERGENCY_DISCLAIMER =
  '🚨 CRITICAL DISCLAIMER: This app provides immediate, temporary first-aid steps only. It does not replace professional veterinary care. You must call and transport your dog to an emergency vet immediately.';

export const SEEK_IMMEDIATE_VET_BANNER =
  '⚠️ SEEK IMMEDIATE VET CARE — Do not delay. Call your vet or emergency clinic now and transport your dog.';

/** Search terms that trigger the critical vet-care banner. */
export const CRITICAL_EMERGENCY_TERMS = [
  'spurting',
  'arterial',
  'unconscious',
  'collapse',
  'not breathing',
  'cpr',
  'severe bleed',
  'large burn',
  'grey gums',
  'blue gums',
  'unresponsive',
  'sunken eyes',
];

export const EMERGENCY_TOPICS: EmergencyTopic[] = [
  {
    id: 'severe-bleeding',
    title: 'Severe Bleeding',
    emoji: '🩸',
    summary: 'Direct pressure first — RVC wound care protocol',
    coreRule: 'Control fluid loss immediately through direct pressure.',
    keywords: [
      'bleeding',
      'blood',
      'severe bleed',
      'spurting',
      'arterial',
      'hemorrhage',
      'cut',
      'wound',
      'gash',
      'deep cut',
    ],
    requiresImmediateVet: true,
    actions: [
      {
        title: 'Apply direct pressure',
        detail: 'Use a clean cloth, towel, or sterile gauze. Press firmly and continuously for at least 3 full minutes.',
      },
      {
        title: 'Layering protocol',
        detail: 'If blood soaks through, do NOT remove the cloth. Add a second clean layer on top and keep pressing.',
      },
      {
        title: 'Elevate the limb',
        detail: 'If bleeding is on a paw or leg, gently raise it above heart level to slow blood flow.',
      },
      {
        title: 'Bandage when slowing',
        detail: 'Wrap firmly once bleeding slows. You should fit two fingers under the bandage.',
      },
      {
        title: 'Arterial bleeding warning',
        detail: 'If blood is spurting or bright red, apply maximum pressure and go to a vet immediately.',
      },
    ],
    doNot: [
      'DO NOT remove soaked dressings (this tears away forming clots).',
      'DO NOT use a tourniquet unless a vet instructs you by phone.',
      'DO NOT probe or poke deep puncture wounds.',
    ],
  },
  {
    id: 'burns-scalds',
    title: 'Burns & Scalds',
    emoji: '🔥',
    summary: 'Cool with running water — never use ice or butter',
    coreRule: 'Cool the burn quickly but safely. Do not apply home remedies.',
    keywords: ['burn', 'scald', 'hot', 'boiling', 'steam', 'chemical burn', 'fire', 'heated'],
    requiresImmediateVet: true,
    actions: [
      {
        title: 'Cool water flush',
        detail: 'Run cool, clean, slow water over the burn for at least 10 continuous minutes.',
      },
      {
        title: 'Cover loosely',
        detail: 'Protect the cooled area with a clean, damp cloth or cling film during transport.',
      },
      {
        title: 'Call your vet',
        detail: 'Phone ahead — burns need professional assessment even if they look mild.',
      },
    ],
    doNot: [
      'DO NOT use ice or ice baths (causes tissue damage and shock).',
      'DO NOT apply butter, oils, or ointments (traps heat inside).',
      'DO NOT apply tight or adhesive bandages directly to the burn.',
    ],
  },
  {
    id: 'collapse-unconscious',
    title: 'Collapse & Unconsciousness',
    emoji: '😵',
    summary: 'Keep still, warm, and protect the spine — RSPCA triage',
    coreRule: 'Keep the dog still and warm. Protect the spine.',
    keywords: [
      'collapse',
      'collapsed',
      'unconscious',
      'unresponsive',
      'passed out',
      'not moving',
      'limp',
      'fainted',
      'trauma',
      'hit by car',
    ],
    requiresImmediateVet: true,
    actions: [
      {
        title: 'Check responsiveness',
        detail: 'Gently call their name or pinch a toe. Note if they respond at all.',
      },
      {
        title: 'Spine safety',
        detail: 'If trauma is suspected, do NOT move the dog unless absolutely necessary.',
      },
      {
        title: 'Board transport',
        detail: 'Slide a flat board underneath if you must move them to the car.',
      },
      {
        title: 'Clear the airway',
        detail: 'Gently pull the tongue forward. Clear visible vomit or liquid from the mouth.',
      },
      {
        title: 'Recovery position',
        detail: 'If unconscious but breathing, lie them on their side with head slightly raised.',
      },
      {
        title: 'Prevent heat loss',
        detail: 'Wrap in a light blanket. Do not use external heat packs.',
      },
    ],
    doNot: [
      'DO NOT force water into an unconscious dog.',
      'DO NOT move a dog after a fall or road accident without spine support.',
      'DO NOT leave the dog alone even for a moment.',
    ],
  },
  {
    id: 'cpr',
    title: 'CPR (Cardiac Arrest)',
    emoji: '❤️‍🩹',
    summary: '30 compressions, 2 breaths — RVC resuscitation guidance',
    coreRule: 'Alternate 30 rapid chest compressions with 2 rescue breaths.',
    keywords: ['cpr', 'cardiac', 'not breathing', 'no pulse', 'resuscitation', 'heart stopped'],
    requiresImmediateVet: true,
    moduleType: 'cpr',
    cprBodyTypes: [
      {
        id: 'most-dogs',
        label: 'Most dogs',
        positioning: 'Lie the dog on their right side on a firm, flat surface.',
        compressionTechnique:
          'Place hands on the widest part of the chest. Compress 1/3 to 1/2 chest width deep.',
      },
      {
        id: 'barrel-chest',
        label: 'Barrel-chested (Bulldogs)',
        positioning: 'Lie the dog flat on their back.',
        compressionTechnique: 'Place hands directly over the sternum. Compress 1/3 to 1/2 chest width.',
      },
      {
        id: 'deep-chest',
        label: 'Deep-chested (Greyhounds)',
        positioning: 'Lie on right side on a firm surface.',
        compressionTechnique: 'Stack hands directly over the heart. Compress 1/3 to 1/2 chest width.',
      },
      {
        id: 'small-dogs',
        label: 'Small dogs & puppies',
        positioning: 'Cup the chest in one hand or use two fingers on the sternum.',
        compressionTechnique: 'One-handed wrap compression — squeeze the chest between thumb and fingers.',
      },
    ],
    actions: [
      {
        title: 'Compression rate',
        detail: 'Push 100–120 times per minute — match the rhythm of "Staying Alive". Count exactly 30 compressions.',
      },
      {
        title: 'Rescue breaths',
        detail: 'Seal your mouth over the nose. Give 2 quick breaths and watch for chest rise.',
      },
      {
        title: 'Cycle',
        detail: 'Repeat: 30 compressions → 2 breaths. Swap roles every 2 minutes if someone can help.',
      },
      {
        title: 'Transport',
        detail: 'Continue CPR during transport to the emergency vet if possible.',
      },
    ],
    doNot: [
      'DO NOT stop CPR until a vet takes over or the dog starts breathing on their own.',
      'DO NOT delay calling the emergency clinic while starting compressions.',
    ],
  },
  {
    id: 'dehydration',
    title: 'Dehydration Triage',
    emoji: '💧',
    summary: 'Skin, gums, and capillary refill checks — RSPCA hydration guidance',
    coreRule: 'Assess hydration before offering fluids. Never force fluids on a lethargic or vomiting dog.',
    keywords: [
      'dehydrated',
      'dehydration',
      'dry gums',
      'tacky gums',
      'sunken eyes',
      'not drinking',
      'thirsty',
      'fluid',
    ],
    moduleType: 'dehydration',
    dehydrationTriage: [
      {
        id: 'skin-turgor',
        step: 'Skin turgor test',
        howTo: 'Pinch the scruff on the back of the neck and release.',
        flagIf: 'Skin stays tented or sinks back slowly (more than 2 seconds).',
      },
      {
        id: 'crt',
        step: 'Capillary refill time (CRT)',
        howTo: 'Press a finger on the gums until they turn white, then release.',
        flagIf: 'Gums take more than 2 seconds to return to pink.',
      },
      {
        id: 'gums',
        step: 'Tacky gums check',
        howTo: 'Run a clean finger along the gums.',
        flagIf: 'Gums feel dry, sticky, or tacky instead of moist.',
      },
    ],
    actions: [
      {
        title: 'Offer water slowly',
        detail: 'Give a few tablespoons every 15 minutes. Warn against rapid gulping.',
      },
      {
        title: 'Safe electrolytes',
        detail: 'Unflavoured oral rehydration solution or canine electrolyte powder may help — ask your vet first.',
      },
      {
        title: 'Seek vet care',
        detail: 'Moderate or severe dehydration needs intravenous fluids from a vet.',
      },
    ],
    doNot: [
      'DO NOT force fluids via syringe if the dog is lethargic or vomiting (aspiration risk).',
      'DO NOT give salty broths or human sports drinks without vet advice.',
    ],
  },
  {
    id: 'heatstroke',
    title: 'Heatstroke (Overheating)',
    emoji: '🌡️',
    summary: 'Cool first, transport second — RVC protocol',
    coreRule: 'Cool first, transport second — rapid cooling saves lives.',
    keywords: [
      'heat',
      'hot',
      'panting',
      'sun',
      'summer',
      'collapse',
      'overheating',
      'warm',
      'heatstroke',
    ],
    requiresImmediateVet: true,
    actions: [
      { title: 'Move to shade', detail: 'Get the dog out of the sun or hot car immediately.' },
      { title: 'Cool first, transport second', detail: 'Prioritize rapid cooling before moving the dog far.' },
      { title: 'Douse with cold water', detail: 'Pour cold tap water entirely over their body.' },
      { title: 'Create air flow', detail: 'Use a fan, air conditioning, or manual fan on the wet dog.' },
      { title: 'Offer cold water', detail: 'Provide small sips of water; do not force them to drink.' },
      { title: 'Keep cooling in transit', detail: 'Continue cooling measures during transport to the vet.' },
      { title: 'Phone the vet en route', detail: 'Call ahead so the clinic can prepare for arrival.' },
    ],
    doNot: [
      'DO NOT wrap the dog in wet towels (this traps heat).',
      'DO NOT use ice-cube baths (blood vessels constrict and slow internal cooling).',
      'DO NOT force water down an unconscious dog\'s throat.',
    ],
  },
  {
    id: 'snake-bite',
    title: 'Snake Bite (Adder)',
    emoji: '🐍',
    summary: 'Keep still, call vet en route — RSPCA / PDSA protocol',
    coreRule: 'Keep the dog still to slow venom spread.',
    keywords: ['adder', 'snake', 'viper', 'bite', 'venom', 'reptile', 'adder bite'],
    requiresImmediateVet: true,
    actions: [
      { title: 'Keep perfectly still', detail: 'Carry your dog to the car to stop venom circulating.' },
      { title: 'Remove collars', detail: 'Take off collars or harnesses if the bite is on the face or neck.' },
      { title: 'Keep wound low', detail: 'If possible, keep the bite site below heart level.' },
      { title: 'Call vet on route', detail: 'Phone ahead so the clinic can prepare antivenom.' },
      { title: 'Take a photo', detail: 'If safe, photograph the snake from a distance for the vet.' },
      { title: 'Note the time', detail: 'Tell the vet exactly when the bite happened.' },
    ],
    doNot: [
      'DO NOT apply a tourniquet or tight bandage.',
      'DO NOT cut the wound or suck out the venom.',
      'DO NOT wash the bite site (residual venom helps identify the snake).',
    ],
  },
  {
    id: 'insect-stings',
    title: 'Insect Bites/Stings',
    emoji: '🐝',
    summary: 'Scrape stinger, ice pack, monitor breathing',
    coreRule: 'Remove the stinger without squeezing more venom in.',
    keywords: ['bee', 'wasp', 'sting', 'insect', 'ant', 'spider', 'swollen face', 'paw sting'],
    actions: [
      { title: 'Move to safety', detail: 'Leave the area to avoid further stings.' },
      { title: 'Scrape the stinger', detail: 'Use a credit card to scrape a bee stinger out; do not squeeze it.' },
      { title: 'Apply ice pack', detail: 'Wrap frozen veggies in a towel and apply to ease swelling.' },
      { title: 'Monitor breathing', detail: 'Watch for sudden facial swelling or breathing difficulties.' },
      { title: 'Call vet for meds', detail: 'Contact a vet for advice on appropriate antihistamine use.' },
      { title: 'Go immediately if swelling spreads', detail: 'Facial swelling or wheezing needs urgent vet care.',
      },
    ],
    doNot: ['DO NOT use tweezers to pull a stinger (this squeezes more venom in).'],
  },
  {
    id: 'tick-bites',
    title: 'Tick Bites',
    emoji: '🕷️',
    summary: 'Twist and remove, clean, monitor for illness',
    coreRule: 'Remove the tick cleanly without squeezing its body.',
    keywords: ['tick', 'bug', 'parasite', 'bloodsucker', 'deer tick', 'tick removal'],
    actions: [
      { title: 'Use a tick tool', detail: 'Twist and pull upward using a dedicated tick removal tool.' },
      { title: 'Pull straight up', detail: 'If using fine tweezers, grasp close to the skin and pull straight.' },
      { title: 'Clean the area', detail: 'Wash the bite site with pet-safe antiseptic or mild soap.' },
      { title: 'Save the tick', detail: 'Place it in a sealed container in case the vet needs to test it.' },
      { title: 'Monitor for illness', detail: 'Watch for lethargy, lameness, or fever over the next few weeks.' },
      { title: 'Contact your vet', detail: 'Report tick bites if your dog seems unwell afterward.' },
    ],
    doNot: [
      'DO NOT squeeze, burn, or cover the tick in petroleum jelly (this forces toxins into the dog).',
    ],
  },
  {
    id: 'dog-bite-wounds',
    title: 'Dog Bite Wounds',
    emoji: '🩹',
    summary: 'Pressure, calm, vet for deep wounds',
    coreRule: 'Apply firm pressure to control bleeding from bite wounds.',
    keywords: ['fight', 'dog bite', 'bleeding', 'cut', 'wound', 'rip', 'tear', 'scratch'],
    actions: [
      { title: 'Apply firm pressure', detail: 'Use a clean towel to press on bleeding wounds for 3 minutes.' },
      { title: 'Wash minor cuts', detail: 'Clean shallow wounds with mild soap and warm water.' },
      { title: 'Keep calm', detail: 'Keep the dog stationary to lower blood pressure and bleeding.' },
      { title: 'Check depth', detail: 'Deep punctures and tears need a vet — bacteria trap easily.' },
      { title: 'Call your vet', detail: 'Bite wounds often need antibiotics even if they look small.' },
    ],
    doNot: [
      'DO NOT poke or probe deep puncture wounds.',
      'DO NOT apply human antiseptic creams or chemicals.',
    ],
  },
  {
    id: 'poisoning',
    title: 'Ingestion / Poisoning',
    emoji: '☠️',
    summary: 'Identify poison, call vet instantly',
    coreRule: 'Identify what was eaten and call your vet before doing anything else.',
    keywords: [
      'poison',
      'chocolate',
      'grapes',
      'raisins',
      'onions',
      'xylitol',
      'antifreeze',
      'slug bait',
      'rat poison',
      'weedkiller',
      'ibuprofen',
      'paracetamol',
      'ate',
      'ingestion',
      'toxic',
    ],
    requiresImmediateVet: true,
    actions: [
      { title: 'Identify the poison', detail: 'Find the package, wrapper, or plant name immediately.' },
      { title: 'Estimate the amount', detail: 'Work out how much the dog ate and when it happened.' },
      { title: 'Call vet instantly', detail: 'Provide the details to the vet before you leave the house.' },
      { title: 'Collect a sample', detail: 'Take any packaging or remaining plant material to the clinic.' },
      { title: 'Bring vomit sample', detail: 'Collect a sample if the dog has already vomited.' },
      { title: 'Do not wait', detail: 'Many toxins need treatment before symptoms appear.' },
    ],
    doNot: [
      'DO NOT induce vomiting unless a vet specifically tells you to do so.',
      'DO NOT give milk, salt water, or home remedies.',
      'DO NOT wait for symptoms to show before acting.',
    ],
  },
  {
    id: 'choking',
    title: 'Choking',
    emoji: '🆘',
    summary: 'Open mouth, chest thrusts, go to vet',
    coreRule: 'Clear the airway only if you can see the object.',
    keywords: [
      'choking',
      'chokking',
      'ball',
      'stick',
      'bone',
      'throat',
      'coughing',
      "can't breathe",
      'gasping',
      'airway',
      'snak',
    ],
    requiresImmediateVet: true,
    actions: [
      { title: 'Open the mouth', detail: 'Safely pull the jaws apart to check for a visible object.' },
      { title: 'Swipe the object', detail: 'Use your fingers in a sweeping motion only if the object is loose.' },
      { title: 'Perform chest thrusts', detail: 'Place hands on both sides of the ribcage and squeeze sharply inward.' },
      { title: 'Use gravity (small dogs)', detail: 'Lift small dogs by their hind legs to let gravity help dislodge objects.' },
      { title: 'Go to vet immediately', detail: 'Travel to the emergency clinic even if the object dislodges.' },
      { title: 'Phone en route', detail: 'Call ahead so the vet can check for airway damage.' },
    ],
    doNot: [
      'DO NOT push your fingers straight down the throat (this forces the object deeper).',
      'DO NOT pull a stick out if it is impaled in the throat.',
      'DO NOT leave the dog alone for a single second.',
    ],
  },
  {
    id: 'seasonal-risks',
    title: 'Alabama Rot & Blue-Green Algae',
    emoji: '🦠',
    summary: 'Mud wash, avoid toxic water — seasonal prevention',
    coreRule: 'Wash mud off after woodland walks and avoid stagnant water.',
    keywords: [
      'mud',
      'rot',
      'sore',
      'skin ulcer',
      'lake',
      'scum',
      'pond',
      'algae',
      'blue green algae',
      'crgv',
      'alabama rot',
    ],
    actions: [
      { title: 'Wash mud off', detail: 'Wash all woodland mud off your dog immediately after walks.' },
      { title: 'Check for sores', detail: 'Regularly check paws, legs, and belly for unexplained skin ulcers.' },
      { title: 'Monitor kidneys', detail: 'Look out for sudden vomiting, lethargy, or loss of appetite.' },
      { title: 'Avoid toxic lakes', detail: 'Keep dogs out of water with green flakes or brown foam.' },
      { title: 'Rinse immediately', detail: 'Wash the dog with clean water if they touch algae.' },
      { title: 'Watch for collapse', detail: 'Seek a vet immediately if the dog twitches, vomits, or collapses.' },
    ],
    doNot: [
      'DO NOT let your dog lick their fur or paws after walking through deep winter mud.',
      'DO NOT let your dog drink from stagnant water or lakes with visible scum.',
    ],
  },
];

export function getEmergencyTopicById(id: string): EmergencyTopic | undefined {
  return EMERGENCY_TOPICS.find((topic) => topic.id === id);
}

/** Simple fuzzy match: query chars appear in order within target. */
function fuzzyContains(target: string, query: string): boolean {
  if (!query) return true;
  let index = 0;
  for (const char of target) {
    if (char === query[index]) index += 1;
    if (index >= query.length) return true;
  }
  return false;
}

export function searchEmergencyTopics(query: string): EmergencyTopic[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  return EMERGENCY_TOPICS.filter((topic) => {
    const haystack = [topic.title, topic.summary, ...topic.keywords].join(' ').toLowerCase();

    if (haystack.includes(normalized)) return true;
    return topic.keywords.some(
      (keyword) => keyword.includes(normalized) || fuzzyContains(keyword, normalized),
    );
  });
}

export function shouldShowCriticalVetBanner(
  searchQuery: string,
  selectedTopic: EmergencyTopic | null,
  dehydrationFlagsActive = false,
): boolean {
  if (dehydrationFlagsActive) return true;
  if (selectedTopic?.requiresImmediateVet) return true;

  const normalized = searchQuery.trim().toLowerCase();
  if (!normalized) return false;

  return CRITICAL_EMERGENCY_TERMS.some(
    (term) => normalized.includes(term) || term.includes(normalized),
  );
}
