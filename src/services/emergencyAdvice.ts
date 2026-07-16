export interface EmergencyAction {
  title: string;
  detail: string;
}

export interface EmergencyTopic {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  keywords: string[];
  actions: EmergencyAction[];
  doNot: string[];
}

export const EMERGENCY_DISCLAIMER =
  '🚨 CRITICAL DISCLAIMER: This app provides immediate, temporary first-aid steps only. It does not replace professional veterinary care. You must call and transport your dog to an emergency vet immediately.';

export const EMERGENCY_TOPICS: EmergencyTopic[] = [
  {
    id: 'heatstroke',
    title: 'Heatstroke (Overheating)',
    emoji: '🌡️',
    summary: 'Cool first, transport second — RVC protocol',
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
    actions: [
      { title: 'Cool first, transport second', detail: 'Prioritize rapid cooling before moving the dog.' },
      { title: 'Douse with cold water', detail: 'Pour cold tap water entirely over their body.' },
      { title: 'Create air flow', detail: 'Use a fan, air conditioning, or manual fan on the wet dog.' },
      { title: 'Offer cold water', detail: 'Provide small sips of water; do not force them to drink.' },
      { title: 'Keep moving', detail: 'Continue cooling measures during transport to the vet.' },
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
    keywords: ['adder', 'snake', 'viper', 'bite', 'venom', 'reptile', 'adder bite'],
    actions: [
      { title: 'Keep perfectly still', detail: 'Carry your dog to the car to stop venom circulating.' },
      { title: 'Remove collars', detail: 'Take off collars or harnesses if the bite is on the face or neck.' },
      { title: 'Keep wound low', detail: 'If possible, keep the bite site below heart level.' },
      { title: 'Call vet on route', detail: 'Phone ahead so the clinic can prepare antivenom.' },
      { title: 'Take a photo', detail: 'If safe, photograph the snake from a distance for the vet.' },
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
    keywords: ['bee', 'wasp', 'sting', 'insect', 'ant', 'spider', 'swollen face', 'paw sting'],
    actions: [
      { title: 'Scrape the stinger', detail: 'Use a credit card to scrape a bee stinger out; do not squeeze it.' },
      { title: 'Apply ice pack', detail: 'Wrap frozen veggies in a towel and apply to ease swelling.' },
      { title: 'Monitor breathing', detail: 'Watch for sudden facial swelling or breathing difficulties.' },
      { title: 'Call vet for meds', detail: 'Contact a vet for advice on appropriate antihistamine use.' },
    ],
    doNot: ['DO NOT use tweezers to pull a stinger (this squeezes more venom in).'],
  },
  {
    id: 'tick-bites',
    title: 'Tick Bites',
    emoji: '🕷️',
    summary: 'Twist and remove, clean, monitor for illness',
    keywords: ['tick', 'bug', 'parasite', 'bloodsucker', 'deer tick', 'tick removal'],
    actions: [
      { title: 'Use tick tool', detail: 'Twist and pull upward using a dedicated tick removal tool.' },
      { title: 'Pull straight up', detail: 'If using fine tweezers, grasp the head close to skin and pull straight.' },
      { title: 'Clean the area', detail: 'Wash the bite site with pet-safe antiseptic or mild soap.' },
      { title: 'Save the tick', detail: 'Place it in a sealed container in case the vet needs to test it.' },
      { title: 'Monitor for illness', detail: 'Watch for lethargy, lameness, or fever over the next few weeks.' },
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
    keywords: ['fight', 'dog bite', 'bleeding', 'cut', 'wound', 'rip', 'tear', 'scratch'],
    actions: [
      { title: 'Apply firm pressure', detail: 'Use a clean towel to press down on bleeding wounds for 3 minutes.' },
      { title: 'Wash minor cuts', detail: 'Clean shallow wounds with mild soap and warm water.' },
      { title: 'Keep calm', detail: 'Keep the dog stationary to lower blood pressure and bleeding.' },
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
    actions: [
      { title: 'Identify the poison', detail: 'Find the package, wrapper, or plant name immediately.' },
      { title: 'Estimate the amount', detail: 'Work out how much the dog ate and when it happened.' },
      { title: 'Call vet instantly', detail: 'Provide the details to the vet before you leave the house.' },
      { title: 'Collect a sample', detail: 'Take any packaging or remaining plant material to the clinic.' },
      { title: 'Bring vomit sample', detail: 'Collect a sample if the dog has already vomited.' },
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
    actions: [
      { title: 'Open the mouth', detail: 'Safely pull the jaws apart to check for a visible object.' },
      { title: 'Swipe the object', detail: 'Use your fingers in a sweeping motion only if the object is loose.' },
      { title: 'Perform chest thrusts', detail: 'Place hands on both sides of the ribcage and squeeze sharply.' },
      { title: 'Use gravity', detail: 'Lift small dogs by their hind legs to let gravity help.' },
      { title: 'Go to vet', detail: 'Travel to the emergency clinic immediately, even if the object dislodges.' },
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
      { title: 'Watch for fit', detail: 'Seek a vet immediately if the dog twitches, vomits, or collapses.' },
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
    const haystack = [
      topic.title,
      topic.summary,
      ...topic.keywords,
    ]
      .join(' ')
      .toLowerCase();

    if (haystack.includes(normalized)) return true;
    return topic.keywords.some(
      (keyword) => keyword.includes(normalized) || fuzzyContains(keyword, normalized),
    );
  });
}
