import type { ClassInfo } from './classes-context'

export const inviteLink = (code: string) => `${window.location.origin}/app/join?code=${code.replace(/[^a-z0-9]/gi, '')}`
export const inviteWords = (cls: ClassInfo) => `Join my class ${cls.name} on Abide. Your class code is ${cls.code}. Open ${inviteLink(cls.code)}`
