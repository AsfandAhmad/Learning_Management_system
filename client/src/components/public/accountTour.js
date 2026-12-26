const OTHER = '[data-tour="account-other"]';
const FORM = '[data-tour="account-form"]';

const MENU_STEP = {
  target: '[data-tour="main-nav"]',
  title: 'Look around first',
  text: 'You can browse every published course without logging in.',
};

export const LOGIN_TOUR = [
  { target: FORM, title: 'Log in here', text: 'Enter the email and password you signed up with. The eye shows your password.' },
  { target: OTHER, title: 'New, or in the wrong place?', text: 'Create an account here, or switch to the other login page.' },
  MENU_STEP,
];

export const REGISTER_TOUR = [
  { target: FORM, title: 'Fill in your details', text: 'Boxes marked with a star are needed. The rest are up to you.' },
  { target: OTHER, title: 'Already signed up?', text: 'Go to the login page from here.' },
  MENU_STEP,
];
