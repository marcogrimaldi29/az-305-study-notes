# Accessibility

I want everyone preparing for AZ-305 to be able to read and get around these notes, including people who use a keyboard instead of a mouse, a screen reader, screen magnification, high zoom or any other assistive technology. This statement covers what the site does today, how it was last checked, where it still falls short, and how to tell me about a barrier.

> [!NOTE]
> **Target: [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/).** This is the goal that guides the work, not a claim of conformance. I've checked the site against it myself, as described under [Latest Check](#-latest-check). It hasn't been audited by a third party.

---

## ✅ What's in Place

- **Keyboard:** every link and control is a standard link, button or form field, so it works from the keyboard. A **Skip to main content** link comes first on every page. **Previous** and **Next** buttons lead to the neighbouring pages, and a **Back to top** button closes every page. Buttons show a solid focus outline. Wide tables, code blocks and diagrams that scroll sideways can take keyboard focus, so you can scroll them with the arrow keys. A screen reader announces each one by name, such as "Diagram: Domain Overview".
- **Search:** results are ordinary links you can reach with **Tab**, and a screen reader announces how many results there are as you type.
- **Screen readers:** each page declares its language. Landmarks mark the header, navigation, search, main content and footer. The Previous and Next buttons are a labelled navigation region, read as "Previous: …" and "Next: …". Headings follow in order without skipping levels, and every table has header cells. The checkboxes in the cheatsheet checklists are named after their item.
- **Images and diagrams:** the only image is the logo, and its link is named "AZ-305 Study Notes". Each of the 76 diagrams is named after its section, such as "Diagram: Domain Overview". If JavaScript is off, you see the diagram's text definition instead of an empty box.
- **Colour and contrast:** all text meets the WCAG AA contrast ratio of 4.5:1. That includes the buttons on the home page, the skip link, search results, the search placeholder, and the labels inside diagrams and pie charts. Diagram lines, arrowheads and focus outlines reach at least 3:1. Links in running text are underlined in their own colour, so they never rely on colour alone.
- **Zoom and small screens:** the layout reflows down to 320 pixels wide (the equivalent of 400% zoom) without the page scrolling sideways. On narrow screens the navigation moves into a menu. Diagrams stop shrinking once their labels reach 12 pixels, and scroll inside their own box from there.
- **One theme:** the site has a single dark theme, so there's no setting to get wrong and no preference is stored in your browser. Diagrams keep Mermaid's light boxes, with their lines and labels coloured to stand out on the dark page.

## 🔍 Latest Check

**December 9, 2026.** This was a full check of the site, done in two passes.

I checked all nine pages with [axe-core](https://github.com/dequelabs/axe-core) 4.14.1 against the WCAG 2.0, 2.1 and 2.2 Level A and AA rules and axe's best-practice rules. I ran it at desktop width (1,280 pixels) and at 320 pixels, waiting each time for all 76 diagrams to render, and again with search showing results. axe can't check everything, so I also measured these myself:

- the text on the home page buttons and the skip link
- links in running text, and their underlines
- the search placeholder and search results
- every label, line and arrowhead in every diagram and pie chart

By hand, I checked that the Previous and Next buttons have the right names and show their focus outline.

The first pass found these WCAG failures:

- **Contrast (1.4.3):** the footer credit line (2.2:1), the sidebar credit on narrow screens, the label on the **Start Studying** button (3.1 to 3.9:1), the skip link (4.1:1), the search placeholder (3.3:1), the text on one branch colour in the mind maps (2.6:1), the percentages on the home page pie chart (1.1 to 2.8:1), and the title and legend of the cheatsheet pie chart (1.4:1)
- **Use of colour (1.4.1):** links in running text differed from the text around them by colour alone (1.6:1), with an underline too faint to see (1.4:1)
- **Non-text contrast (1.4.11):** the lines and arrowheads in every flowchart (1.2:1), so arrows all but disappeared on the dark page
- **Keyboard (2.1.1):** tables and code blocks that scroll sideways couldn't take focus

It also found problems beyond WCAG:

- a second footer landmark
- five empty table header cells
- the previous and next page links laid out as a table
- table styling that makes some browsers drop table semantics

I fixed all of them. For the second pass, I applied the fixes to all nine live pages in the browser before publishing them. Then I repeated the check with the same pages, widths and states:

- axe found no violations, best-practice rules included.
- Every measured text now reaches at least 4.5:1: search results 5.2:1, pie chart labels 5.7:1, mind map labels 6.8:1.
- Diagram lines and arrowheads reach 3.8:1, and focus outlines 7.1:1.
- No diagram label is smaller than 12 pixels.
- Every box that scrolls sideways takes focus and has its own name.

Once the fixes were published, I checked all nine pages again on the live site at both widths, and with search showing results, with the same result.

Automated tools catch only part of what matters, so treat this as a self-assessment, not a guarantee.

## 💻 Supported Environments

The site is built for current versions of Microsoft Edge, Google Chrome, Mozilla Firefox and Apple Safari, on desktop and mobile. If something doesn't work with NVDA, JAWS, Narrator, VoiceOver, TalkBack or another assistive technology, treat it as a bug and report it.

## ⚠️ Known Limitations

- **Not yet tested by a screen-reader user.** The checks above are automated or done by keyboard. Nobody has yet worked through the notes with NVDA, JAWS or VoiceOver.
- **Not every page has been tabbed through by hand.** The automated checks found no focus problems. I checked the Previous and Next buttons by hand, but I haven't yet tabbed through each page from top to bottom.
- **No automated check runs when the site is built,** so a later change could introduce a problem that stays until the next manual check.
- **Diagrams are drawn as images.** A screen reader announces each diagram by the name of its section, but it may not be able to follow the diagram box by box, and the diagrams have no separate text description.
- **The two pie charts match slices to their legend by colour.** Each legend entry spells out its domain and weight, and the home page also has a table with the same weights.
- **Wide tables, code blocks and diagrams scroll sideways** rather than shrinking the text. At desktop width, 33 of the 76 diagrams do, and on a 320-pixel screen 69 of them do. You can scroll them with the keyboard, but it can still be awkward with a screen magnifier.
- **The arrow keys in search aren't announced.** They highlight a result on screen, but focus stays in the search box, so a screen reader doesn't read the highlighted result. Press **Tab** to move through the results as links instead.
- **The theme credit is hidden on narrow screens,** to keep the Tab order in step with the page. Just the Docs is still credited in the footer of every page.
- **English only.** The notes follow the English version of the exam and Microsoft's English documentation.

## 🐞 Reporting a Barrier

If something gets in your way, please [open an issue](https://github.com/marcogrimaldi29/az-305-study-notes/issues/new?template=ISSUE_TEMPLATE.md), choose **🐛 Bug** (or **📱 Device issue** if it only happens on one device), and start the title with **"Accessibility:"**.

It helps to include:

- What you were trying to do, and what got in the way
- A link to the page or section
- Your device, operating system and browser
- Any assistive technology you use, with its version if you know it
- A screenshot or recording, only if you're comfortable sharing one

You never need to share anything about your own functional diversity, only what went wrong. If you can't use GitHub, send me a private message on [LinkedIn](https://www.linkedin.com/in/marco-grimaldi29/) instead, starting it with **"Accessibility: AZ-305 Study Notes"**.

## 🔄 What Happens Next

Barriers that stop you reading or moving around the notes come first, ahead of other site bugs and content reports. I maintain the site on my own, so fixes are best effort, as the [contributing guide](CONTRIBUTING.md) explains. If a fix will take a while, I'll suggest a workaround on the issue where there is one.

---

*Last reviewed: December 9, 2026.*
