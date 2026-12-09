{
  // Mermaid's default theme, with a few colours changed so diagrams meet
  // WCAG AA on the dark page (#27262b). Measured December 2026:
  //  - lines and arrowheads: #808080 is 3.8:1 on the page and 3.9:1 on the
  //    pale-yellow subgraph boxes (#ffffde) they cross. The theme's #333333
  //    was 1.2:1 on the page, so arrows all but disappeared;
  //  - mind map labels: the third branch (cScale3, #c386ff) had white text
  //    at 2.6:1. #1a1a1a is 6.8:1. Mind map sections count from cScale1, so
  //    the third branch, .section-2, takes cScaleLabel3;
  //  - pie charts: the title and legend were black, 1.4:1 on the page.
  //    #e6e1e8, the body text colour, is 11.7:1.
  themeVariables: {
    lineColor: "#808080",
    arrowheadColor: "#808080",
    cScaleLabel3: "#1a1a1a",
    pieTitleTextColor: "#e6e1e8",
    pieLegendTextColor: "#e6e1e8"
  }
}
