# Decisions

## Order controls around making a photogram

ILFORD describes placing objects on photosensitive paper and exposing it to light. Its black-and-white printing guide follows exposure with developer, stop bath, fixer, and washing. Photonic follows the paper, arrangement, light, and exposure sequence. Development reveals the accumulated sheet, and PNG export keeps the resulting digital print. Scatter proofs are optional composition studies. Sweep belongs beside the active object's placement because it describes how that object will move during the exposure. [ILFORD photogram guide](https://www.ilfordphoto.com/pictures-without-camera/) · [Making your first black-and-white print](https://www.ilfordphoto.com/wp/wp-content/uploads/2017/04/Making-your-first-print.pdf)

## Start with browser-native tools

Use vanilla JavaScript modules, native CSS, Canvas 2D, and Vite. This keeps the path from source files to output visible while providing a local server and a static production build.

## Store linear exposure separately from display brightness

Future exposure passes should add light dose before converting it through the paper response. Keeping display conversion at the end preserves a meaningful exposure value that can be developed in different ways.
