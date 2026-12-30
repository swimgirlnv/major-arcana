import { extendTheme } from '@chakra-ui/react';

// Colors come from the logo and the wave artwork. The same values are CSS
// variables in index.css.
const theme = extendTheme({
  fonts: {
    heading: "'Shrikhand', Georgia, serif",
    body: "'DM Sans Variable', system-ui, sans-serif",
  },
  styles: {
    global: {
      body: { bg: '#fbf3e1', color: '#3f3130' },
    },
  },
});

export default theme;
