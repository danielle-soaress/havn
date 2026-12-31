const base = import.meta.env.BASE_URL

export const SIGN_IN_REQUIRED = 'sign-in-required'

export const GITHUB_URL = 'https://github.com/danielle-soaress/havn'

export const links = {
  home: base,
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
}
