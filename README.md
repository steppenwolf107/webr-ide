# webr-ide

An R IDE in a single HTML file. R 4.6 runs in the browser through [webR](https://docs.r-wasm.org/webr/latest/), so there is no R installation and no R server. Your code and data stay in the browser.

## Start

Open `index.html`, or run `python3 serve.py` and go to <http://localhost:8000>. The second way also lets you interrupt running code and use `readline()`.

On an iPad, open the page from a web address. The Files app only previews a local HTML file and does not run it. Put `apple-touch-icon.png` in the same folder, then use Share > Add to Home Screen in Safari to get the full screen and the icon.

On Android, open the page in Chrome and choose Add to Home screen > Install. This needs `manifest.webmanifest` and the `icon-*.png` files in the same folder.

An internet connection is needed for R itself (`webr.r-wasm.org`), packages (`repo.r-wasm.org`) and the editor (`cdn.jsdelivr.net`).

## What it does

- **Code**: several scripts, R highlighting, suggestions while you type, search, open and save `.R` files. Long lines wrap in the script and the console, the Wrap button turns that off. Scripts are kept in the browser's local storage.
- **Sections**: press Sections to list them. Write a comment that ends in four dashes, `# Load data ----`, to start one, and `## Clean ----` for a subsection. Drag a section, or use the arrows, to move it with its subsections. Ctrl+Z undoes the move.
- **Colours**: seven code colour schemes. The appearance follows the system's light or dark setting unless you choose one.
- **Screens**: very wide windows (4K) show the plot beside the other tabs and use larger text. An upright iPad stacks code, console and plot. On a phone, one row holds the run buttons, which give way to the status and Stop while R works, and the ⋮ menu holds the rest. Touch devices get larger targets and a row of R symbols above the on-screen keyboard. The − and + buttons change the zoom.
- **Packages at start**: ggplot2, dplyr, tibble and tidyr. Press Skip to stop that once, or switch it off under Packages. The list is `e$core` in `index.html`. `library(tidyverse)` attaches all nine core packages and downloads the missing ones first, `webr::install("tidyverse")` fetches the full bundle. Any other package is installed on the first `library()` call.
- **Console**: a real R session with history, multi-line input and the same suggestions.
- **Plot** (first tab, bottom right): history of the last 40 plots, redraw on resize, PNG export.
- **Other tabs**: environment, files (upload, download, import of CSV, Excel and RDS with separator, decimal mark and encoding detected for CSV), packages, data viewer, R help.

| Key | Action |
| --- | --- |
| Ctrl+Enter | Run the current statement or selection |
| Ctrl+Shift+Enter | Run the whole script |
| Tab | Accept the suggestion, or ask for one |
| Up, Down | Choose a suggestion |
| Ctrl+Space | Show suggestions |
| Alt+- | Insert `<-` |
| Ctrl+Shift+M | Insert the tidyverse pipe `%>%` |
| Shift+Alt+M | Insert the base R pipe `\|>` |
| Ctrl+Shift+C, Ctrl+/ | Toggle comment |
| Ctrl+F | Search in the script |
| Ctrl+S | Download the script |
| Ctrl+L | Clear the console |
| Esc, Ctrl+. | Stop |
| Hold Ctrl | Show the shortcuts |

On a Mac, Cmd works in place of Ctrl, except for Ctrl+Space and Ctrl+L.

Commands entered while R is busy wait and run in order. A script stops at the first error, and a script with a syntax error is not started.

## Hosting

Any static web server works. To interrupt R without restarting the session, the server must use HTTPS (or localhost) and send these two headers. For nginx:

```nginx
add_header Cross-Origin-Opener-Policy  "same-origin"  always;
add_header Cross-Origin-Embedder-Policy "require-corp" always;
```

GitHub Pages cannot send them. The IDE works there, but Stop restarts R.

To host webR yourself, change `WEBR_URL` in `index.html`.

## Limits

- Variables and uploaded files are lost on reload. Scripts are kept.
- Only packages built for webR can be installed. Packages that compile code at run time, such as `rstan` and `brms`, do not work.
- R is slower than on the desktop and has less memory.
