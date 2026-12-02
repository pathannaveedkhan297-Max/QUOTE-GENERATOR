# Pocket Wisdom - Random Quote & Advice Generator

A small web technology project built with **HTML, CSS and JavaScript** (no frameworks).

## Features
- New quote on every click (fetched live from an API)
- Switch between **Quotes** and **Advice**
- **Copy** to clipboard
- **Share** using the device share sheet, or an X (Twitter) post as a fallback
- Built-in fallback list if the API can't be reached
- Keyboard shortcut: `Space` or `N`
- Responsive and accessible (focus outlines, ARIA live regions, reduced-motion support)

## Folder structure
```
quote-generator/
|-- index.html
|-- css/style.css
|-- js/script.js
`-- README.md
```

## How to run
Open `index.html` in any browser. An internet connection is needed for live
quotes and Google Fonts; without it the app still works using the built-in quotes.

## APIs used
- Quotes: https://dummyjson.com/quotes/random
- Advice: https://api.adviceslip.com/advice

## Concepts demonstrated (for your viva)
- DOM selection and manipulation (getElementById, textContent, classList)
- Event handling (click, keydown)
- async / await with fetch() and JSON parsing
- Error handling with try / catch / finally
- Clipboard API and Web Share API with fallbacks
- Responsive layout with CSS variables, flexbox and media queries
