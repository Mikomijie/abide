/* The sample class: a read only copy of the demo class. Its ids all start with "sample". */
export const SAMPLE = 'sample'
export const isSample = (id: string) => id.startsWith(SAMPLE)
export const sampleClass = { id: SAMPLE, name: 'Foundations (sample)', code: '' }
