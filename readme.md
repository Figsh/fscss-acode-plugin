# FSCSS Support for Acode

Syntax highlighting, autocomplete, snippets, checks and definitions for **FSCSS** (Figured Shorthand Cascading Style Sheets) in Acode.

---

## Installation

1. Download `fscss-acode-plugin.zip` from the [Releases](https://github.com/Figsh/fscss-acode-plugin/releases) page (use the attached asset, **not** "Source code").
2. Open **Acode** → **Settings → Plugins**.
3. Tap **`+` → LOCAL**, select the zip, and wait for installation to finish.
4. Open any `.fscss` or `.xfscss` file. Highlighting activates automatically (or pick **FSCSS** from the syntax mode selector).

---

## Features

### File icon
`.fscss` and `.xfscss` files get the FSCSS icon in the file browser and editor tabs.

### Syntax highlighting
`@define`, `pattern`, `@fun`, `@obj`, `@import`, `@use`, `@match`, `@arr`, `@event`, `@random`, `@ext`, built-in functions, `$variables`, `--custom-props`, `%2(...)` helpers and array methods.

### Autocomplete (v1.1+)
Suggestions appear as you type (turn on **Live autocompletion** in Acode's editor settings, or trigger them manually). They include:

- `@` at-rules with signatures and short descriptions
- Calls to `@define` blocks written in the current file, with parameter placeholders
- Names after `@arr.`, `@fun.` and `@event.` taken from the current file
- Array methods after `@arr.name!.`
- `$variables` declared in the file and `str()` labels
- Built-in functions: `num`, `count`, `length`, `copy`, `rpt`, `exec`, `inline`, `pattern`, `mx`, `mxs`, `ratio-fit`
- 1.2.5+ property shorthands (`px`, `stack`, `rounded`, `bg`, …) with their expansions
- CSS colors and common values

### Snippets
Type a trigger and pick it from the suggestion list. Tab stops are supported.

| Trigger | Inserts |
| --- | --- |
| `def` / `defb` / `defc` | `@define` (property / backtick block) / call a define |
| `fun` / `funu` / `obj` / `use` | `@fun`, `@fun.name.prop.value`, `@obj`, `@use()` |
| `imp` `impm` `impa` `impw` `impr` | `@import` variants (single, multi, alias, `*`, URL) |
| `var` / `varu` / `str` / `stru` | variable, `$name!`, `str()`, str label |
| `arr` `arrl` `arri` `arrr` `arrri` `ajon` `arls` | array declare, loop, item, random, join, list |
| `rand` / `randa` | `@random` (list / array) |
| `num` `cou` `rpt` `cpy` `ext` | utility functions |
| `even` / `evu` | `@event` / call an event |
| `key` / `keym` / `attr` | compact `@keyframes`, attribute selector |
| `pat` / `pct` / `vend` | `pattern()`, `%n(...)`, vendor prefixes |
| `exe` / `exew` | `exec(_log)` / `exec(_warn)` |

### Checks
Underlines appear in the editor for:

- Unclosed backticks, brackets and braces
- `@define` parameters read without `@use(param)`
- Undefined `@arr.name`, `@fun.name`, `@event.name`, `$var!` and `@define` calls (skipped when the file uses `@import`)
- Unknown or chained array methods
- Empty `@import()` / `@arr`

Open the command palette and run **FSCSS: Check current file** for a list with line numbers.

### Definitions
Long-press / hover a symbol to see its signature and description, or run **FSCSS: Help for symbol at cursor**. Symbols defined in your file (`@define`, variables, `str()` blocks) show their own definition.

---

## Example

```css
@define center(elem){`
  @use(elem){
    display:flex;
    justify-content:center;
    align-items:center;
  }
`}

@center(.box)
```

## Links
- Website: https://fscss.devtem.org
- Docs: https://fscss.devtem.org/docs
- VS Code extension: https://github.com/Figsh/fscss-vscode-extension
