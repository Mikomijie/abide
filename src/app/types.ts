export type Role = 'facilitator' | 'student'

export type Profile = { id: string; role: Role; full_name: string }

export type ClassRow = { id: string; name: string; code: string; created_at: string }

export type RosterRow = { student_id: string; joined_at: string; full_name: string }

export type Membership = { joined_at: string; class: Pick<ClassRow, 'id' | 'name' | 'code'> }
