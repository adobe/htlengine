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

import type { DOMFactory } from './runtime/DOMFactory';

type Globals = Record<string, unknown>;
type Handler = (runtime: Runtime<unknown>, uri: string, options: Globals) => unknown;
type Template = (args: Globals) => Generator<unknown, unknown, unknown>;
type TemplateSource = { path?: string } & ({ data: string } | { code: string });
type TemplateLoader = (filePath: string, scriptId: string) => TemplateSource | Promise<TemplateSource>;
type ScriptResolver = (baseDir: string, uri: string) => string | Promise<string>;
type Renderer = <T>(runtime: Runtime<T>) => Promise<T>;
type EmbeddedRenderer = { main(resource: Globals): Promise<string> };

export function createTemplateLoader(): (filePath: string) => Promise<{ data: string; path: string }>;
export function createScriptResolver(roots: string | string[]): (baseDir: string, uri: string) => Promise<string>;
export function resly(options: { code: string }): () => <N, F>(
  node: N, file: F, next: (error: Error | null, result?: unknown, file?: F) => void
) => void;

export class Compiler<Embedded extends boolean = false> {
  static defaultModuleGenerator(baseDir: string, varName: string, moduleId: string): string;
  /** @deprecated Use withDirectory instead. */
  withOutputDirectory(dir: string): this;
  withDirectory(dir: string): this;
  withOutputFile(outFile: string): this;
  withRuntimeGlobalName(name: string): this;
  withRuntimeVar(name: string | string[]): this;
  withRuntimeHTLEngine(mod: string): this;
  includeRuntime<T extends boolean>(include: T): Compiler<T>;
  withSourceMap(enabled: boolean): this;
  withCodeTemplate(template: string): this;
  withDefaultMarkupContext(context: unknown): this;
  withSourceFile(file: string): this;
  withSourceOffset(offset: number): this;
  withModuleImportGenerator(fn: typeof Compiler.defaultModuleGenerator): this;
  withTemplateLoader(fn: TemplateLoader): this;
  withScriptResolver(fn: ScriptResolver): this;
  withScriptId(id: string): this;
  createTemplateCompiler(templatePath: string, outputDirectory: string, scriptId: string): Promise<Compiler>;
  compileFile(filename: string, name?: string): Promise<string>;
  compileToString(source: string, baseDir?: string): Promise<string>;
  compileToFile(source: string, name: string, baseDir?: string): Promise<string>;
  compileToFunction(source: string, baseDir?: string, localRequire?: (id: string) => unknown):
    Promise<Embedded extends true ? EmbeddedRenderer : Renderer>;
  compile(source: string, baseDir?: string): Promise<{
    template: string;
    sourceMap: { sources: string[]; mappings: string; version: number } | null;
  }>;
}

type Factory<T> = Omit<DOMFactory, 'end'> & { end(): T };

export class Runtime<Output = string> {
  static HtmlDOMFactory: new () => Factory<string>;
  static HDOMFactory: new () => Factory<unknown>;
  static VDOMFactory: new (implementation: unknown) => Factory<unknown> & {
    withKeepFragment(value: boolean): Factory<unknown>;
  };
  readonly globals: Globals;
  readonly templates: Record<string, Record<string, Template>>;
  readonly dom: Factory<Output>;
  readonly col: {
    init(collection: unknown, options?: Globals): unknown;
    len(collection: unknown): number;
    keys(collection: unknown): string[];
    get(collection: unknown, key: string | number): unknown;
    empty(collection: unknown): boolean;
    rel(key: unknown, value: unknown): boolean;
  };
  withDomFactory<T>(factory: Factory<T> | ((runtime: this) => Factory<T>)): Runtime<T>;
  withResourceLoader(loader: Handler): this;
  withIncludeHandler(handler: Handler): this;
  setGlobal(name: string, value: unknown): this;
  setGlobal(globals: Globals): this;
  listInfo(index: number | string, size: number | string): {
    index: number; count: number; first: boolean; middle: boolean; last: boolean; odd: boolean; even: boolean;
  };
  run<T>(fn: () => Generator<unknown, T, unknown>): Promise<T>;
  use(mod: new () => { use(globals: Globals): unknown }, options: Globals): Promise<unknown>;
  resource(uri: string, options: Globals): unknown;
  include(uri: string, options: Globals): unknown;
  xss(value: unknown, context: string, hint?: string): unknown;
  call(fn: Template, args: Globals): Promise<unknown>;
  template(id: string, name?: string, fn?: Template): Record<string, Template>;
  exec(name: 'join' | 'format' | 'uriManipulation', value: unknown, arg0?: unknown): unknown;
}
