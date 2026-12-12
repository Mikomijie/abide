/* Types for the parts of lessons.mjs that the app's sample class reads. */
type Spoken = { plain: string; example: string; try_it: string; live_it: string }

export const kjv: Record<string, string>
export const lessons: {
  key: string
  title: string
  summary: string
  layers: Record<'plain' | 'example' | 'picture_prompt' | 'try_it' | 'try_prompt' | 'live_it' | 'live_reflection' | 'remember', string> & { picture_keywords: string[] }
  verses: string[]
  quiz: { prompt: string; options: string[]; correct_index: number; explanation: string }[]
  pidgin: Spoken
  yoruba: Spoken
}[]
