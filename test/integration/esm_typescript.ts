// Copyright 2026 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import * as assert from 'assert';
import {execFileSync} from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as supertest from 'supertest';
import {getUserFunction} from '../../src/loader';
import {getTestServer} from '../../src/testing';

describe('TypeScript ES module function', () => {
  it('should compile, load, and serve a NodeNext project', async function () {
    this.timeout(15000);
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-esm-ts-'));
    try {
      fs.mkdirSync(path.join(directory, 'src'));
      const scopeDirectory = path.join(
        directory,
        'node_modules',
        '@google-cloud',
      );
      fs.mkdirSync(scopeDirectory, {recursive: true});
      // Test the package's public exports against the locally built framework.
      fs.symlinkSync(
        process.cwd(),
        path.join(scopeDirectory, 'functions-framework'),
        'junction',
      );
      fs.writeFileSync(
        path.join(directory, 'package.json'),
        JSON.stringify({type: 'module', main: 'dist/index.js'}),
      );
      fs.writeFileSync(
        path.join(directory, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            strict: true,
            rootDir: 'src',
            outDir: 'dist',
          },
          include: ['src/**/*.ts'],
        }),
      );
      fs.writeFileSync(
        path.join(directory, 'src', 'message.ts'),
        "export const message = 'Hello from TypeScript ESM';\n",
      );
      fs.writeFileSync(
        path.join(directory, 'src', 'index.ts'),
        `import {http} from '@google-cloud/functions-framework';
import {message} from './message.js';

http('helloEsmTypescript', (_req, res) => {
  res.status(200).json({message});
});
`,
      );
      execFileSync(process.execPath, [
        require.resolve('typescript/bin/tsc'),
        '-p',
        directory,
      ]);

      const loaded = await getUserFunction(
        directory,
        'helloEsmTypescript',
        'http',
      );
      assert.ok(loaded);
      assert.strictEqual(loaded.signatureType, 'http');
      await supertest(getTestServer('helloEsmTypescript'))
        .get('/')
        .expect(200, {message: 'Hello from TypeScript ESM'});
    } finally {
      // The integration-test CI matrix runs Node.js 18 and later.
      // eslint-disable-next-line n/no-unsupported-features/node-builtins
      fs.rmSync(directory, {recursive: true, force: true});
    }
  });
});
