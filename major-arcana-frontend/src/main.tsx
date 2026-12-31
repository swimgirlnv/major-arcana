import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ChakraProvider } from '@chakra-ui/react'
import '@fontsource/shrikhand/latin.css'
import '@fontsource-variable/dm-sans'
import App from './App.tsx'
import theme from './theme'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChakraProvider theme={theme}>
      <App />
    </ChakraProvider>
  </StrictMode>,
)

// Loaded separately, so that working out the moon doesn't hold up the page.
import('./moon')
  .then(({ moonOn, paintMoon }) => paintMoon(moonOn(new Date())))
  .catch(console.error)
