import definitions from '../../test-data/development-accounts.json';

// Public, opt-in development identities shared with the C# seed resource.
export function account(name: string) {
  if (!Object.hasOwn(definitions, name)) throw new Error(`Unknown development account: ${name}`);
  const { username, password } = definitions[name as keyof typeof definitions];
  return { username, password };
}
export const taskOwner = account('taskOwner');
export const administrator = account('administrator');
export function withAccount<T extends { account: string }>(fixture: T) {
  const { account: name, ...scenario } = fixture;
  return { ...account(name), ...scenario };
}
