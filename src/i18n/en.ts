export const en = {
  common: {
    appName: 'SomBill ERP System',
    search: 'Search',
    save: 'Save',
    cancel: 'Cancel',
    loading: 'Loading...',
    confirm: 'Confirm',
    print: 'Print',
    exportPdf: 'Export PDF',
  },
  roles: {
    super_admin: 'Super Admin',
    manager: 'Manager / Owner',
    cashier: 'Cashier',
    accountant: 'Accountant',
    inventory_manager: 'Inventory Manager',
    sales_person: 'Sales Person',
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
