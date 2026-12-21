Drop one folder per experiment here:

  public/lab/my-experiment/index.html     (plus any .js / .css / images next to it)

Then add one entry at the TOP of data/experiments.js:

  { slug: 'my-experiment', title: 'My Experiment', desc: 'one line about it', tag: 'physics', page: true, date: '2026-12-21' }

It opens at /lab/my-experiment in a frame. Use relative paths inside the folder (./app.js, not /app.js).
Thumbnail (optional): public/experiments/my-experiment.webp
