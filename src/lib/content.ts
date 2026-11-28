import { ContributionCategory } from "./types";

export interface HistoryTimelineEntry {
  id: string;
  theme: string;
  eraLabel: string;
  summary: string;
  researchFocus: string;
  citationSlot: string;
  status: "Placeholder — Research In Progress";
}

export const HISTORY_TIMELINE_PLACEHOLDERS: HistoryTimelineEntry[] = [
  {
    id: "education-restrictions",
    theme: "Restrictions on Education",
    eraLabel: "Archival Domain I",
    summary:
      "Formal exclusion of women and girls from literacy, academies, universities, and sacred scholarship across diverse civilizations.",
    researchFocus:
      "Document legal decrees, religious edicts, and informal underground schools created by women.",
    citationSlot: "[Primary sources & regional case studies pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "political-exclusion",
    theme: "Political Exclusion",
    eraLabel: "Archival Domain II",
    summary:
      "Codified exclusion from councils, assemblies, courts, treaties, and civic lawmaking.",
    researchFocus:
      "Examine where women held sovereign or council authority and how patriarchal codes displaced or restricted it.",
    citationSlot: "[Constitutional & historical archives pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "voting-rights",
    theme: "Denial of Voting Rights",
    eraLabel: "Archival Domain III",
    summary:
      "Centuries in which citizenship and suffrage were defined strictly around male property holders or male subjects.",
    researchFocus:
      "Map regional timelines of suffrage struggles, including racialized and class-based exclusions within suffrage.",
    citationSlot: "[Legislative & suffrage records pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "property-inheritance",
    theme: "Property & Inheritance Restrictions",
    eraLabel: "Archival Domain IV",
    summary:
      "Legal doctrines treating women as legal dependents unable to own land, inherit estates, sign contracts, or keep wages.",
    researchFocus:
      "Compare customary inheritance systems (including matrilineal societies) with codifications that stripped property rights.",
    citationSlot: "[Legal codes & comparative studies pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "forced-marriage",
    theme: "Forced Marriage & Kinship Control",
    eraLabel: "Archival Domain V",
    summary:
      "Systems transferring guardianship over a woman's body, labor, and consent between families without her agency.",
    researchFocus:
      "Trace historical norms around child marriage, bride-price, dowry coercion, and women's legal resistance.",
    citationSlot: "[Anthropological & legal records pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "reproductive-control",
    theme: "Reproductive Control",
    eraLabel: "Archival Domain VI",
    summary:
      "State, familial, and religious regulation of fertility, childbirth, contraception, and bodily autonomy.",
    researchFocus:
      "Document midwives' knowledge, criminalization of reproductive self-determination, and forced sterilization histories.",
    citationSlot: "[Medical & social history citations pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "sexual-violence",
    theme: "Sexual Violence & Legal Impunity",
    eraLabel: "Archival Domain VII",
    summary:
      "The historical treatment of sexual violence as a property offense against fathers or husbands rather than a crime against a person.",
    researchFocus:
      "Examine wartime violence, domestic impunity laws, and survivor-led movements to redefine consent and justice.",
    citationSlot: "[Legal history & tribunal records pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "slavery-exploitation",
    theme: "Slavery, Indenture & Labor Exploitation",
    eraLabel: "Archival Domain VIII",
    summary:
      "Intersection of enslavement, caste, domestic servitude, and unpaid reproductive labor carried disproportionately by women.",
    researchFocus:
      "Center narratives of enslaved, indentured, and working-class women whose labor sustained empires and households.",
    citationSlot: "[Oral histories & labor archives pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "profession-exclusion",
    theme: "Exclusion from Professions",
    eraLabel: "Archival Domain IX",
    summary:
      "Guild bans, licensing barriers, and institutional gatekeeping keeping women out of medicine, law, science, and trade.",
    researchFocus:
      "Trace how women practiced informally and fought to enter guilds, laboratories, and courts.",
    citationSlot: "[Guild & university archives pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "religious-restrictions",
    theme: "Religious Restrictions",
    eraLabel: "Archival Domain X",
    summary:
      "Prohibitions barring women from priesthood, scriptural interpretation, ritual leadership, or theological authority.",
    researchFocus:
      "Investigate both patriarchal restrictions and traditions where women served as priestesses, mystics, or reformers.",
    citationSlot: "[Theological & textual histories pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "colonial-oppression",
    theme: "Colonial Oppression",
    eraLabel: "Archival Domain XI",
    summary:
      "How imperial conquest dismantled indigenous gender balances, imposed Victorian or colonial legal codes, and exploited colonized women.",
    researchFocus:
      "Gather scholarship on colonized women's dual resistance against empire and imposed domestic hierarchies.",
    citationSlot: "[Postcolonial & indigenous archives pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "feminist-movements",
    theme: "Organized Movements for Liberation",
    eraLabel: "Archival Domain XII",
    summary:
      "Global waves and independent regional movements demanding dignity, education, bodily autonomy, and political voice.",
    researchFocus:
      "Include non-Western, abolitionist, labor, and grassroots women's movements alongside well-known charters.",
    citationSlot: "[Movement manifestos & regional histories pending verification]",
    status: "Placeholder — Research In Progress",
  },
  {
    id: "women-who-challenged",
    theme: "Women Who Challenged These Systems",
    eraLabel: "Archival Domain XIII",
    summary:
      "Individual and collective acts of defiance — in philosophy, law, strikes, kitchens, monasteries, and public squares.",
    researchFocus:
      "Preserve named and unnamed acts of refusal that proved existing hierarchies were neither natural nor permanent.",
    citationSlot: "[Biographical & oral archives pending verification]",
    status: "Placeholder — Research In Progress",
  },
];

export const WOMAN_CATEGORIES = [
  "Thinkers",
  "Scientists",
  "Revolutionaries",
  "Leaders",
  "Mothers",
  "Teachers",
  "Activists",
  "Artists",
  "Workers",
  "Survivors",
  "Ordinary women whose stories disappeared from history",
] as const;

export type WomanCategory = (typeof WOMAN_CATEGORIES)[number];

export interface WomanPlaceholderCard {
  id: string;
  slotTitle: string;
  civilizationRegion: string;
  periodPlaceholder: string;
  category: WomanCategory;
  archivalPrompt: string;
  citationStatus: string;
}

export const WOMEN_ARCHIVE_PLACEHOLDERS: WomanPlaceholderCard[] = [
  {
    id: "mesopotamia-poet-thinker",
    slotTitle: "Ancient Philosopher, Poet, or Scribe",
    civilizationRegion: "Ancient Mesopotamia / Near East",
    periodPlaceholder: "c. 3rd–1st Millennium BCE (Placeholder)",
    category: "Thinkers",
    archivalPrompt:
      "Dedicated archival slot for early temple scholars, philosophers, and the first named authors in recorded human history.",
    citationStatus: "Awaiting verified archival entry & translation notes",
  },
  {
    id: "south-asia-mathematician-scientist",
    slotTitle: "Scholar of Natural Philosophy & Astronomy",
    civilizationRegion: "South Asia / Mediterranean Antiquity",
    periodPlaceholder: "Antiquity – Classical Era (Placeholder)",
    category: "Scientists",
    archivalPrompt:
      "Reserved for women who contributed to medicine, mathematics, astronomy, and botany despite institutional exclusion.",
    citationStatus: "Awaiting verified historical bibliography",
  },
  {
    id: "west-africa-sovereign-leader",
    slotTitle: "Council Elder, Diplomat, or Sovereign",
    civilizationRegion: "West & Central Africa",
    periodPlaceholder: "Pre-colonial & Early Modern Era (Placeholder)",
    category: "Leaders",
    archivalPrompt:
      "Slot for queen mothers, military strategists, and dual-sex governance leaders who resisted colonial encroachment.",
    citationStatus: "Awaiting oral & archival source verification",
  },
  {
    id: "latin-america-revolutionary",
    slotTitle: "Anti-Colonial & Abolitionist Insurgent",
    civilizationRegion: "Andean & Caribbean Americas",
    periodPlaceholder: "18th – 19th Century (Placeholder)",
    category: "Revolutionaries",
    archivalPrompt:
      "Reserved for indigenous, enslaved, and mestiza women who organized uprisings and carried underground resistance.",
    citationStatus: "Awaiting primary historical documentation",
  },
  {
    id: "east-asia-educator-writer",
    slotTitle: "Educator & Keeper of Written Tradition",
    civilizationRegion: "East Asia",
    periodPlaceholder: "Imperial & Modern Transitions (Placeholder)",
    category: "Teachers",
    archivalPrompt:
      "Dedicated to women who taught literacy in secret, preserved vernacular scripts, and founded early schools for girls.",
    citationStatus: "Awaiting verified historical entry",
  },
  {
    id: "middle-east-artist-mystic",
    slotTitle: "Poet, Mystic, or Patron of Learning",
    civilizationRegion: "MENA & Islamicate World",
    periodPlaceholder: "Medieval – Early Modern Era (Placeholder)",
    category: "Artists",
    archivalPrompt:
      "Placeholder for women who shaped philosophy, architecture, poetry, and spiritual scholarship across centuries.",
    citationStatus: "Awaiting verified citation",
  },
  {
    id: "industrial-labor-organizer",
    slotTitle: "Textile Worker & Strike Organizer",
    civilizationRegion: "Global Industrializing Cities",
    periodPlaceholder: "19th – 20th Century (Placeholder)",
    category: "Workers",
    archivalPrompt:
      "For factory workers, agricultural laborers, and domestic workers who risked livelihood to demand humane conditions.",
    citationStatus: "Awaiting labor archive citation",
  },
  {
    id: "indigenous-activist-land",
    slotTitle: "Defender of Land, Water & Kinship",
    civilizationRegion: "Indigenous Nations Worldwide",
    periodPlaceholder: "Colonial – Contemporary Era (Placeholder)",
    category: "Activists",
    archivalPrompt:
      "Slot for women defending ecological commons, treaties, and cultural continuity across generations.",
    citationStatus: "Awaiting community-verified record",
  },
  {
    id: "unnamed-mothers-caregivers",
    slotTitle: "The Unnamed Caregivers & Mothers",
    civilizationRegion: "Every Civilization",
    periodPlaceholder: "Across All Human History",
    category: "Mothers",
    archivalPrompt:
      "A permanent memorial slot for mothers who nourished, protected, and passed down language and moral memory without leaving a signature.",
    citationStatus: "Living oral memory — open to contributor tributes",
  },
  {
    id: "unnamed-survivors",
    slotTitle: "Those Who Endured Unrecorded Violence",
    civilizationRegion: "Every Civilization",
    periodPlaceholder: "Across All Human History",
    category: "Survivors",
    archivalPrompt:
      "Honoring women who survived war, displacement, captivity, and silence so that future generations could speak.",
    citationStatus: "Held with dignity — anonymous testimonies welcome",
  },
  {
    id: "disappeared-ordinary-women",
    slotTitle: "Ordinary Women Whose Names History Lost",
    civilizationRegion: "Villages, Fields, Kitchens & Workshops",
    periodPlaceholder: "Unrecorded Centuries",
    category: "Ordinary women whose stories disappeared from history",
    archivalPrompt:
      "Healers, weavers, midwives, farmers, grandmothers, and neighbors whose daily labor built civilization while remaining absent from chronicles.",
    citationStatus: "Contribute the story of an ordinary woman you remember",
  },
];

export const POLITICAL_POWER_QUESTIONS = [
  "Would governments become less violent?",
  "Would societies invest differently in children and healthcare?",
  "Would corruption change?",
  "Would war change?",
  "Would poverty change?",
  "Would environmental policy change?",
  "Would concepts of leadership change?",
  "Would economic systems change?",
  "Would family structures change?",
  "Would religion change?",
  "Would men change?",
] as const;

export interface FoundingQuestionDef {
  key: string;
  number: string;
  question: string;
  helper: string;
  category: ContributionCategory;
  hasChoice?: boolean;
  choiceOptions?: string[];
  conditionalFollowUpPrompt?: string;
}

export const FOUNDING_QUESTIONS: FoundingQuestionDef[] = [
  {
    key: "foundation_believe",
    number: "01",
    question: "What should Matria believe?",
    helper: "Core axioms, truths, or moral commitments that should anchor this philosophy.",
    category: "philosophy",
  },
  {
    key: "foundation_reject",
    number: "02",
    question: "What should Matria reject?",
    helper: "Structures, dogmas, hierarchies, or illusions Matria must explicitly refuse.",
    category: "philosophy",
  },
  {
    key: "foundation_sacred",
    number: "03",
    question: "What should be considered sacred?",
    helper: "In a secular or spiritual sense, what deserves reverence and protection above utility?",
    category: "religion",
  },
  {
    key: "foundation_motherhood",
    number: "04",
    question: "What should Matria say about motherhood?",
    helper: "How do we honor motherhood without reducing all women to mothers or romanticizing unpaid burden?",
    category: "community",
  },
  {
    key: "foundation_fatherhood",
    number: "05",
    question: "What should Matria say about fatherhood?",
    helper: "What does shared care, responsibility, and presence from fathers look like?",
    category: "community",
  },
  {
    key: "foundation_men",
    number: "06",
    question: "What should Matria believe about men?",
    helper: "How should Matria understand men's dignity, accountability, liberation, and solidarity?",
    category: "mens_voice",
  },
  {
    key: "foundation_power",
    number: "07",
    question: "What should Matria believe about power?",
    helper: "Is power inherently corrupting, or can power be redesigned around stewardship rather than domination?",
    category: "politics",
  },
  {
    key: "foundation_love",
    number: "08",
    question: "What should Matria believe about love?",
    helper: "Romantic, maternal, filial, civic, and ethical love — what belongs in a serious philosophy?",
    category: "philosophy",
  },
  {
    key: "foundation_violence",
    number: "09",
    question: "What should Matria believe about violence?",
    helper: "Pacifism, self-defense, structural violence, state force — where should the line be drawn?",
    category: "politics",
  },
  {
    key: "foundation_money_capitalism",
    number: "10",
    question: "What should Matria believe about money and capitalism?",
    helper: "How should care work, wealth, property, and economic systems be valued?",
    category: "politics",
  },
  {
    key: "foundation_religion",
    number: "11",
    question: "What should Matria believe about religion?",
    helper: "How should Matria relate to existing faiths, atheism, spirituality, and dogma?",
    category: "religion",
  },
  {
    key: "foundation_rituals",
    number: "12",
    question: "Should Matria have rituals?",
    helper: "Shared practices, days of remembrance, rites of passage, or none at all.",
    category: "religion",
    hasChoice: true,
    choiceOptions: ["Yes", "No", "Maybe"],
    conditionalFollowUpPrompt: "What should they be?",
  },
  {
    key: "foundation_sacred_book",
    number: "13",
    question: "Should Matria have a sacred book?",
    helper: "A living anthology, an open charter, a canon, or an explicit refusal of fixed scripture.",
    category: "religion",
    hasChoice: true,
    choiceOptions: ["Yes", "No", "Maybe"],
    conditionalFollowUpPrompt: "What should it contain?",
  },
];

export const COMMUNITY_FILTERS: {
  id: string;
  label: string;
  matchCategory?: ContributionCategory;
  matchPerspective?: "woman" | "man";
}[] = [
  { id: "all", label: "All Voices" },
  { id: "womens_voices", label: "Women's voices", matchCategory: "womens_voice", matchPerspective: "woman" },
  { id: "mens_voices", label: "Men's voices", matchCategory: "mens_voice", matchPerspective: "man" },
  { id: "philosophy", label: "Philosophy", matchCategory: "philosophy" },
  { id: "history", label: "History", matchCategory: "history" },
  { id: "religion", label: "Religion", matchCategory: "religion" },
  { id: "politics", label: "Politics", matchCategory: "politics" },
  { id: "criticism", label: "Criticism", matchCategory: "criticism" },
  { id: "community", label: "Community", matchCategory: "community" },
  { id: "future", label: "Future", matchCategory: "future" },
];

