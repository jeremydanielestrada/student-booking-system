<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Menu, Moon, Sun, X } from '@lucide/vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar.vue'
import { useTheme } from '@/composables/useTheme'
import { useProfileStore } from '@/stores/profile'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const profileStore = useProfileStore()
const route = useRoute()
const router = useRouter()
const { theme, toggleTheme } = useTheme()
const navigationOpen = ref(false)
const desktopViewport = ref(false)
let desktopMediaQuery: MediaQueryList | null = null

function handleBreakpointChange(event: MediaQueryListEvent): void {
  desktopViewport.value = event.matches
  navigationOpen.value = event.matches
}

function handleNavigation(): void {
  if (!desktopViewport.value) {
    navigationOpen.value = false
  }
}

function closeMobileNavigation(): void {
  if (!desktopViewport.value) {
    navigationOpen.value = false
  }
}

onMounted(() => {
  desktopMediaQuery = window.matchMedia('(min-width: 1024px)')
  desktopViewport.value = desktopMediaQuery.matches
  navigationOpen.value = desktopViewport.value
  desktopMediaQuery.addEventListener('change', handleBreakpointChange)
})

onBeforeUnmount(() => {
  desktopMediaQuery?.removeEventListener('change', handleBreakpointChange)
})

const sectionTitles: Record<string, string> = {
  '#overview': 'Overview',
  '#appointments': 'Appointments',
  '#profile': 'Profile',
}

const pageTitle = computed(() => {
  const sectionTitle = sectionTitles[route.hash]
  if (sectionTitle) return sectionTitle

  const title = route.meta.title
  return typeof title === 'string' ? title : 'Dashboard'
})

const userEmail = computed(() => authStore.session?.user.email ?? '')
const userName = computed(
  () => profileStore.profile?.full_name?.trim() || userEmail.value || 'Student',
)
const userRole = computed(() =>
  profileStore.profile?.role === 'teacher' ? 'Teacher account' : 'Student account',
)
const workspaceLabel = computed(() =>
  profileStore.profile?.role === 'teacher' ? 'Teacher workspace' : 'Student workspace',
)
const userInitial = computed(() => userName.value.charAt(0).toUpperCase() || 'S')

async function signOut(): Promise<void> {
  if (await authStore.signOut()) {
    await router.replace({ name: 'login' })
    return
  }

  toast.error(authStore.error || 'Unable to sign out.')
}
</script>

<template>
  <div
    class="min-h-screen bg-background text-foreground transition-smooth"
    :class="{ 'lg:pl-64': navigationOpen }"
    @keydown.esc.window="closeMobileNavigation"
  >
    <Transition name="sidebar-backdrop">
      <Button
        v-if="navigationOpen && !desktopViewport"
        type="button"
        variant="ghost"
        class="fixed inset-0 z-30 h-full w-full cursor-default rounded-none bg-background/70 p-0 shadow-none hover:bg-background/70 lg:hidden"
        aria-label="Close dashboard navigation"
        @click="closeMobileNavigation"
      >
        <span class="sr-only">Close navigation</span>
      </Button>
    </Transition>

    <Transition name="sidebar" appear>
      <DashboardSidebar
        v-if="navigationOpen"
        @navigate="handleNavigation"
        @close="closeMobileNavigation"
      />
    </Transition>

    <div class="min-h-screen">
      <header
        class="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur transition-smooth"
      >
        <div
          class="mx-auto flex min-h-16 w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
        >
          <div class="flex min-w-0 items-center gap-3">
            <Button
              v-if="desktopViewport || !navigationOpen"
              type="button"
              variant="outline"
              size="icon"
              class="shrink-0 transition-smooth"
              :aria-label="
                navigationOpen ? 'Close dashboard navigation' : 'Open dashboard navigation'
              "
              aria-controls="dashboard-sidebar"
              :aria-expanded="navigationOpen"
              @click="navigationOpen = !navigationOpen"
            >
              <X v-if="navigationOpen" class="size-4" aria-hidden="true" />
              <Menu v-else class="size-4" aria-hidden="true" />
            </Button>

            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-foreground">{{ pageTitle }}</p>
              <p class="hidden text-xs text-muted-foreground sm:block">{{ workspaceLabel }}</p>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-2 sm:gap-3">
            <div class="flex items-center gap-2">
              <Avatar class="size-9 border border-border">
                <AvatarImage
                  v-if="profileStore.profile?.avatar_url"
                  :src="profileStore.profile?.avatar_url ?? ''"
                  :alt="`${userName}'s profile picture`"
                />
                <AvatarFallback>{{ userInitial }}</AvatarFallback>
              </Avatar>
              <div class="hidden max-w-56 text-right sm:block">
                <p class="truncate text-sm font-medium text-foreground">{{ userName }}</p>
                <p class="truncate text-xs text-muted-foreground">
                  {{ userRole }}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              class="transition-smooth"
              :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
              :aria-pressed="theme === 'dark'"
              @click="toggleTheme"
            >
              <Sun v-if="theme === 'dark'" class="size-4" aria-hidden="true" />
              <Moon v-else class="size-4" aria-hidden="true" />
            </Button>

            <Button
              type="button"
              variant="outline"
              class="transition-smooth"
              :disabled="authStore.loading"
              @click="signOut"
            >
              {{ authStore.loading ? 'Signing out…' : 'Sign out' }}
            </Button>
          </div>
        </div>
        <p
          v-if="authStore.error"
          role="alert"
          class="px-4 pb-3 text-sm text-destructive sm:px-6 lg:px-8"
        >
          {{ authStore.error }}
        </p>
      </header>

      <main class="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
