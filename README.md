# Picture puzzle

Picture puzzle is a game for kids. You turn a picture into a jigsaw or a sliding puzzle. Some pictures are already drawn in the game. Sunny, Kitty, Boat, and Rainbow were first. There are more drawings too: wildlife, space, trucks, and Louisiana bayou scenes. They are simple pictures made for this game. You can also use one photo, or photos from a camera card. After a photo opens, you can crop it and try a gentle look. Everything stays in the browser.

## How to play

1. Open the game.
2. Pick an animal friend, such as Fox, Owl, Otter, Dino, Gator, or Turtle. Each friend keeps their own stars. Do not use a real name.
3. Tap a picture, or choose one photo.
4. Choose Jigsaw or Sliding. Choose Easy, Medium, or Hard. Easy has fewer pieces. Hard has more pieces.
5. Tap Start puzzle.
6. For a jigsaw, drag the pieces into place. For a sliding puzzle, tap a picture next to the empty spot.
7. Gentle hint makes one spot glow. You still finish the puzzle.
8. Hide time takes the clock off the screen. The time is still kept.
9. When the picture is whole, stars fall and a short tune plays. Tap Quiet to turn the sound off. Tap Hear sound to turn it on. You can also pick a look such as Bayou Marsh, Sunny Meadow, Starry Night, or Forest Trail.
10. You get a sticker and a star. A best time or the fewest moves says New record.

Puzzles keeps pictures you save. Scores shows the best time and the fewest moves for each puzzle. Before a puzzle is deleted or scores are reset, a grown-up answers a short adding question.

## All data stays on the device

Photos, saved puzzles, scores, and stickers stay on this phone or computer. Nothing is uploaded. There are no accounts and no tracking.

## How to run it

You need Node.js 22.

```sh
npm ci
npm run dev
```

Then open http://127.0.0.1:5173

## How to build it

```sh
npm test
npm run build
```

The finished files are in the `dist` folder. This command serves that folder:

```sh
npm run preview
```

Then open http://127.0.0.1:4173

Paths in the built site are relative, so the folder can be published on GitHub Pages.

## On a phone

Open the built site in the phone's browser, then choose Add to Home Screen. The game gets an icon and opens like an app.

Open it once while the phone is online. After that, it can open with no connection. Pictures and scores still stay on that phone.
