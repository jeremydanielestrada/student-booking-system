# AGENTS.md

Instructions for AI coding agents GitHub Copilot working in this repository.
Read this file fully before writing or changing any code, and follow every rule below.

## Project overview

An appointment setter for online teaching.

- **Students** sign up, manage their profile (including a profile picture), and book appointments through a calendar.
- **The teacher** is the admin: sets availability, and confirms, cancels or completes appointments.
- Fewer than 100 users in total.
- Backend: **Supabase** (Auth, Postgres with RLS, Storage). The database schema lives in `schema.sql`.

## Tech stack

- Vue 3 (Composition API, `<script setup lang="ts">`)
- TypeScript (strict)
- Pinia (stores)
- shadcn-vue + Tailwind CSS
- Supabase JS client

## Suggested structure

```
src/
  components/
    ui/            # shadcn-vue components (generated, do not hand-edit unless needed)
    ...            # app components built from shadcn components
  composables/     # useXxx.ts, one concern per file
  stores/          # Pinia stores (global state + all Supabase calls)
  lib/
    supabase.ts    # Supabase client (imported ONLY by stores)
  types/
    database.ts    # generated Supabase types
  assets/
    styles/        # global CSS, theme variables
```

---

## UI

### 1. Use CSS variables for class utilities

- All colors, radii, spacing tokens, shadows, durations and easings are defined as CSS variables.
- Utility classes (Tailwind theme values and any custom utilities) must reference those variables, e.g. `bg-background`, `text-foreground`, `border-border`.
- Never hardcode hex or rgb values in components or utility classes. Add or change a variable instead.

```css
/* assets/styles/theme.css */
:root {
  --background: #eeeeee;
  --foreground: #213c51;

  --radius: 0.5rem;
  --duration-fast: 150ms;
  --duration-base: 250ms;
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
}

.dark {
  --background: #213c51;
  --foreground: #eeeeee;
}
```

```css
/* Custom utilities must read from variables */
@utility transition-smooth {
  transition-property: color, background-color, border-color, opacity, transform, box-shadow;
  transition-duration: var(--duration-base);
  transition-timing-function: var(--ease-smooth);
}
```

### 2. Always use shadcn components

- Build every UI element from shadcn-vue components (`Button`, `Input`, `Dialog`, `Calendar`, `Avatar`, `Select`, `Card`, `Sheet`, `Sonner`, etc.).
- Before creating a custom component, check whether shadcn has one. If it does, use it. If it is not installed yet, add it with the shadcn-vue CLI (`npx shadcn-vue@latest add <component>`).
- Do not use raw `<button>`, `<input>`, `<select>`, or other native elements where a shadcn equivalent exists.
- Extend shadcn components with variants (`cva`) or by composition, not by copying their styles.

### 3. Light and dark theme

- The app supports both themes and respects the user's choice (with system preference as the default).
- **Light** background color: `#EEEEEE`
- **Dark** background color: `#213C51`
- Dark mode is applied by toggling the `dark` class on `<html>`.
- Every component must look correct in both themes. Use only semantic tokens (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, ...) so both themes work automatically.
- Choose foreground, border, muted and accent variables so text keeps sufficient contrast against both background colors.
- Never write `dark:` overrides with hardcoded colors. Define the dark value in the variable instead.

### 4. Smooth animations

- Add subtle transitions to interactive elements (hover, focus, open/close, route changes, list changes).
- Use the shared variables `--duration-fast`, `--duration-base` and `--ease-smooth` so timing stays consistent.
- Prefer animating `opacity` and `transform` for performance.
- Use Vue's `<Transition>` / `<TransitionGroup>` for enter/leave animations.
- Respect reduced motion:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 5. Avoid inline CSS

- No `style="..."` attributes and no `:style` bindings.
- Use utility classes, shadcn variants, or classes defined in the stylesheet.
- For conditional styling, bind classes (`:class` with `cn()`), or use `cva` variants. Do not compute style objects.

```vue
<!-- Bad -->
<div :style="{ opacity: loading ? 0.5 : 1 }" />

<!-- Good -->
<div :class="cn('transition-smooth', loading && 'opacity-50')" />
```

---

## Functionality

### 1. Use composables for modular implementations

- Put reusable logic in composables under `src/composables/`, named `useXxx.ts` (e.g. `useAppointments`, `useAvailability`, `useTheme`, `useAvatarUpload`).
- One concern per composable. Keep components thin: they render UI and call composables.
- Composables may use stores, but must not create their own Supabase calls (see below).
- Composables return typed refs, computed values and functions.

### 2. Always use stores for global state and Supabase functions

- Use Pinia stores under `src/stores/` for all global state (auth session, profile, appointments, availability, theme).
- **All Supabase calls live inside stores** (queries, inserts, updates, RPC calls such as `get_busy_slots`, Storage uploads, Auth).
- Components and composables must never import the Supabase client directly. They call store actions.
- Only stores import `src/lib/supabase.ts`.
- Each store exposes typed state, getters and actions, and handles loading and error state consistently.

```ts
// stores/appointments.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/types/database'

type Appointment = Tables<'appointments'>

export const useAppointmentStore = defineStore('appointments', () => {
  const appointments = ref<Appointment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchMine(): Promise<void> {
    loading.value = true
    error.value = null
    const { data, error: err } = await supabase.from('appointments').select('*').order('start_at')
    if (err) error.value = err.message
    else appointments.value = data
    loading.value = false
  }

  return { appointments, loading, error, fetchMine }
})
```

### 3. Always use TypeScript

- Every file is TypeScript: `<script setup lang="ts">` in Vue files, `.ts` for everything else.
- `strict` mode stays on. No `any`; use `unknown` and narrow, or define a proper type.
- Use generated Supabase types for all database access (`supabase gen types typescript`), and type the client as `createClient<Database>()`.
- Type component props, emits, store state, composable return values and function signatures.

---

## Supabase notes

- Row Level Security is enabled on every table. Do not bypass it from the client and never use the service role key in frontend code.
- Roles are `student` and `teacher`. Never let the client set `role`.
- Booking conflicts are enforced by the database (exclusion constraint). Handle that error in the store and show a friendly message so the student can pick another slot.
- Use `get_busy_slots(range_start, range_end)` to render taken times on the calendar. Do not query other students' appointments.
- Store times as `timestamptz` and display them in the user's timezone.
- Avatars go in the `avatars` bucket under `<user_id>/<filename>`.

## Before finishing any task

- [ ] Uses shadcn components and semantic CSS variables only
- [ ] Looks correct in both light and dark themes
- [ ] No inline styles, no hardcoded colors
- [ ] Transitions added where the UI changes state
- [ ] Logic extracted into composables; Supabase calls only in stores
- [ ] TypeScript passes with no `any` and no errors
