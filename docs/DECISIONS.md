# Decisions

## Start with browser-native tools

Use vanilla JavaScript modules, native CSS, Canvas 2D, and Vite. This keeps the path from source files to output visible while providing a local server and a static production build.

## Store linear exposure separately from display brightness

Future exposure passes should add light dose before converting it through the paper response. Keeping display conversion at the end preserves a meaningful exposure value that can be developed in different ways.
