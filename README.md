# webr-ide

An R IDE in a single HTML file. R 4.6 runs in the browser through [webR](https://docs.r-wasm.org/webr/latest/), so there is no R installation and no R server. Your code and data stay in the browser.

## Start

Open the page from a web address, or run `python3 serve.py` and go to <http://localhost:8000>. Opening `index.html` as a file also works, but without offline use, and Stop then restarts R.

On an iPad, open the page from a web address. The Files app only previews a local HTML file and does not run it. Put `apple-touch-icon.png` in the same folder, then use Share > Add to Home Screen in Safari to get the full screen and the icon.

On Android, open the page in Chrome and choose Add to Home screen > Install. This needs `manifest.webmanifest` and the `icon-*.png` files in the same folder.

The first start needs an internet connection for R itself (`webr.r-wasm.org`), packages (`repo.r-wasm.org`) and the editor (`cdn.jsdelivr.net`). The service worker `sw.js` then keeps them in the browser, so later starts are faster and work offline. A package you have never used still needs a connection. The very first visit loads the page twice.

## What it does

- **Code**: several scripts, R highlighting, suggestions while you type, search, open and save `.R` files. Long lines wrap in the script and the console, the Wrap button turns that off. Scripts are kept in the browser's local storage.
- **Sections**: press Sections to list them. Write a comment that ends in four dashes, `# Load data ----`, to start one, and `## Clean ----` for a subsection. Drag a section, or use the arrows, to move it with its subsections. Ctrl+Z undoes the move.
- **Colours**: seven code colour schemes. The appearance follows the system's light or dark setting unless you choose one.
- **Tabs**: Start, Insert and View, as in the other apps. The run buttons are in every tab. Start has Restart R, Clear, Find, Report and Slides, Insert has new files, sections and document elements, View has the section list, wrapping, zoom, colours and shortcuts. A second click on the open tab hides the tools.
- **Screens**: very wide windows (4K) show the plot beside the other tabs and use larger text. An upright iPad stacks code, console and plot. On a phone, the run buttons give way to the status and Stop while R works. Touch devices get larger targets and a row of R symbols above the on-screen keyboard. The − and + buttons change the zoom.
- **Packages at start**: ggplot2 and dplyr. Press Skip to stop that once, or switch it off under Packages. The list is `e$core` in `index.html`. `library(tidyverse)` attaches all nine core packages and downloads the missing ones first, `webr::install("tidyverse")` fetches the full bundle. Any other package is installed on the first `library()` call.
- **Quarto and R Markdown**: open or create `.qmd` and `.Rmd` files (press +). Every R chunk has a Run button. Its text output and plots appear below the chunk, and in the console and the Plot tab as before. They disappear when the page is reloaded. Run line works inside chunks, and Run all runs them all except those with `eval: false`. Report runs the document with knitr and shows it as a page that you can save as one HTML file. PDF opens the print dialog of the device, choose Save as PDF there. It covers headings, tables, figures with captions, formulas, inline R, callouts and a table of contents. Chunks see the variables of your session. Cross-references (`@fig-x`), citations in reports, tabsets, other languages, PDF through LaTeX and Word output need Quarto itself.
- **Slides**: press + and choose Quarto presentation, or press Slides in any `.qmd` or `.Rmd` file. Insert offers 12 slide layouts, such as two columns, text and plot, table or whole-slide picture, and four themes. The document runs with knitr like a report and opens as a presentation: `##` starts a slide, `. . .` shows the rest on the next click, `::: {.columns}` sets columns, `::: {.notes}` holds speaker notes. LaTeX formulas, `\newcommand`, simple Beamer commands (`\begin{itemize}`, `\textbf`, `\cite`), full or half-page pictures (`## Title {background-image="map.png"}`) and citations work. Code is hidden unless `echo: true` is set. Arrow keys move, O shows all slides, S opens the speaker view, F fills the screen, a tap on a picture enlarges it. Save HTML writes one file that works offline, PDF gives one page per slide.
- **Sources** (under Insert): finds a source by DOI or title (Crossref, DataCite), takes pasted BibTeX or RIS, and keeps it in `refs.bib` under Files. Slides cite with `[@key]` and add the list of references, in APA style or with `citation-style: ieee`. Picture uploads an image and inserts it.
- **Help while you type**: the arguments of the current function appear below the script, with the current one highlighted. Syntax errors are underlined and explained there.
- **Kept between sessions**: variables (up to 64 MB), files (up to 256 MB) and loaded packages come back after a reload. Restart R clears the variables. Switch it off under Environment. Two open windows share one store, the last run wins.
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
| Ctrl+Alt+I | Insert an R chunk (Quarto, R Markdown) |
| Ctrl+S | Download the script |
| Ctrl+L | Clear the console |
| Esc, Ctrl+. | Stop |
| Hold Ctrl | Show the shortcuts |

On a Mac, Cmd works in place of Ctrl, except for Ctrl+Space and Ctrl+L.

Commands entered while R is busy wait and run in order. A script stops at the first error, and a script with a syntax error is not started.

## Switching apps

Tap the logo at the top left to switch between Feder, Table Editor, Schematic Editor, Slide Editor, Image Editor and R IDE. Your work is stored before the switch. The apps find each other as neighbouring folders on the same address, so the menu does not appear in a single downloaded file. The block between "App switcher start" and "App switcher end" in `index.html` is the same in all six apps.

## Hosting

Any static web server with HTTPS works, including GitHub Pages. Interrupting R and `readline()` need the headers `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. The service worker adds them, so the server does not have to.

To host webR yourself, change `WEBR_URL` in `index.html` and `HOSTS` in `sw.js`.

## Limits

- Everything is stored in this browser only. Clearing the browser data removes it, so save important scripts and files.
- Only packages built for webR can be installed. Packages that compile code at run time, such as `rstan` and `brms`, do not work.
- R is slower than on the desktop and has less memory.

## Licences and privacy

Which services the app contacts and the licences of the software it loads are listed in `licences.txt`.
