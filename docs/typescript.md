# Typescript

This guide is an example of how to develop a function in Typescript with
the Functions Framework.

1. Create a new Node.js project using the npm CLI.

   ```sh
   mkdir typescript-function && cd typescript-function
   npm init -y
   ```

1. Install the required packages:

   ```sh
   npm install @google-cloud/functions-framework
   npm install --save-dev typescript
   ```

1. Create a `tsconfig.json` in the root directory of your project with the following contents:

   ```json
   {
     "compilerOptions": {
       "target": "es2016",
       "module": "commonjs",
       "esModuleInterop": true,
       "strict": true,
       "outDir": "dist"
     },
     "include": ["src/**/*"],
     "exclude": ["node_modules"]
   }
   ```

1. Update your `package.json` with scripts for building and running your application:

   ```json
   {
     "main": "dist/index.js",
     "scripts": {
       "build": "tsc",
       "start": "functions-framework --target=TypescriptFunction",
       "prestart": "npm run build",
       "gcp-build": "npm run build"
     },
     ...
   }
   ```

   - The `main` field must be configured to the compiled source code file that contains your function source.
   - The [`gcp-build` script](https://cloud.google.com/functions/docs/writing/specifying-dependencies-nodejs#executing_custom_build_steps_during_deployment) is run when deploying your application Google Cloud Functions. It allows you to configure build steps that depend on `devDependencies`.

1. Create a `.gitignore` that ensures your `node_modules` and compiled code are not checked into source control and are not uploaded when you deploy to Google Cloud Functions.

   ```
   node_modules/
   dist/
   ```

1. Create a `src/index.ts` file with your function source code.

   **Example Typescript HTTP Function**

   ```typescript
   import * as ff from '@google-cloud/functions-framework';

   ff.http('TypescriptFunction', (req: ff.Request, res: ff.Response) => {
     res.send('OK');
   });
   ```

   **Example Typescript CloudEvent Function**

   The `cloudEvent` function registration method accepts a template type that can be used to
   annotate the event payload type you expect.

   ```typescript
   import * as ff from '@google-cloud/functions-framework';

   interface PubSubData {
     subscription: string;
     message: {
       messageId: string;
       publishTime: string;
       data: string;
       attributes?: {[key: string]: string};
     };
   }

   ff.cloudEvent<PubSubData>('TypescriptFunction', ce => {
     console.log(ce.data?.message.messageId);
   });
   ```

## Using ES modules with TypeScript

To use TypeScript with native ES modules (ESM), keep the installation and
build scripts above, add `"type": "module"` to `package.json`, and replace
the TypeScript configuration with:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src/**/*.ts"]
}
```

Keep `"main": "dist/index.js"` in `package.json` and change the `start`
script's target to `hello`. `NodeNext` uses Node.js's module resolution rules:
relative imports in TypeScript source use the `.js` extension for the files
that will be emitted by the compiler.

Create `src/message.ts`:

```typescript
export const message = 'Hello from TypeScript ESM';
```

Create `src/index.ts`:

```typescript
import {http} from '@google-cloud/functions-framework';
import {message} from './message.js';

http('hello', (_req, res) => {
  res.status(200).json({message});
});
```

Run `npm run build`, then `npm start` to start the function. With the default
port, `curl http://localhost:8080/` returns:

```json
{"message": "Hello from TypeScript ESM"}
```

For more about JavaScript ES modules, see [Using ES Modules](esm/README.md).

## Deploying with the gcloud CLI

If you correctly configured the `main` field and `gcp-build` script in your `package.json` you can deploy to Google Cloud Functions as you would any other Javascript function:

```sh
gcloud functions deploy TypescriptFunction \
--runtime nodejs16 \
--trigger-http
```
