/**
 * Regions for the "Based in" filter, so an organiser can pick "Europe" instead of ticking every country.
 * A country can sit in more than one region (Turkey is in Europe and the Middle East); the first one is where
 * it is listed under "Choose countries".
 */
export const regions = ['Europe', 'North America', 'Latin America', 'Middle East', 'Africa', 'Asia', 'Oceania'] as const;
export type Region = (typeof regions)[number];

const byRegion: Record<Region, string[]> = {
  Europe: [
    'Albania', 'Andorra', 'Armenia', 'Austria', 'Belarus', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria', 'Croatia',
    'Cyprus', 'Czech Republic', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Georgia', 'Germany', 'Greece',
    'Hungary', 'Iceland', 'Ireland', 'Italy', 'Kosovo', 'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta',
    'Moldova', 'Monaco', 'Montenegro', 'Netherlands', 'North Macedonia', 'Norway', 'Poland', 'Portugal', 'Romania',
    'Russia', 'San Marino', 'Serbia', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'Turkey', 'Türkiye',
    'Ukraine', 'United Kingdom',
  ],
  'North America': ['Canada', 'Mexico', 'United States'],
  'Latin America': [
    'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Dominican Republic', 'Ecuador',
    'El Salvador', 'Guatemala', 'Honduras', 'Jamaica', 'Mexico', 'Nicaragua', 'Panama', 'Paraguay', 'Peru',
    'Puerto Rico', 'Trinidad and Tobago', 'Uruguay', 'Venezuela',
  ],
  'Middle East': [
    'Bahrain', 'Egypt', 'Iran', 'Iraq', 'Israel', 'Jordan', 'Kuwait', 'Lebanon', 'Oman', 'Palestine', 'Qatar',
    'Saudi Arabia', 'Syria', 'Turkey', 'Türkiye', 'United Arab Emirates', 'Yemen', 'Cyprus',
  ],
  Africa: [
    'Algeria', 'Angola', 'Botswana', 'Cameroon', 'Egypt', 'Ethiopia', 'Ghana', 'Ivory Coast', "Côte d'Ivoire", 'Kenya',
    'Madagascar', 'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Nigeria', 'Rwanda', 'Senegal', 'South Africa',
    'Tanzania', 'Tunisia', 'Uganda', 'Zambia', 'Zimbabwe',
  ],
  Asia: [
    'Azerbaijan', 'Bangladesh', 'Cambodia', 'China', 'Hong Kong', 'India', 'Indonesia', 'Japan', 'Kazakhstan',
    'Kyrgyzstan', 'Malaysia', 'Mongolia', 'Nepal', 'Pakistan', 'Philippines', 'Singapore', 'South Korea', 'Sri Lanka',
    'Taiwan', 'Tajikistan', 'Thailand', 'Turkmenistan', 'Uzbekistan', 'Vietnam',
  ],
  Oceania: ['Australia', 'Fiji', 'New Zealand'],
};

/** Other ways people write a country, mapped to the name used above. */
const aliases: Record<string, string> = {
  uk: 'United Kingdom', 'great britain': 'United Kingdom', britain: 'United Kingdom', england: 'United Kingdom',
  scotland: 'United Kingdom', wales: 'United Kingdom', 'northern ireland': 'United Kingdom',
  us: 'United States', usa: 'United States', 'united states of america': 'United States', america: 'United States',
  'the netherlands': 'Netherlands', holland: 'Netherlands', uae: 'United Arab Emirates', korea: 'South Korea',
};

const lookup = new Map<string, Region[]>();
for (const region of regions) {
  for (const country of byRegion[region]) {
    const key = country.toLowerCase();
    lookup.set(key, [...(lookup.get(key) ?? []), region]);
  }
}

/** The regions a country belongs to, first one first. Unknown countries get none (they can still be picked by name). */
export function regionsOf(country: string): Region[] {
  const key = country.trim().toLowerCase();
  return lookup.get(aliases[key]?.toLowerCase() ?? key) ?? [];
}
