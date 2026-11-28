export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Builds a unique, readable customer so parallel runs never share data. */
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  const id = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  return {
    firstName: 'Ada',
    lastName: `Tester-${id}`,
    postalCode: 'EC1A 1BB',
    ...overrides,
  };
}
