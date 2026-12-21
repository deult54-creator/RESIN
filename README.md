# RESIN

RESIN is a small Windows desktop companion with a glass-inspired clock, music
player, focus note, theme presets, and a floating pill-style control bar.

## Run it

1. Install [Node.js](https://nodejs.org/) on Windows.
2. Clone this repository and open a terminal in the project folder.
3. Run `npm install`, then `npm start`.

The app opens as a frameless, transparent, always-on-top widget. Drag the RESIN
label to move it. Use the pin button to toggle always-on-top, the dash to
minimize, and the close button to quit.

## Customize

- Choose Lilac, Ocean, Sunset, or Moss from the theme dots.
- Edit and save the focus note; theme and note choices persist locally.
- Load one or more audio files from your device with **+ ADD TRACK**. Playback
  stays local and does not connect to a streaming service.

RESIN uses Electron with context isolation enabled and no Node integration in
the renderer.
