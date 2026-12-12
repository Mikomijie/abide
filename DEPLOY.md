# Putting Abide online

## 1. Database (Supabase)

In the SQL editor, run these once and in this order. Skip any you have already run.

1. `supabase/schema.sql`
2. `supabase/schema_v2.sql`
3. `supabase/schema_v3.sql` (safe to run again)

For the demo class, see `DEMO.md`.

## 2. Vercel

1. In Vercel, choose Add New, Project, and import the GitHub repository. Vercel reads the build settings from `vercel.json`.
2. Before the first deploy, add these environment variables for Production and Preview:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Project URL, from Supabase, Project Settings, API |
| `VITE_SUPABASE_KEY` | The **publishable** key from the same page |
| `OPENROUTER_API_KEY` | Your OpenRouter key |
| `OPENROUTER_MODEL` | `openrouter/free` |
| `OPENROUTER_VISION_MODEL` | `openrouter/free` |

3. Deploy. If you change a variable later, deploy again, because the first two are built into the page.

Never add the Supabase secret key or the service_role key. Nothing in Abide uses them. Never put `VITE_` in front of the OpenRouter names, because that would publish the key.

## 3. Tell Supabase the address

In Supabase, Authentication, URL Configuration:

- **Site URL:** `https://your-address.vercel.app/app`
- **Redirect URLs:** `https://your-address.vercel.app/app/**` and `http://localhost:5173/app/**`. The stars cover invite links (`/app/join`) and password reset (`/app/reset`).

Without this, the link in the confirmation email opens the wrong page.

## 4. Check it

1. Open the home page on a phone.
2. Sign up as a leader, confirm the email, create a class.
3. Add a short teaching and turn it into a lesson. This uses the OpenRouter key, so it proves the key works.
4. Open a lesson as a student, turn on airplane mode, and open it again.

## Limits to know

- OpenRouter's free models allow about 50 requests a day for the whole project. Abide counts them and stops before that. One lesson uses one to three.
- The free models can be slow or busy. Abide tries again, then says so kindly.
- A lesson or photo can take up to 90 seconds. `vercel.json` allows that. If your Vercel plan has a lower limit, long requests will stop early.
- Supabase's own email sender only allows a few emails an hour. For a whole class signing up together, connect your own email service in Supabase, Authentication, Emails.
