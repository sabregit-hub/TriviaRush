# Trivia Rush

Open **index.html** in a modern browser. Everything needed to play is in the file, including the fonts, drawings, question bank and audio synthesis. No install or build step is required.

## Playing

Answer five questions and play five courses. Correct answers earn 200 points. Each whole percent of progress earns 10 points. The daily maximum is 6,000. Results are stored locally in the current browser. Practice runs never change the daily score.

After a failed run you can keep your score or retry as often as your current balance allows. Retries cost 500, 450, 400, 350 and 300 points respectively. Each fee is permanent. Only progress beyond your best run adds points, and the trivia bonus counts once.

Every full course takes 35 seconds. Use × or Escape to return home. During a live daily run, confirm before ending the attempt.

Tap, click or press Space to start. Press again to jump. From course three onwards, the flight portals switch to hold-to-rise and release-to-dive controls. Landings, falls and collisions are determined by geometry. The music sets the pace without judging input timing.

| Course | Music | BPM |
|---|---|---:|
| Citrus Coast | Melodic techno | 128 |
| Night Market | Acid techno | 138 |
| Deep Signal | Euphoric hardstyle | 150 |
| Iron Cathedral | Happy hardcore | 165 |
| Event Horizon | Frenchcore | 200 |

## Editing and testing

Open **Developer.html** beside index.html or add `?dev=1` to the local file URL. Test mode uses the same daily questions, starts with an empty in-memory score and never saves results. Restart clears the test. Exit opens the normal daily. This is a testing shortcut, not access control.

Select the music note beside any course in Rush practice to preview its soundtrack. Select it again to stop.

For flight alone, choose **Rush practice** and then **Flight 03**, **04** or **05**. Short taps maintain altitude. Hold to accelerate upwards and release to coast into a dive. On land, holding repeats jumps.

The HTML file is the source. Look for bank for the 100 questions, charts for the obstacle sequences, step for collision physics, schedule for music and draw for the playfield. Each question lists its correct answer first. Choices are shuffled for display.

Run `node test.cjs` to check the courses with simulated inputs and verify that an idle runner crashes. The simulation checks reachability, not human difficulty. Five new layouts are generated from the course patterns each Monday at local midnight. Your best five daily totals count toward a browser-local weekly score. Global rankings are not active. Questions rotate in a shuffled 20-day cycle.

The Bungee and Space Grotesk font licenses are embedded at the end of index.html.

## Player and developer versions

- [Player build](public/index.html) is the static deployment folder's entry point. Serve only the public directory.
- [Developer replay](Developer.html) opens the editable [game](index.html) in local test mode. Download the repository and keep both files together.
- [Live game](https://triviarush.mythiccorgi1025.chatgpt.site)

After editing index.html, run `node test.cjs` and `node build.cjs`. Commit the refreshed public/index.html with the source. Publishing to ChatGPT Sites is a separate step. For Cloudflare Pages use `node build.cjs` and the output directory `public`.
