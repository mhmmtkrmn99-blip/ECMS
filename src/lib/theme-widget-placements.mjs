export const themeWidgetSections = {
  header: {label: 'Header', nativeArea: false},
  sidebar: {label: 'Sidebar', nativeArea: true},
  footer: {label: 'Footer', nativeArea: true},
};

export const themeWidgetPlacements = {
  headerIdentity: {area: 'header', label: 'Mobile site identity', settings: '/settings/general'},
  headerMenu: {area: 'header', label: 'Desktop header menu', menu: 'primary'},
  headerSearch: {
    area: 'header', label: 'Header search', fields: {
      label: {label: 'Accessible search label', fallback: '', maxLength: 80},
      placeholder: {label: 'Search field placeholder', fallback: '', maxLength: 120},
    },
  },
  sidebarIdentity: {area: 'sidebar', label: 'Site identity', settings: '/settings/general'},
  sideMenu: {area: 'sidebar', label: 'Sidebar navigation', menu: 'sidebar'},
  mobileMenu: {area: 'sidebar', label: 'Header menu (mobile)', menu: 'primary'},
  footerIdentity: {area: 'footer', label: 'Site identity', settings: '/settings/general'},
  footerMenu: {area: 'footer', label: 'Footer navigation', menu: 'footer'},
  footerLanguage: {area: 'footer', label: 'Language links'},
  footerCredit: {
    area: 'footer', label: 'Copyright text', fields: {
      text: {label: 'Copyright text', fallback: '© {year} {site}', maxLength: 240,
        help: 'Use {year} for the current year and {site} for the site name.'},
    },
  },
  footerAdmin: {
    area: 'footer', label: 'Admin sign-in', fields: {
      label: {label: 'Admin link label', fallback: '', maxLength: 80},
    },
  },
};
