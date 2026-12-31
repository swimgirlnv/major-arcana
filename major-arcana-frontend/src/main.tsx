import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ChakraProvider } from '@chakra-ui/react'
import '@fontsource/shrikhand/latin.css'
import '@fontsource-variable/dm-sans'
import App from './App.tsx'
import OopsBoundary from './SiteComponents/OopsBoundary'
import theme from './theme'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChakraProvider theme={theme}>
      <OopsBoundary>
        <App />
      </OopsBoundary>
    </ChakraProvider>
  </StrictMode>,
)

// A page that was open while the site was updated asks for files that are gone.
// Loading it again gets the new ones. Only once a minute, in case that fails too.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloaded-at'))
  if (Date.now() - last < 60_000) return
  sessionStorage.setItem('reloaded-at', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

// Loaded separately, so that working out the moon doesn't hold up the page.
import('./moon')
  .then(({ moonOn, paintMoon }) => paintMoon(moonOn(new Date())))
  .catch(console.error)
