/*
 * Copyright 2018 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import engine = require('../..');

const { Compiler, Runtime, createTemplateLoader, createScriptResolver, resly } = engine;
const compiler = new Compiler()
  .withDirectory('.')
  .withRuntimeVar(['title'])
  .withTemplateLoader(createTemplateLoader())
  .withScriptResolver(createScriptResolver(['.']))
  .withModuleImportGenerator((dir, name, id) => Compiler.defaultModuleGenerator(dir, name, id));

async function render(source: string) {
  const runtime = new Runtime().setGlobal('title', 'Example');
  const template = await compiler.compileToFunction(source);
  const html: string = await template(runtime);
  const embedded = await new Compiler().includeRuntime(true).compileToFunction(source);
  const result: string = await embedded.main({ title: 'Example' });
  const generated: string = await compiler.compileToString(source);
  return { html, result, generated };
}

compiler.withTemplateLoader(async () => ({ data: '<p>child</p>' }));
compiler.withTemplateLoader(() => ({ code: 'child($);' }));
resly({ code: '<p>Hello</p>' });
// @ts-expect-error HTL source must be a string.
compiler.compileToString(123);
// @ts-expect-error A template loader must return template data or code.
compiler.withTemplateLoader(async () => ({ path: 'empty' }));
// @ts-expect-error resly requires the template code.
resly({});
