/*
 * Copyright 2019 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
/* eslint-disable no-template-curly-in-string,no-control-regex */
const moo = require('moo');

function parseString(str) {
  // Consume escaped backslashes in the same pass so \\u{...} stays literal.
  const body = str.slice(1, -1).replace(/\\u\{([a-fA-F0-9]+)\}|\\.|"/g, (token, hex) => {
    if (hex) {
      const char = String.fromCodePoint(Number.parseInt(hex, 16));
      return JSON.stringify(char).slice(1, -1);
    }
    if (token === '\\\'') {
      return '\'';
    }
    return token === '"' ? '\\"' : token;
  });
  return JSON.parse(`"${body}"`);
}

const lexer = moo.states({
  main: {
    TEXT_PART: { match: /[^$\\\x03]+/, lineBreaks: true },
    EXPR_START: { match: /\$\{/, push: 'expr' },
    ESC_EXPR: /\\\$/,
    DOLLAR: '$',
    EOF: /\03/,
  },
  expr: {
    EOF: /\x03/,
    COMMENT: /<!--\/\*.*?\*\/-->/,
    EXPR_END: { match: '}', pop: 1 },
    DOT: '.',
    LBRACKET: '(',
    RBRACKET: ')',
    AND_OP: '&&',
    OR_OP: '||',
    NEQ: {
      match: '!=',
      value: () => '!==',
    },
    NOT_OP: '!',
    COMMA: ',',
    ARRAY_START: '[',
    ARRAY_END: ']',
    OPTION_SEP: '@',
    TERNARY_Q_OP: '?',
    TERNARY_BRANCHES_OP: ':',
    LEQ: '<=',
    LT: '<',
    GEQ: '>=',
    GT: '>',
    EQ: {
      match: '==',
      value: () => '===',
    },
    ASSIGN: '=',
    ID: {
      match: /[a-zA-Z_][a-zA-Z0-9_:]*/,
      type: moo.keywords({
        BOOL_CONSTANT: ['true', 'false'],
        IN_OP: 'in',
      }),
    },
    FLOAT: /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/,
    INT: /-?\d+/,
    WS: { match: /\s+/, lineBreaks: true },

    S_STRING: {
      match: /'(?:\\u(?:[a-fA-F0-9]{4}|\{[a-fA-F0-9]+\})|\\["'\\btnfr]|[^'\n\\])*'/,
      value: parseString,
    },
    D_STRING: {
      match: /"(?:\\u(?:[a-fA-F0-9]{4}|\{[a-fA-F0-9]+\})|\\["'\\btnfr]|[^"\n\\])*"/,
      value: parseString,
    },
  },
});

module.exports = lexer;
