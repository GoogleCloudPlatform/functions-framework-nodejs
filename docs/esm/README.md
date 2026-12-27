# Using ES Modules

The Functions Framework >= `1.9.0` supports loading your code as an ES Module.

ECMAScript modules (ES modules or ESM) are a TC39 standard, unflagged feature in Node >=14 for loading JavaScript modules. As opposed to CommonJS, ESM provides an asynchronous API for loading modules and provides a very commonly adopted syntax improvement via `import` and `export` statements.

## Example

Before:

```js
exports.helloGET = (req, res) => {
 res.send('No ESM.');
};
```

After:

```js
export const helloGET = (req, res) => {
 res.send('ESM!');
};
```

## Quickstart

<img src="https://avatars2.githubusercontent.com/u/2810941?v=3&s=96" alt="Google Cloud Platform logo" title="Google Cloud Platform" align="right" height="96" width="96"/>

Create a `package.json` file:

```json
{
  "type": "module",
  "scripts": {
    "start": "functions-framework --target=helloGET"
  },
  "main": "index.js",
  "dependencies": {
    "@google-cloud/functions-framework": "^1.9.0"
  }
}
```

Create a `index.js` file:

```js
export const helloGET = (req, res) => {
  res.send('ESM!');
};
```

Install dependencies and start the framework:

```sh
npm i
npm start
```

Go to `localhost:8080/` and see your function execute!

## Using ES modules with TypeScript

For a `NodeNext` TypeScript example, see [Using ES modules with TypeScript](../typescript.md#using-es-modules-with-typescript).
