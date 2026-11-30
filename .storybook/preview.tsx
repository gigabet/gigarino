import type { Preview } from '@storybook/nextjs-vite'
import { ThemeProvider } from 'next-themes'
import '../app/globals.css'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: { theme: 'light' },

  decorators: [
    (Story, context) => (
      // forcedTheme puts the .dark class on <html>, which is what the design tokens key off
      <ThemeProvider attribute='class' forcedTheme={context.globals.theme}>
        <div className='bg-background text-foreground min-h-screen'>
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],

  parameters: {
    layout: 'fullscreen',

    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },
}

export default preview
