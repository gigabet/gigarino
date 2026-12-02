import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import ParticleBackground from '@/components/particle-background'
import { SportIcon } from '@/components/sport-icon'

// Use the Theme toolbar switch to compare light and dark.
const meta = {
  title: 'Theme/Backdrop',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Aurora washes, grid, and particles, as mounted in app/layout.tsx. */
export const Backdrop: Story = {
  render: () => (
    <div className='bg-aurora relative h-screen overflow-hidden'>
      <div className='bg-grid-fade absolute inset-0' />
      {/* same dark-only orbs as layout.tsx */}
      <div className='bg-primary/5 absolute top-1/4 left-1/4 hidden h-64 w-64 rounded-full blur-[100px] dark:block' />
      <div className='bg-accent/15 absolute right-1/4 bottom-1/3 hidden h-48 w-48 rounded-full blur-[80px] dark:block' />
      <ParticleBackground />
    </div>
  ),
}

/** Event-row surface over the backdrop: the grid must not show through behind odds. */
export const GlassRow: Story = {
  render: () => (
    <div className='bg-aurora relative h-screen overflow-hidden p-8'>
      <div className='bg-grid-fade absolute inset-0' />
      <div className='glass-row border-line-2 relative flex h-27 max-w-2xl items-center gap-4 rounded-2xl border px-5'>
        <SportIcon sport='football' className='size-5' />
        <span className='text-sm'>Arsenal – Chelsea</span>
      </div>
    </div>
  ),
}

/** White glyph over a black disc: black seams in both themes. */
export const SoccerBall: Story = {
  render: () => (
    <div className='flex items-center gap-6 p-8'>
      <SportIcon sport='football' className='size-3' />
      <SportIcon sport='football' className='size-4' />
      <SportIcon sport='football' className='size-6' />
      <SportIcon sport='football' className='size-16' />
      <SportIcon sport='football' colored className='size-16' />
    </div>
  ),
}
