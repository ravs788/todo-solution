import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test';
import { apiConfig } from '../backend-config';
import { administrator, taskOwner } from '../fixtures/accounts';

type Schema = {
  $ref?: string;
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
};

type Contract = {
  paths: Record<string, Record<string, {
    responses: Record<string, { content?: Record<string, { schema: Schema }> }>;
  }>>;
  components?: { schemas?: Record<string, Schema> };
};

const base = apiConfig.apiBaseUrl.replace(/\/$/, '');
const todos = `${base}/todos`;
const problemJson = 'application/problem+json';

async function fetchContract(request: APIRequestContext): Promise<Contract> {
  const response = await request.get(new URL('../openapi/v1.json', `${base}/`).href);
  expect(response.status()).toBe(200);
  return response.json();
}

async function signIn(request: APIRequestContext, account: typeof taskOwner) {
  const response = await request.post(`${base}/auth/login`, {
    data: { username: account.username, password: account.password }
  });
  expect(response.status()).toBe(200);
  return { Authorization: `Bearer ${await response.text()}` };
}

function expectSchema(contract: Contract, schema: Schema | undefined, type: string): Schema {
  expect(schema, `OpenAPI should declare a ${type} schema`).toBeDefined();
  const resolved = schema!.$ref
    ? contract.components?.schemas?.[schema!.$ref.split('/').at(-1)!]
    : schema;
  expect([resolved?.type].flat()).toContain(type);
  return resolved!;
}

function declaredSchema(contract: Contract, response: APIResponse, path: string, method: string,
  status: number, mediaType: string) {
  expect(response.status(), `${method.toUpperCase()} ${path}`).toBe(status);
  expect(response.headers()['content-type']?.split(';', 1)[0]).toBe(mediaType);
  return contract.paths[path]?.[method]?.responses[status]?.content?.[mediaType]?.schema;
}

function expectRequiredFields(schema: Schema, body: object) {
  for (const property of schema.required ?? []) {
    expect(body).toHaveProperty(property);
  }
}

async function expectProblem(contract: Contract, response: APIResponse, path: string, method: string, status: number) {
  const schema = expectSchema(contract, declaredSchema(contract, response, path, method, status, problemJson), 'object');
  expectSchema(contract, schema.properties?.status, 'integer');
  const body = await response.json();
  expectRequiredFields(schema, body);
  expect(body).toMatchObject({ status, title: expect.any(String) });
  return body;
}

test('Todo lookup matches the declared success, authorization, and ownership responses', { tag: '@regression' },
  async ({ request }) => {
    const contract = await fetchContract(request);
    const owner = await signIn(request, taskOwner);
    const other = await signIn(request, administrator);
    const title = `OpenAPI lookup ${randomUUID()}`;
    const tag = 'openapi-pilot';
    const created = await request.post(todos, { headers: owner, data: { title, tags: [tag] } });
    expect(created.status()).toBe(200);
    const { id } = await created.json();
    expect(id).toBeGreaterThan(0);
    const url = `${todos}/${id}`;
    const path = '/api/todos/{id}';

    try {
      const found = await request.get(url, { headers: owner });
      const schema = expectSchema(contract, declaredSchema(contract, found, path, 'get', 200, 'application/json'), 'object');
      const body = await found.json();
      expectRequiredFields(schema, body);
      expectSchema(contract, schema.properties?.id, 'integer');
      expectSchema(contract, schema.properties?.title, 'string');
      expectSchema(contract, schema.properties?.completed, 'boolean');
      const tags = expectSchema(contract, schema.properties?.tags, 'array');
      const tagSchema = expectSchema(contract, tags.items, 'object');
      expectSchema(contract, tagSchema.properties?.name, 'string');
      expect(body).toMatchObject({ id, title, completed: false, tags: [{ id: expect.any(Number), name: tag }] });
      expectRequiredFields(tagSchema, body.tags[0]);

      await expectProblem(contract, await request.get(url, { headers: { Accept: problemJson } }), path, 'get', 403);
      const hidden = await request.get(url, { headers: { ...other, Accept: problemJson } });
      await expectProblem(contract, hidden, path, 'get', 404);
    } finally {
      expect((await request.delete(url, { headers: owner })).status()).toBe(204);
    }
  });

test('Todo creation documents model validation, legacy text errors, and consumed restore keys', { tag: '@regression' },
  async ({ request }) => {
    const contract = await fetchContract(request);
    const owner = await signIn(request, taskOwner);
    const path = '/api/todos';
    const title = `OpenAPI restore ${randomUUID()}`;
    const unauthorized = await request.post(todos, { headers: { Accept: problemJson }, data: { title } });
    await expectProblem(contract, unauthorized, path, 'post', 403);

    const invalid = await request.post(todos, {
      headers: { ...owner, Accept: problemJson },
      data: { title, completed: { invalid: true } }
    });
    const validation = await expectProblem(contract, invalid, path, 'post', 400);
    expect(validation.errors).toHaveProperty(['$.completed']);

    const badKey = await request.post(todos, {
      headers: { ...owner, 'Idempotency-Key': 'not-a-uuid', Accept: 'text/plain' }, data: { title }
    });
    expectSchema(contract, declaredSchema(contract, badKey, path, 'post', 400, 'text/plain'), 'string');
    expect(await badKey.text()).toBe('Idempotency-Key must be a nonempty UUID.');
    const jsonError = await request.post(todos, {
      headers: { ...owner, 'Idempotency-Key': 'not-a-uuid', Accept: 'application/json' }, data: { title }
    });
    expectSchema(contract, declaredSchema(contract, jsonError, path, 'post', 400, 'application/json'), 'string');
    expect(await jsonError.json()).toBe('Idempotency-Key must be a nonempty UUID.');

    const headers = { ...owner, 'Idempotency-Key': randomUUID() };
    const created = await request.post(todos, { headers, data: { title } });
    expect(created.status()).toBe(200);
    const body = await created.json();
    expect(body.id).toBeGreaterThan(0);
    try {
      const schema = expectSchema(contract, declaredSchema(contract, created, path, 'post', 200, 'application/json'), 'object');
      expectRequiredFields(schema, body);
      expectSchema(contract, schema.properties?.id, 'integer');
      expectSchema(contract, schema.properties?.title, 'string');
      expect(body).toMatchObject({ title, completed: false });
    } finally {
      expect((await request.delete(`${todos}/${body.id}`, { headers: owner })).status()).toBe(204);
    }

    const consumed = await request.post(todos, { headers: { ...headers, Accept: problemJson }, data: { title } });
    await expectProblem(contract, consumed, path, 'post', 410);
  });
