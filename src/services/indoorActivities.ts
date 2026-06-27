export type IndoorActivityTag = 'hot' | 'cold';

export interface IndoorActivity {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  description: string;
  steps: string[];
  tags: IndoorActivityTag[];
}

export const INDOOR_ACTIVITIES: IndoorActivity[] = [
  {
    id: 'scent-games',
    title: 'Scent games',
    emoji: '👃',
    summary: 'Hide treats around a room for nose work',
    description:
      'Scent games use your dog\'s natural sniffing instinct to tire them out mentally. A few minutes of nose work can be as tiring as a short walk.',
    steps: [
      'Start in one room with your dog in another area or on a stay.',
      'Hide 5–10 small treats in easy spots — on a chair leg, behind a door, under a mug.',
      'Say "find it" and let your dog search. Praise each find.',
      'Make hides harder over time: under cushions, inside boxes, or on different levels.',
      'Keep sessions to 5–10 minutes so your dog stays engaged and does not get frustrated.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'training',
    title: 'Training session',
    emoji: '🎯',
    summary: 'Short trick or obedience practice in a cool room',
    description:
      'Training burns mental energy and strengthens your bond. Short, positive sessions work best — especially when outdoor exercise is limited.',
    steps: [
      'Pick one or two cues to practice: sit, down, stay, leave it, or a fun trick like spin or paw.',
      'Use small treats and keep sessions to 3–5 minutes.',
      'Reward instantly when your dog gets it right — timing matters more than volume of treats.',
      'End on a success so your dog wants to play again next time.',
      'In hot weather, train in the coolest room with water nearby.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'frozen-kong',
    title: 'Frozen Kong',
    emoji: '🧊',
    summary: 'Stuffed, frozen food toy for long-lasting enrichment',
    description:
      'A Kong or similar toy stuffed with wet food and frozen gives your dog a calming, cooling activity that keeps them occupied indoors.',
    steps: [
      'Stuff a Kong with wet dog food, plain yoghurt, or mashed banana (check foods are safe for your dog).',
      'Plug the small end with peanut butter (xylitol-free) or soft cheese if needed.',
      'Freeze for 2–4 hours or overnight.',
      'Give on a mat or towel in a cool spot — it can get messy as it melts.',
      'Supervise the first few times to ensure your dog chews safely.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'snuffle-mat',
    title: 'Snuffle mat',
    emoji: '🌿',
    summary: 'Fabric mat with hidden treats for foraging',
    description:
      'A snuffle mat is a rubber or fabric base with fleece strips where you hide kibble or treats. Dogs sniff and forage — great low-impact enrichment.',
    steps: [
      'Sprinkle dry treats or kibble into the fleece folds of the mat.',
      'Place the mat on the floor and let your dog sniff out every piece.',
      'No mat? Use a towel folded in layers with treats tucked inside.',
      'Start with easy hides, then bury treats deeper as your dog learns the game.',
      'Wash the mat regularly and adjust portion size so you are not overfeeding.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'indoor-fetch',
    title: 'Indoor fetch',
    emoji: '🎾',
    summary: 'Soft toy fetch on non-slip flooring',
    description:
      'A gentle game of fetch in a hallway or large room lets active dogs burn energy without going outside. Use soft toys to protect floors and furniture.',
    steps: [
      'Clear breakables and choose a hallway or room with grip (avoid slippery tiles).',
      'Use a soft ball or plush toy — not anything hard or bouncy off walls.',
      'Keep throws low and short; 5–10 throws is often enough.',
      'Stop if your dog gets too excited or panting heavily — especially in warm weather.',
      'Mix with a sit or drop before each throw for extra mental work.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'chew-time',
    title: 'Chew time',
    emoji: '🦴',
    summary: 'Safe, size-appropriate chew for calm enrichment',
    description:
      'Chewing is a natural stress reliever for dogs. A appropriate chew toy keeps them settled when walks are not an option.',
    steps: [
      'Choose a chew sized for your dog — big enough that it cannot be swallowed whole.',
      'Options include rubber chew toys, digestible dental chews, or filled bones (ask your vet what suits your dog).',
      'Give the chew in a quiet spot on a bed or mat.',
      'Supervise and remove the chew if pieces break off or it becomes small enough to swallow.',
      'Limit time if your dog is an aggressive chewer to protect teeth.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'grooming-bonding',
    title: 'Grooming & bonding',
    emoji: '💆',
    summary: 'Brush, massage, or calm one-to-one time',
    description:
      'Quiet grooming and gentle massage lower stress and build trust. Ideal when your dog needs to stay cool or warm indoors.',
    steps: [
      'Sit with your dog in a comfortable, calm space.',
      'Brush in the direction of the coat using a brush suited to their fur type.',
      'Check ears, paws, and coat for anything unusual while you groom.',
      'Try slow strokes along the shoulders and chest — many dogs find this relaxing.',
      'Keep sessions short and pair with soft praise; stop if your dog moves away.',
    ],
    tags: ['hot', 'cold'],
  },
  {
    id: 'dig-box',
    title: 'Dig box',
    emoji: '📦',
    summary: 'Cardboard box filled with hidden treats',
    description:
      'A DIY dig box lets dogs scratch and forage safely indoors — useful for breeds that love to dig, without wrecking the garden.',
    steps: [
      'Use a shallow cardboard box or plastic tray.',
      'Fill with scrunched paper, old towels, or dry leaves (if safe and clean).',
      'Hide treats throughout the layers.',
      'Let your dog dig and sniff to find them — supervise to prevent eating paper.',
      'Discard wet or shredded material and make a fresh box next time.',
    ],
    tags: ['hot'],
  },
  {
    id: 'hide-and-seek',
    title: 'Hide and seek',
    emoji: '🙈',
    summary: 'Call your dog between rooms for a fun game',
    description:
      'Hide and seek encourages your dog to use their ears and nose to find you. It is simple, free, and works well in cold or wet weather.',
    steps: [
      'Have someone hold your dog or ask for a stay if they know it.',
      'Hide in another room, behind a door, or under a blanket.',
      'Call their name once in an excited, happy voice.',
      'Celebrate big when they find you with treats or praise.',
      'Increase difficulty gradually — hide farther away or in less obvious spots.',
    ],
    tags: ['cold'],
  },
  {
    id: 'food-puzzles',
    title: 'Food puzzles',
    emoji: '🧩',
    summary: 'Treat-dispensing balls and puzzle feeders',
    description:
      'Puzzle feeders make your dog work for their food, slowing eating and providing mental stimulation without needing outdoor space.',
    steps: [
      'Fill a treat ball, puzzle feeder, or muffin tin (with tennis balls covering cups) with kibble.',
      'Show your dog how it works — roll the ball or lift one cup so a treat falls out.',
      'Let them problem-solve. Start easy so they do not give up.',
      'Use part of their normal meal ration so you are not adding extra calories.',
      'Supervise first use to ensure they do not chew the puzzle itself.',
    ],
    tags: ['cold'],
  },
  {
    id: 'obstacle-course',
    title: 'Indoor obstacle course',
    emoji: '🏃',
    summary: 'Cushions, boxes, and tunnels for gentle exercise',
    description:
      'A homemade obstacle course gives physical and mental exercise indoors when icy paths or cold winds make walks risky.',
    steps: [
      'Line up cushions to step over, a broom across two chairs to crawl under, and a box tunnel.',
      'Lure your dog through with treats — go slowly at first.',
      'Reward each obstacle separately before chaining them together.',
      'Keep jumps low; avoid slippery surfaces and sharp corners.',
      'Sessions of 5–10 minutes are plenty for most dogs.',
    ],
    tags: ['cold'],
  },
  {
    id: 'tug-indoor',
    title: 'Indoor tug',
    emoji: '🪢',
    summary: 'Tug-of-war with rules in a safe space',
    description:
      'Tug is a high-energy indoor game when played with clear rules: your dog releases on cue and play stops if teeth touch skin.',
    steps: [
      'Use a dedicated tug toy — not socks or clothing.',
      'Play in a room with space and good footing.',
      'Teach "drop it" before intense play — swap for a treat if needed.',
      'Keep sessions short (2–3 minutes) and end while your dog still wants more.',
      'Skip tug if your dog guards toys; try fetch or puzzles instead.',
    ],
    tags: ['cold'],
  },
];

export function getIndoorActivitiesForTag(tag: IndoorActivityTag): IndoorActivity[] {
  return INDOOR_ACTIVITIES.filter((activity) => activity.tags.includes(tag));
}

export function getIndoorActivitiesForConditions(
  hot: boolean,
  cold: boolean,
): IndoorActivity[] {
  if (!hot && !cold) {
    return INDOOR_ACTIVITIES.filter(
      (activity) => activity.tags.includes('hot') && activity.tags.includes('cold'),
    );
  }
  if (hot && !cold) return getIndoorActivitiesForTag('hot');
  if (cold && !hot) return getIndoorActivitiesForTag('cold');
  const ids = new Set<string>();
  const combined: IndoorActivity[] = [];
  for (const activity of INDOOR_ACTIVITIES) {
    if ((hot && activity.tags.includes('hot')) || (cold && activity.tags.includes('cold'))) {
      if (!ids.has(activity.id)) {
        ids.add(activity.id);
        combined.push(activity);
      }
    }
  }
  return combined;
}

export function getActivityById(id: string): IndoorActivity | undefined {
  return INDOOR_ACTIVITIES.find((activity) => activity.id === id);
}
