/*
 * The demo's one video session. Put the link of the unlisted recording here
 * (YouTube, Facebook or Zoom), then run "npm run seed" and run seed_demo.sql again.
 * While it is null the session screen shows "Video link coming" and questions still work.
 */
export const videoUrl = null

export const session = {
  title: 'Remaining in the vine',
  lesson: 'vine',
}

/* Saved answers for the session, so these two cost no AI request. Every word comes from the teaching note. */
export const sessionAnswers = [
  {
    q: 'What was the main point?',
    a: 'The branch does not struggle to make fruit. The branch stays on the vine. To abide means to stay with Jesus every day, not only on Sunday.',
  },
  {
    q: 'How can I live this out this week?',
    a: 'Abide is about staying with Jesus from Monday to Saturday also. Choose one small time each day to stay with Him, and keep it.',
  },
]
