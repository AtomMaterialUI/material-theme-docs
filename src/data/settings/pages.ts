// Maps a settings bean (the part of a section id after the file id) to the docs page describing it.
const pages: Record<string, string> = {
  accentModeState: 'accent-mode',
  accentState: 'accents',
  animationsState: 'animations',
  applicationFrameState: 'window-coloring',
  colorOverridesState: 'theme-color-overrides',
  colorSchemeState: 'color-schemes',
  compactState: 'spacing-settings',
  contrastState: 'contrast',
  customThemeState: 'custom-themes',
  favoriteThemesState: 'theme-randomizer',
  featuresState: 'features-settings',
  fileHeaderState: 'file-header-settings',
  islandsState: 'islands-settings',
  languageAdditionsState: 'language-additions',
  lightCustomThemeState: 'custom-themes',
  otherTweaksState: 'other-tweaks-settings',
  peekState: 'peek',
  projectTreeState: 'trees-settings',
  regionsState: 'regions',
  splashState: 'splash-screens',
  tabsState: 'tab-settings',
  themeIgnoresState: 'theme-ignores',
  titleBarState: 'project-title-bar-settings',
  uiComponentsState: 'ui-component-settings',
};

export function settingsPageUrl(sectionId: string): string | undefined {
  const page = pages[sectionId.slice(sectionId.indexOf('-') + 1)];

  return page ? `/docs/configuration/${page}/` : undefined;
}
