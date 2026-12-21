# tree-sitter-lyn

Tree-sitter grammar for the [Lyn programming language](https://github.com/Exelyn-Research/lyn-lang), a compiled systems language with C99 output, ARC memory management, and `requires` / `ensures` / `invariant` contracts.

The grammar follows the Lyn 1.3.0 syntax: imports, constants, structs with field invariants, functions with contracts, modules, generics, struct literals, lambdas with typed parameters and block bodies, `test` blocks, traits and `impl` blocks, generic bounds, `dyn` dispatch, `@cimport("header.h")`, C FFI declarations (`@link`, `extern "C"`, `cstr`, `ptr`, `null`), `if` expressions, `match`, range loops, pipelines, raw strings, and string interpolation.

Repository: [Exelyn-Research/tree-sitter-lyn](https://github.com/Exelyn-Research/tree-sitter-lyn)

## Usage

Add the grammar to a Tree-sitter-compatible editor. For Neovim with `nvim-treesitter`, register `lyn` as `source.lyn` and point it at this repository. The parser is generated from `grammar.js`; `src/parser.c` and `src/tree_sitter/` are checked in for direct C use.

```lua
vim.treesitter.language.register('lyn', 'lyn')
```

The highlight query is in `queries/highlights.scm`; `queries/locals.scm` provides local scope and definition captures.

## Development

```sh
npm install
npx tree-sitter generate
npx tree-sitter test
```

The corpus in `test/corpus/core.txt` covers declarations, contracts, struct literals, capturing closures, generic types, channels, `match`, and control flow. `test/corpus/v11.txt` covers the v1.1 standard-library surface, `Mutex` / `ProcessOutput` / `Regex` / `WebSocket`, block-bodied lambdas, rate-limit setup, and inline `test` blocks. `test/corpus/v12.txt` covers C FFI declarations and null pointer contracts. `test/corpus/v13.txt` covers traits, `impl`, bounded generics, `dyn` types, and C header imports.

## Syntax notes

- Line comments use `//`; block comments use `/* ... */`.
- Raw strings use `r"..."`, `r#"..."#`, through `r########"..."########`.
- Contract clauses are `requires expr`, `ensures expr`, and struct `invariant expr`.
- `old(expr)` and `result` are available in `ensures` clauses.
- Type names begin with an uppercase letter; identifiers may use any case.
- `chan<T>(capacity)` creates a channel; `|| expr` and `|x: T| expr` are lambdas, and either body may be a block.
- `test "name" { ... }` declares an inline test block.
- `@link("lib")` precedes `extern "C" fn` declarations; `cstr`, `ptr`, and `null` are built-in FFI types and literals.
- `std.time`, `std.sync`, `std.process`, `std.regex`, and `std.log` are builtin modules. Lyn 1.3.0 adds `trait` / `impl` / `dyn`, generic trait bounds, and `@cimport("header.h")`; `--static` and `windows-x86_64` are compiler targets, not grammar nodes.

## License

Apache-2.0. See `LICENSE`.
