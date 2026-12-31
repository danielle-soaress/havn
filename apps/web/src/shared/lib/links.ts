const base = import.meta.env.BASE_URL

export const SIGN_IN_REQUIRED = 'sign-in-required'

export const GITHUB_URL = 'https://github.com/danielle-soaress/havn'

const PITCH_VIDEO_ID = 'HbQnC0NeSJ4'

export const links = {
  home: base,
  pitch: `${base}pitch.html`,
  about: `${base}about.html`,
  contribute: `${base}contribute.html`,
  use: `${base}use.html`,
  useOrganizations: `${base}use.html#organizations`,
  useDevelopers: `${base}use.html#developers`,
  signIn: `${base}sign-in.html`,
  signInRequired: `${base}sign-in.html?${SIGN_IN_REQUIRED}`,
  organizationSignUp: `${base}organization-sign-up.html`,
  demoSignUp: `${base}demo-sign-up.html`,
  monitoringCenter: `${base}monitoring-center.html`,
  node: `${base}node.html`,
  installation: `${GITHUB_URL}#installation`,
  detector: `${GITHUB_URL}/tree/main/packages/sfh-detector`,
  issues: `${GITHUB_URL}/issues`,
  newIssue: `${GITHUB_URL}/issues/new`,
  fork: `${GITHUB_URL}/fork`,
  newPullRequest: `${GITHUB_URL}/compare`,
  contributionGuide: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`,
  pitchPlayer: `https://www.youtube-nocookie.com/embed/${PITCH_VIDEO_ID}?autoplay=1&playsinline=1&rel=0`,
  gitHubGuide: 'https://docs.github.com/pt/get-started/exploring-projects-on-github/contributing-to-a-project',
}
