export type Role = 'facilitator' | 'student'

export type Profile = { id: string; role: Role; full_name: string }

export type ClassRow = { id: string; name: string; code: string; created_at: string }

export type RosterRow = { student_id: string; joined_at: string; full_name: string }

export type Membership = { joined_at: string; class: Pick<ClassRow, 'id' | 'name' | 'code'> }

export type MaterialKind = 'text' | 'pdf' | 'image' | 'video_link' | 'live_link'

export type Material = { id: string; kind: MaterialKind; title: string; url: string | null; created_at: string }

export type LessonRow = { id: string; material_id: string | null; title: string; position: number; status: 'draft' | 'published' }

export type Layers = Partial<Record<'plain' | 'example' | 'picture_prompt' | 'try_it' | 'live_it' | 'live_reflection', string>>

export type Translation = Partial<Record<'plain' | 'example' | 'try_it' | 'live_it', string>>

export type Lesson = LessonRow & {
  class_id: string
  summary: string
  layers: Layers
  verses: string[]
  translations: Partial<Record<'pidgin' | 'yoruba', Translation>>
}

export type QuizQuestion = { id: string; position: number; prompt: string; options: string[]; correct_index: number; explanation: string }

export type Flashcard = { id: string; position: number; front: string; back: string; kind: 'verse' | 'idea' }

export type ClassTab = '' | 'teaching' | 'lessons'
