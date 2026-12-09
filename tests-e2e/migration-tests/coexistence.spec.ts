import { test, expect } from '@playwright/test';
import { apiConfig, uiConfig, backend } from '../backend-config';
import { LoginPage } from '../pages/LoginPage';
import { CreateTodoPage } from '../pages/CreateTodoPage';

const run = process.env.E2E_REHEARSAL_ID;
if (!run || !/^[a-z0-9-]{1,20}$/.test(run)) throw new Error('Supply a unique E2E_REHEARSAL_ID (1-20 lowercase letters/digits/hyphens)');
const phase = process.env.E2E_REHEARSAL_PHASE;
const javaTitle = `rehearsal-${run}-java`;
const csharpTitle = `rehearsal-${run}-cs`;

test(`C16 ${phase}: backend selection and separate data survive rollback`, async ({ page, request }) => {
  expect(backend).toBe(phase === 'csharp' ? 'csharp' : 'java');
  const requested: string[] = [];
  page.on('request', req => { if (req.url().includes('/api/')) requested.push(req.url()); });
  const login = new LoginPage(page, uiConfig.baseUrl);
  await login.goto();
  expect(await login.login('testuser262501', 'password123')).toBe(true);
  await expect(page.getByRole('heading', { name: 'Todo List', exact: true })).toBeVisible();
  // Exercise the relative proxy as well as the direct URL used by React login.
  const rows = await page.evaluate(async () => {
    const response = await fetch('/api/todos', {
      headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` }
    });
    if (!response.ok) throw new Error(`Relative proxy returned ${response.status}`);
    return response.json();
  });
  expect(requested.some(url => url.startsWith(`${apiConfig.apiBaseUrl}/auth/login`))).toBe(true);
  if (phase === 'java-rollback') {
    expect(rows.map((item: any) => item.title)).toContain(javaTitle);
    expect(rows.map((item: any) => item.title)).not.toContain(csharpTitle);
    const filter = page.getByRole('textbox', { name: 'Filter by Title', exact: true });
    await filter.fill(javaTitle);
    await expect(page.getByRole('cell', { name: `Todo: ${javaTitle}`, exact: true })).toBeVisible();
    // C# writes remain in C# while the UI is back on Java.
    const authenticated = await request.post('http://localhost:8082/api/auth/login', {
      data: { username: 'testuser262501', password: 'password123' }
    });
    expect(authenticated.ok()).toBeTruthy();
    const csharpRows = await request.get('http://localhost:8082/api/todos', {
      headers: { Authorization: `Bearer ${await authenticated.text()}` }
    });
    expect(csharpRows.ok()).toBeTruthy();
    const candidateRows = await csharpRows.json();
    const candidateWitness = candidateRows.find((item: any) => item.title === csharpTitle);
    expect(candidateWitness, 'C# witness survives while frontend is on Java').toBeTruthy();
    const removed = await request.delete(`http://localhost:8082/api/todos/${candidateWitness.id}`, {
      headers: { Authorization: `Bearer ${await authenticated.text()}` }
    });
    expect(removed.ok()).toBeTruthy();
  } else {
    expect(rows.map((item: any) => item.title)).not.toContain(javaTitle);
    expect(rows.map((item: any) => item.title)).not.toContain(csharpTitle);
    const title = phase === 'csharp' ? csharpTitle : javaTitle;
    const create = new CreateTodoPage(page, uiConfig.baseUrl);
    await create.goto();
    await create.createTodo(title, 'definite', false, new Date().toISOString().slice(0, 16));
    await page.reload();
    await page.getByRole('textbox', { name: 'Filter by Title', exact: true }).fill(title);
    await expect(page.getByRole('cell', { name: `Todo: ${title}`, exact: true })).toBeVisible();
  }
});
