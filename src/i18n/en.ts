export const en = {
  common: {
    appName: 'Shoes Business Management System',
    search: 'Search',
    save: 'Save',
    cancel: 'Cancel',
    loading: 'Loading...',
    confirm: 'Confirm',
    print: 'Print',
    exportPdf: 'Export PDF',
  },
  roles: {
    manager: 'Manager',
    cashier: 'Cashier',
  },
  pos: {
    holdCart: 'Hold Cart',
    resumeCart: 'Resume Cart',
    checkout: 'Checkout',
    openShift: 'Open Shift',
    closeShift: 'Close Shift',
  },
} as const;

export type TranslationDictionary = {
  [K in keyof typeof en]: {
    [P in keyof (typeof en)[K]]: string;
  };
};
