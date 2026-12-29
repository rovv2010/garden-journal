# Garden journal

A personal dashboard that looks like printed planner inserts in a ring binder.

- Monthly calendar with gym days, due dates and plants grown
- Numbered top priorities with steps and progress
- Focus timer that grows a plant, then presses it into a herbarium
- Interstitial journal: a time-stamped log you add to between tasks
- Weekly gym tracker and a follow-up list

Plain HTML, CSS and JavaScript. There is nothing to install or build.

## Open it

Download the files and open `index.html` in a browser.

## Put it on GitHub

1. Create a new repository on GitHub.
2. Choose **Add file > Upload files**, drag in everything from this folder, and commit.

## Put it online with GitHub Pages

1. In the repository, open **Settings > Pages**.
2. Under **Source**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
3. GitHub shows the address after a minute or two.

GitHub Pages needs a public repository on the free plan. The site itself is public too, but visitors only see the starter lists, because your entries stay in your own browser.

## Where your entries are saved

In `localStorage`, in the browser you use. They are never sent anywhere, and they don't sync between devices. Clearing your browser's site data deletes them, so use **Journal > Backup** to download a copy, and restore it on another device.

Keep backup files out of the repository. `.gitignore` skips the default names when you use Git, but not when you upload through the website.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page structure |
| `styles.css` | Colors, fonts and layout. The colors are at the top |
| `app.js` | The calendar, lists, timer, plants and journal |
| `store.js` | Saving, backup and restore |
| `starter.js` | The lists a new journal opens with |

Fonts load from Google Fonts. Without a connection the page uses similar fonts from your device.
