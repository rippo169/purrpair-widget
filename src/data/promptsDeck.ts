export interface PromptTemplate {
  category: 'Fun' | 'Deep' | 'Memories' | 'Future';
  text: string;
}

export const BONDING_PROMPTS: PromptTemplate[] = [
  { category: 'Fun', text: 'If we could teleport anywhere for dinner tonight, where are we going and what are we ordering?' },
  { category: 'Deep', text: 'What is one small thing I did recently that made you feel genuinely loved?' },
  { category: 'Memories', text: 'What is a tiny random moment from our early days together that you still smile about?' },
  { category: 'Future', text: 'Describe our dream cozy Sunday morning five years from now.' },
  { category: 'Fun', text: 'If our relationship were a cozy pixel video game, what would the title and quest be?' },
  { category: 'Deep', text: 'When you feel overwhelmed or tired, what is the best way I can comfort you?' },
  { category: 'Memories', text: 'Which date we have been on so far felt the most effortlessly happy?' },
  { category: 'Future', text: 'What is one skill, hobby, or recipe you want us to learn together this year?' },
  { category: 'Fun', text: 'If we adopted two cats tomorrow, what ridiculous names would we give them?' },
  { category: 'Deep', text: 'What is something you have been quietly proud of lately that I should celebrate with you?' },
  { category: 'Memories', text: 'What song, smell, or food instantly reminds you of me?' },
  { category: 'Future', text: 'Where should our next mini-getaway or staycation be, and what is rule #1 of the trip?' },
  { category: 'Fun', text: 'What movie or show universe would we survive the longest in as a duo?' },
  { category: 'Deep', text: 'What is a habit of mine that you secretly find adorable?' },
  { category: 'Memories', text: 'When did you first realize you really liked spending time with me?' },
  { category: 'Future', text: 'What tradition should we invent and repeat every single year on our anniversary?' },
  { category: 'Fun', text: 'You have 10 minutes and unlimited budget to build our ultimate snack fort — what goes inside?' },
  { category: 'Deep', text: 'What is one goal for this month that we can cheer each other on for?' },
  { category: 'Memories', text: 'What is the funniest inside joke or awkward moment we have ever shared?' },
  { category: 'Future', text: 'If we designed our dream shared study/gaming desk corner, what would it look like?' },
  { category: 'Fun', text: 'Which season matches my personality best, and which season matches yours?' },
  { category: 'Deep', text: 'What is something you want to experience more of together in the next few months?' },
  { category: 'Memories', text: 'What photo of us is your all-time favorite and why?' },
  { category: 'Future', text: 'If we wrote a letter to ourselves one year from today, what would you hope it says?' },
  { category: 'Fun', text: 'What late-night craving should we definitely go hunt down on our next date?' },
  { category: 'Deep', text: 'How have we grown closer compared to six months ago?' },
  { category: 'Memories', text: 'What compliment from me has stuck with you the longest?' },
  { category: 'Future', text: 'What is one bucket-list concert, festival, or night market we must visit together?' },
  { category: 'Fun', text: 'If I were a cozy drink at a cafe, what would my order name and ingredients be?' },
  { category: 'Deep', text: 'What does a truly restful, recharged weekend look like for you?' },
  { category: 'Memories', text: 'Tell me about a time I made you laugh when you really needed it.' },
  { category: 'Future', text: 'What small daily ritual would make busy weeks feel softer for both of us?' },
];

export function getDailyPromptForDate(dateStr: string): PromptTemplate {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return BONDING_PROMPTS[hash % BONDING_PROMPTS.length];
}
