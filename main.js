/*
 * FSCSS support for Acode (CodeMirror 6 + legacy Ace fallback)
 */
(function () {
  "use strict";

  var PLUGIN_ID = "dev.figsh.fscss";
  var MODE_NAME = "fscss";
  var EXTENSIONS = ["fscss", "xfscss"];
  var CAPTION = "FSCSS";

  var LISTS = {
    special: new Set([
      "_init", "if", "el-if", "el", "return", "_log", "_warn", "_info",
      "_error", "from", "as", "to", "default", "export"
    ]),
    builtins: new Set([
      "cos", "cin", "inline", "exec", "find", "pick", "length", "count",
      "copy", "str", "re", "store", "join", "prefix", "surround", "unit",
      "block", "num", "rpt", "mx", "mxs", "linear-gradient", "radial-gradient",
      "repeating-linear-gradient", "repeating-radial-gradient",
      "conic-gradient", "repeating-conic-gradient", "var", "calc", "min",
      "max", "clamp", "rgb", "rgba", "hsl", "hsla", "hwb", "lch", "lab",
      "color-mix", "color", "url", "attr", "counter", "counters", "element",
      "image-set", "fit-content", "minmax", "repeat", "steps", "cubic-bezier",
      "matrix", "translate", "translateX", "translateY", "translateZ",
      "scale", "scaleX", "scaleY", "scaleZ", "rotate", "rotateX", "rotateY",
      "rotateZ", "skew", "skewX", "skewY", "perspective"
    ]),
    methods: new Set([
      "length", "last", "reverse", "first", "list", "indices", "randint",
      "segment", "map", "sum", "unique", "sort", "shuffle", "min", "max",
      "obj", "xfscss"
    ]),
    colors: new Set([
      "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige",
      "bisque", "black", "blanchedalmond", "blue", "blueviolet", "brown",
      "burlywood", "cadetblue", "chartreuse", "chocolate", "coral",
      "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan",
      "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki",
      "darkmagenta", "darkolivegreen", "darkorange", "darkorchid", "darkred",
      "darksalmon", "darkseagreen", "darkslateblue", "darkslategray",
      "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue",
      "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite",
      "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "gold", "goldenrod",
      "gray", "green", "greenyellow", "grey", "honeydew", "hotpink",
      "indianred", "indigo", "ivory", "khaki", "lavender", "lavenderblush",
      "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan",
      "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey",
      "lightpink", "lightsalmon", "lightseagreen", "lightskyblue",
      "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow",
      "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine",
      "mediumblue", "mediumorchid", "mediumpurple", "mediumseagreen",
      "mediumslateblue", "mediumspringgreen", "mediumturquoise",
      "mediumvioletred", "midnightblue", "mintcream", "mistyrose",
      "moccasin", "navajowhite", "navy", "oldlace", "olive", "olivedrab",
      "orange", "orangered", "orchid", "palegoldenrod", "palegreen",
      "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru",
      "pink", "plum", "powderblue", "purple", "rebeccapurple", "red",
      "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown",
      "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue",
      "slategray", "slategrey", "snow", "springgreen", "steelblue", "tan",
      "teal", "thistle", "tomato", "turquoise", "violet", "wheat", "white",
      "whitesmoke", "yellow", "yellowgreen", "transparent", "currentColor"
    ]),
    values: new Set([
      "auto", "initial", "inherit", "unset", "revert", "revert-layer", "none",
      "normal", "bold", "bolder", "lighter", "italic", "oblique", "underline",
      "overline", "line-through", "solid", "dashed", "dotted", "double",
      "groove", "ridge", "inset", "outset", "hidden", "visible", "collapse",
      "separate", "scroll", "fixed", "local", "no-repeat", "repeat",
      "repeat-x", "repeat-y", "round", "space", "cover", "contain",
      "border-box", "padding-box", "content-box", "ellipsis", "break-word",
      "keep-all", "loose", "strict", "inline", "block", "inline-block",
      "flex", "inline-flex", "grid", "inline-grid", "table", "inline-table",
      "list-item", "contents", "flow", "flow-root", "start", "end", "left",
      "right", "center", "justify", "match-parent", "baseline",
      "first-baseline", "last-baseline", "safe", "unsafe", "stretch",
      "flex-start", "flex-end", "self-start", "self-end", "space-between",
      "space-around", "space-evenly", "row", "row-reverse", "column",
      "column-reverse", "wrap", "nowrap", "wrap-reverse", "fill",
      "max-content", "min-content", "fit-content", "available", "static",
      "relative", "absolute", "sticky", "clip", "overlay", "subgrid", "dense",
      "minmax", "auto-fill", "auto-fit", "fr", "ease", "linear", "ease-in",
      "ease-out", "ease-in-out", "step-start", "step-end", "forwards",
      "backwards", "both", "alternate", "alternate-reverse", "infinite",
      "paused", "running"
    ])
  };

  var UNITS_RE = /^(?:px|em|rem|ex|ch|pt|pc|vw|vh|vmin|vmax|deg|rad|grad|turn|s|ms|Hz|kHz|dpi|dpcm|dppx|fr|%)\b/;
  var FILE_RE = /\.(fscss|xfscss)$/i;

  /* ------------------------------------------------------------------ */
  /* CodeMirror 6 StreamLanguage Parser (Modern Acode)                   */
  /* ------------------------------------------------------------------ */
  function createFscssStreamParser() {
    return {
      name: MODE_NAME,
      startState: function () {
        return { inComment: false, stringQuote: null };
      },
      token: function (stream, state) {
        // Multi-line block comments /* ... */
        if (state.inComment) {
          if (stream.match(/^.*?\*\//)) {
            state.inComment = false;
          } else {
            stream.skipToEnd();
          }
          return "comment";
        }

        // Strings ("...", '...', `...`)
        if (state.stringQuote) {
          var q = state.stringQuote;
          while (!stream.eol()) {
            var ch = stream.next();
            if (ch === "\\") {
              stream.next();
            } else if (ch === q) {
              state.stringQuote = null;
              break;
            }
          }
          return "string";
        }

        if (stream.eatSpace()) return null;

        // Comment start
        if (stream.match("/*")) {
          state.inComment = true;
          return "comment";
        }

        // Line comment fallback
        if (stream.match("//")) {
          stream.skipToEnd();
          return "comment";
        }

        // Quote start
        var peek = stream.peek();
        if (peek === '"' || peek === "'" || peek === "`") {
          state.stringQuote = stream.next();
          return "string";
        }

        // FSCSS Variables: $name, $/name, $name!
        if (stream.match(/^\$\/?[a-zA-Z_][a-zA-Z0-9_-]*!?/)) {
          return "variableName";
        }

        // CSS Custom Properties: --var-name
        if (stream.match(/^--[a-zA-Z_][a-zA-Z0-9_-]*/)) {
          return "variableName";
        }

        // At-rules & directives: @define, @arr, @fun, @import, @media, @custom()
        if (stream.match(/^@[a-zA-Z_][a-zA-Z0-9_-]*/)) {
          return "keyword";
        }

        // Hex colors: #fff, #ffffff, #ffffffff
        if (stream.match(/^#[0-9a-fA-F]{3,8}\b/)) {
          return "number";
        }

        // Shorthand %2(...)
        if (stream.match(/^%[0-9]+(?=\s*\()/)) {
          return "number";
        }

        // Numbers + optional units
        if (stream.match(/^-?\d+(?:\.\d+)?/)) {
          stream.match(UNITS_RE);
          return "number";
        }

        // Method helpers: .length, .randint, .xfscss
        if (stream.match(/^\.([a-zA-Z_][a-zA-Z0-9_-]*)/)) {
          var method = stream.current().slice(1);
          if (LISTS.methods.has(method)) return "function(variableName)";
          return "className";
        }

        // Pseudo-classes / pseudo-elements
        if (stream.match(/^::?[a-zA-Z-]+/)) {
          return "attributeName";
        }

        // !important
        if (stream.match(/^!important\b/)) {
          return "keyword";
        }

        // Identifiers, properties, builtins, keywords
        if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_-]*/)) {
          var word = stream.current();
          if (LISTS.special.has(word) || word === "pattern") return "keyword";
          if (stream.match(/^\s*(?=\()/, false) && LISTS.builtins.has(word)) {
            return "function(variableName)";
          }
          if (stream.match(/^\s*:(?![^;{}]*\{)/, false)) {
            return "propertyName";
          }
          if (LISTS.colors.has(word) || LISTS.values.has(word)) {
            return "atom";
          }
          return "variableName";
        }

        // Operators & punctuation
        if (stream.match(/^\|\||^[!:=+\-*/<>]+/)) {
          return "operator";
        }

        stream.next();
        return null;
      },
      languageData: {
        commentTokens: { block: { open: "/*", close: "*/" } }
      }
    };
  }

  /* ------------------------------------------------------------------ */
  /* FSCSS knowledge base (source: https://fscss.devtem.org/docs, 1.2.6) */
  /* ------------------------------------------------------------------ */
  var AT = {
    define: {
      sig: "@define name(param: default) { … }",
      doc: "Reusable, parameterized style block. Read parameters inside the body with @use(param) — bare parameter names are not resolved. Call it with @name(args). Wrap full structures (e.g. @media) in a backtick block.",
      tpl: "@define ${1:name}(${2:param}: ${3:default}) {\n  ${4:property}: @use(${2});\n}"
    },
    use: {
      sig: "@use(param)",
      doc: "Reads a @define parameter inside the define body.",
      tpl: "@use(${1:param})"
    },
    fun: {
      sig: "@fun(name){ key: value; }",
      doc: "Named group of key/value pairs (design tokens). @fun.name injects the whole block, @fun.name.prop one declaration, @fun.name.prop.value only the value.",
      tpl: "@fun(${1:name}){\n  ${2:prop}: ${3:value};\n}"
    },
    arr: {
      sig: "@arr name[a, b, c]",
      doc: "1-indexed array. @arr.name[2] reads an item, @arr.name[] auto-indexes (one rule per item), @arr.name!.method uses a method. Mutate with @arr.name!+[x] and @arr.name!-[2].",
      tpl: "@arr ${1:name}[${2:a, b, c}];"
    },
    random: {
      sig: "@random([a, b, c]) / @random(@arr.name)",
      doc: "Picks one value from an inline list or a declared array (at compile time, or per render in runtime mode).",
      tpl: "@random([${1:a, b, c}])"
    },
    event: {
      sig: "@event name(arg) { if … el-if … el … }",
      doc: "Conditional values. Use if / el-if / el with return: value; Supports ==, >, <, >=, <= on numbers. Call with @event.name(value).",
      tpl: "@event ${1:name}(${2:arg}) {\n  if ${2}: ${3:value} {\n    return: ${4:a};\n  }\n  el {\n    return: ${5:b};\n  }\n}"
    },
    import: {
      sig: "@import((module) from lib-or-path)",
      doc: "Loads modules from a built-in library, local path or URL. Supports multiple names, `module as alias`, wildcard (*), and quoted remote URLs.",
      tpl: "@import((${1:module}) from ${2:lib-or-path})"
    },
    ext: {
      sig: "@ext(start, length: name)",
      doc: "Slices a string by index and stores it. Read it back as @ext.name.",
      tpl: "@ext(${1:start},${2:length}: ${3:name})"
    },
    match: {
      sig: "@match",
      doc: "Pattern lookup, available from v1.2.4. See the docs for details.",
      tpl: null
    },
    obj: {
      sig: "@obj(name){ … }",
      doc: "FSCSS object block.",
      tpl: "@obj(${1:name}){\n  ${}\n}"
    }
  };

  var CSS_AT = new Set([
    "media", "supports", "keyframes", "font-face", "layer", "container", "page",
    "charset", "namespace", "property", "document", "counter-style",
    "font-feature-values", "starting-style", "scope", "view-transition",
    "position-try", "custom", "import"
  ]);

  var FUNCS = {
    num: {
      sig: "num(expression)",
      doc: "Evaluates + - * / at compile time. Append a unit after the closing paren: num(40*4)px. Use < > instead of ( ) [ ] { } for grouping: num(<45-2> / 2 * <5-3>).",
      tpl: "num(${1:expression})"
    },
    count: {
      sig: "count(limit[, start])",
      doc: "Comma-separated number sequence: count(5) → 1,2,3,4,5. limit can be an array length (1.2.1+): count(@arr.x!.length, 1).",
      tpl: "count(${1:10}, ${2:1})"
    },
    length: {
      sig: 'length("text")',
      doc: "Character count of a string (spaces and punctuation included). Often combined with num().",
      tpl: 'length("${1:text}")'
    },
    copy: {
      sig: "copy(length, name)",
      doc: "Copies a substring (positive length from the start, negative from the end) of the value and stores it as a variable named name.",
      tpl: "copy(${1:4}, ${2:name})"
    },
    rpt: {
      sig: "rpt(count, value)",
      doc: "Repeats a value count times — handy inside content strings.",
      tpl: "rpt(${1:10}, '${2:— }')"
    },
    exec: {
      sig: "exec(_log|_warn, message)",
      doc: "Prints debugging output to the console at compile time. Produces no CSS.",
      tpl: "exec(${1:_log}, '${2:message}')"
    },
    inline: {
      sig: "inline(`…`)",
      doc: "Removes the outer curly brackets and formats the lines of the given block.",
      tpl: "inline(`\n  ${}\n`)"
    },
    str: {
      sig: 'str(name, "css properties")',
      doc: "Stores a reusable block of CSS text under a label. Writing the bare label inside a selector injects the block.",
      tpl: 'str(${1:name}, "\n  ${2:property: value;}\n")'
    },
    pattern: {
      sig: 'pattern(threshold: "description", `css`)',
      doc: "Injects CSS when a phrase elsewhere in the stylesheet is similar enough (score 0–1, default 1) to the description. Since 1.1.25.",
      tpl: 'pattern(${1:0.6}: "${2:description}", `\n  ${}\n`)'
    },
    mx: {
      sig: "mx(prop, prop, ': value;')",
      doc: "Applies one value to several properties (explicit colon and semicolon). Prefer %n(...).",
      tpl: "mx(${1:width}, ${2:height}, ': ${3:200px};')"
    },
    mxs: {
      sig: "mxs(prop, prop, 'value')",
      doc: "Applies one plain value to several properties. Prefer %n(...).",
      tpl: "mxs(${1:width}, ${2:height}, '${3:200px}')"
    },
    "ratio-fit": {
      sig: "inset: ratio-fit(16 / 9)",
      doc: "Centers an aspect-ratio box that fits its container (position, inset, margin, aspect-ratio, width, height).",
      tpl: "ratio-fit(${1:16 / 9})"
    }
  };

  var METHODS = {
    length: "Number of items",
    first: "First item",
    last: "Last item",
    list: "Comma-separated list of all items",
    join: "Join items with a custom separator: .join(+)",
    reverse: "Items in reverse order",
    shuffle: "Items in random order",
    sort: "Alphabetic or numeric sort",
    unique: "Remove duplicate items",
    indices: "1-based index list (1,2,3)",
    randint: "One random item",
    segment: "Wrap each item in brackets",
    sum: "Sum of numeric items",
    min: "Minimum numeric value",
    max: "Maximum numeric value",
    unit: "Append a unit to each item: .unit(px)",
    prefix: "Prepend a prefix to each item: .prefix(btn-)",
    surround: "Wrap each item with before and after values: .surround([,])"
  };
  var METHODS_WITH_ARGS = { join: 1, unit: 1, prefix: 1, surround: 1 };

  var SHORT = {
    "inset-x": "left + right", "inset-y": "top + bottom",
    "margin-x": "margin-left + margin-right", "margin-y": "margin-top + margin-bottom",
    mx: "margin-left + margin-right", my: "margin-top + margin-bottom",
    "padding-x": "padding-left + padding-right", "padding-y": "padding-top + padding-bottom",
    px: "padding-left + padding-right", py: "padding-top + padding-bottom",
    "gap-x": "column-gap", "gap-y": "row-gap",
    "scroll-mx": "scroll-margin left/right", "scroll-my": "scroll-margin top/bottom",
    "scroll-px": "scroll-padding left/right", "scroll-py": "scroll-padding top/bottom",
    "safe-x": "padding-left/right: max(V, env(safe-area-inset-*))",
    "safe-y": "padding-top/bottom: max(V, env(safe-area-inset-*))",
    "inset-safe": "top/right/bottom/left with safe-area env",
    w: "width", h: "height", "min-w": "min-width", "max-w": "max-width",
    "min-h": "min-height", "max-h": "max-height",
    size: "width + height (one or two values)", "min-size": "min-width + min-height",
    "max-size": "max-width + max-height",
    m: "margin", mt: "margin-top", mb: "margin-bottom", ml: "margin-left", mr: "margin-right",
    p: "padding", pt: "padding-top", pb: "padding-bottom", pl: "padding-left", pr: "padding-right",
    fs: "font-size", fw: "font-weight", ff: "font-family", lh: "line-height", ls: "letter-spacing",
    ta: "text-align", td: "text-decoration", tt: "text-transform", ws: "white-space", tsh: "text-shadow",
    ov: "overflow", ovx: "overflow-x", ovy: "overflow-y",
    z: "z-index", op: "opacity", cur: "cursor", pe: "pointer-events", us: "user-select", pos: "position",
    jc: "justify-content", ai: "align-items", ac: "align-content", ji: "justify-items",
    js: "justify-self", as: "align-self", pi: "place-items",
    fdir: "flex-direction", fwrap: "flex-wrap", grow: "flex-grow", shrink: "flex-shrink", basis: "flex-basis",
    trans: "transition", anim: "animation", tf: "transform", fil: "filter",
    shadow: "box-shadow", aspect: "aspect-ratio", "obj-fit": "object-fit", "obj-pos": "object-position",
    center: "center: x → flex + justify-content; y → flex + align-items; other → grid + place-items",
    stack: "flex column with gap", hstack: "flex row with gap",
    fill: "absolute (or fixed) + inset: 0", "abs-center": "absolute + inset: 0 + margin: auto",
    truncate: "single-line ellipsis overflow", "line-clamp": "-webkit-line-clamp + overflow hidden",
    cols: "grid-template-columns: repeat(N, 1fr)", rows: "grid-template-rows",
    "auto-fit": "repeat(auto-fit, minmax(MIN, 1fr))", glass: "backdrop-filter: blur(V)", ring: "box-shadow: 0 0 0 W",
    "place-x": "justify-content + justify-items", "place-y": "align-content + align-items",
    "origin-x": "transform-origin: V center", "origin-y": "transform-origin: center V",
    "object-x": "object-position: V center", "object-y": "object-position: center V",
    "border-x": "border-left + border-right", "border-y": "border-top + border-bottom",
    "border-t": "border-top", "border-b": "border-bottom", "border-l": "border-left", "border-r": "border-right",
    bw: "border-width", bs: "border-style", bc: "border-color",
    rounded: "border-radius", radius: "border-radius",
    "rounded-t": "top corner radii", "rounded-b": "bottom corner radii",
    "rounded-l": "left corner radii", "rounded-r": "right corner radii",
    "rounded-tl": "border-top-left-radius", "rounded-tr": "border-top-right-radius",
    "rounded-bl": "border-bottom-left-radius", "rounded-br": "border-bottom-right-radius",
    bg: "background", "bg-x": "background-position-x", "bg-y": "background-position-y",
    "bg-size-x": "background-size: W auto", "bg-size-y": "background-size: auto H"
  };
  var NO_VALUE = { fill: 1, truncate: 1, "abs-center": 1 };

  var NON_CSS_BUILTINS = new Set([
    "cos", "cin", "inline", "exec", "find", "pick", "length", "count", "copy",
    "str", "re", "store", "join", "prefix", "surround", "unit", "block", "num",
    "rpt", "mx", "mxs"
  ]);

  var SNIPPETS = [
    ["def", "@define (property)", AT.define.tpl],
    ["defb", "@define (backtick block)", "@define ${1:name}(${2:param}) {\n  `\n  ${}\n  `\n}"],
    ["defc", "call a @define", "@${1:name}(${2})"],
    ["fun", "@fun block", AT.fun.tpl],
    ["funu", "use @fun value", "@fun.${1:name}.${2:prop}.value"],
    ["obj", "@obj block", AT.obj.tpl],
    ["use", "@use(param)", AT.use.tpl],
    ["imp", "import module", "@import((${1:module}) from ${2:lib-or-path})"],
    ["impm", "import several modules", "@import((\n  ${1:mod-a},\n  ${2:mod-b}\n) from ${3:lib-or-path})"],
    ["impa", "import with alias", "@import((${1:module} as ${2:alias}) from ${3:lib-or-path})"],
    ["impw", "import all (*)", "@import((*) from ${1:lib-or-path})"],
    ["impr", "import from URL", "@import((${1:module}) from \"${2:https://cdn.example/file.fscss}\")"],
    ["var", "declare $variable", "$${1:name}: ${2:value};"],
    ["varu", "use $variable", "$${1:name}!"],
    ["str", "str() block variable", FUNCS.str.tpl],
    ["stru", "use a str() label", "${1:name}"],
    ["arr", "declare @arr", AT.arr.tpl],
    ["arrl", "loop through @arr", "@arr.${1:name}[]"],
    ["arri", "@arr item by index", "@arr.${1:name}[${2:1}]"],
    ["arrr", "random item of @arr", "@arr.${1:name}!.randint"],
    ["arrri", "@random from @arr", "@random(@arr.${1:name})"],
    ["ajon", "join @arr items", "@arr.${1:name}!.join(${2:,})"],
    ["arls", "list @arr items", "@arr.${1:name}!.list"],
    ["rand", "inline @random", AT.random.tpl],
    ["randa", "random from array", "@random(@arr.${1:name})"],
    ["num", "num()", FUNCS.num.tpl],
    ["cou", "count()", FUNCS.count.tpl],
    ["rpt", "rpt()", FUNCS.rpt.tpl],
    ["cpy", "copy()", FUNCS.copy.tpl],
    ["ext", "@ext()", AT.ext.tpl],
    ["even", "@event", AT.event.tpl],
    ["evu", "call @event", "@event.${1:name}(${2:arg})"],
    ["key", "compact @keyframes", "$(@keyframes ${1:name}, ${2:.selector}, &[${3:1s ease infinite}]) {\n  from { ${} }\n  to { ${} }\n}"],
    ["keym", "compact @keyframes (2 selectors)", "$(@keyframes ${1:name}, ${2:.a}, ${3:.b}, &[${4:1s ease infinite}]) {\n  from { ${} }\n  to { ${} }\n}"],
    ["attr", "attribute selector", "$(${1:type}:${2:value})"],
    ["pat", "pattern()", FUNCS.pattern.tpl],
    ["pct", "%n shared value", "%${1:2}(${2:width}, ${3:height}[: ${4:50px};])"],
    ["vend", "vendor prefixes (-*-)", "-*-${1:transform}: ${2:value};"],
    ["exe", "console log (exec)", "exec(_log, '${1:message}')"],
    ["exew", "console warn (exec)", "exec(_warn, '${1:message}')"]
  ];

  var PCT_INFO = "Assigns one value to several properties: %2(width, height[: 50px;]). %2–%6 and beyond are supported.";

  /* ------------------------------------------------------------------ */
  /* Source analysis helpers                                             */
  /* ------------------------------------------------------------------ */
  function dict() { return Object.create(null); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Replace comments with spaces (offsets stay identical).
  function maskComments(text) {
    var out = text.split("");
    var n = text.length;
    var i = 0, k, end;
    while (i < n) {
      var c = text.charAt(i), d = text.charAt(i + 1);
      if (c === "/" && d === "*") {
        end = text.indexOf("*/", i + 2);
        end = end < 0 ? n : end + 2;
        for (k = i; k < end; k++) if (out[k] !== "\n") out[k] = " ";
        i = end;
        continue;
      }
      if (c === "/" && d === "/" && text.charAt(i - 1) !== ":") {
        end = text.indexOf("\n", i);
        if (end < 0) end = n;
        for (k = i; k < end; k++) out[k] = " ";
        i = end;
        continue;
      }
      i++;
    }
    return out.join("");
  }

  function splitTopLevel(str) {
    var parts = [], depth = 0, cur = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth--;
      if (ch === "," && depth === 0) { parts.push(cur); cur = ""; }
      else cur += ch;
    }
    if (cur.trim()) parts.push(cur);
    return parts;
  }

  function paramNames(str) {
    return splitTopLevel(str).map(function (p) {
      var m = /^\s*([\w-]+)/.exec(p);
      return m ? m[1] : null;
    }).filter(Boolean);
  }

  function collectSymbols(raw) {
    var text = maskComments(raw);
    var s = {
      arrays: dict(), funs: dict(), events: dict(), defines: dict(),
      vars: dict(), strs: dict(), hasImports: false
    };
    var m, re;
    re = /@arr\s*\(?\s*([\w-]+)\s*\[([^\]]*)\]/g;
    while ((m = re.exec(text))) s.arrays[m[1]] = m[2].trim();
    re = /@fun\s*\(\s*([\w-]+)\s*\)/g;
    while ((m = re.exec(text))) s.funs[m[1]] = true;
    re = /@event\s+([\w-]+)\s*\(([^)]*)\)/g;
    while ((m = re.exec(text))) s.events[m[1]] = m[2].trim();
    re = /@define\s+([\w-]+)\s*\(([^)]*)\)/g;
    while ((m = re.exec(text))) s.defines[m[1]] = m[2].trim();
    re = /\$([A-Za-z_][\w-]*)\s*:\s*([^;{}]*)/g;
    while ((m = re.exec(text))) s.vars[m[1]] = m[2].trim();
    re = /\bcopy\(\s*-?\d+\s*,\s*([\w-]+)\s*\)/g;
    while ((m = re.exec(text))) if (!(m[1] in s.vars)) s.vars[m[1]] = "";
    re = /\bstr\(\s*([\w-]+)\s*,/g;
    while ((m = re.exec(text))) s.strs[m[1]] = true;
    s.hasImports = /@import\s*\(/.test(text) || /\bexec\s*\([^)]*\.x?fscss/i.test(text);
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* Checks (shared by the editor linter and the "Check file" command)   */
  /* ------------------------------------------------------------------ */
  function checkBalance(masked, diags) {
    var stack = [];
    var closers = { ")": "(", "]": "[", "}": "{" };
    var quote = null, tick = -1;
    for (var i = 0; i < masked.length; i++) {
      var c = masked.charAt(i);
      if (c === "\\") { i++; continue; }
      if (quote) {
        if (c === quote) quote = null;
        else if (c === "\n" && quote === "'") quote = null;
        continue;
      }
      if (c === "`") { tick = tick < 0 ? i : -1; continue; }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === "(" || c === "[" || c === "{") {
        stack.push({ ch: c, at: i });
      } else if (c === ")" || c === "]" || c === "}") {
        if (stack.length && stack[stack.length - 1].ch === closers[c]) {
          stack.pop();
        } else {
          diags.push({ from: i, to: i + 1, severity: "warning", message: "Unmatched '" + c + "'" });
        }
      }
    }
    if (tick >= 0) {
      diags.push({
        from: tick, to: tick + 1, severity: "error",
        message: "Unclosed backtick (`) — backtick blocks need a closing `"
      });
    }
    stack.slice(0, 5).forEach(function (o) {
      diags.push({ from: o.at, to: o.at + 1, severity: "error", message: "Unclosed '" + o.ch + "'" });
    });
  }

  function matchingBrace(text, open) {
    var depth = 0;
    for (var i = open; i < text.length; i++) {
      var c = text.charAt(i);
      if (c === "{") depth++;
      else if (c === "}") { depth--; if (depth === 0) return i; }
    }
    return -1;
  }

  function blank(str) { return str.replace(/[^\n]/g, " "); }

  function checkDefines(masked, diags) {
    var re = /@define\s+([\w-]+)\s*\(([^)]*)\)\s*\{/g, m;
    while ((m = re.exec(masked))) {
      var params = paramNames(m[2]);
      if (!params.length) continue;
      var open = m.index + m[0].length - 1;
      var close = matchingBrace(masked, open);
      if (close < 0) continue;
      var body = masked.slice(open + 1, close);
      var declRe = /([\w-]+)\s*:\s*([^;{}`]+);/g, d;
      while ((d = declRe.exec(body))) {
        var value = d[2]
          .replace(/@use\([^)]*\)/g, blank)
          .replace(/"[^"]*"|'[^']*'/g, blank);
        var valueStart = open + 1 + d.index + d[0].length - d[2].length - 1;
        for (var p = 0; p < params.length; p++) {
          var pr = new RegExp("(^|[\\s,(/*+-])" + esc(params[p]) + "(?=$|[\\s,;)/*+-])");
          var hit = pr.exec(value);
          if (hit) {
            var at = valueStart + hit.index + hit[1].length;
            diags.push({
              from: at, to: at + params[p].length, severity: "warning",
              message: 'Parameter "' + params[p] + '" must be read with @use(' + params[p] + ")"
            });
          }
        }
      }
    }
  }

  function fscssDiagnostics(raw) {
    var masked = maskComments(raw);
    var diags = [];
    var syms = collectSymbols(raw);
    var m, re;

    checkBalance(masked, diags);
    checkDefines(masked, diags);

    re = /@import\s*\(\s*(?:\(\s*\))?\s*\)/g;
    while ((m = re.exec(masked))) {
      diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: "Empty @import — name a module to import" });
    }
    re = /@arr\s*\(?\s*[\w-]+\s*\[\s*\]/g;
    while ((m = re.exec(masked))) {
      diags.push({ from: m.index, to: m.index + m[0].length, severity: "info", message: "Empty @arr — add items or use count()" });
    }

    // Array method names and chaining
    re = /@arr\.[\w-]+!\.([A-Za-z]+)(\([^)]*\))?(\.[A-Za-z])?/g;
    while ((m = re.exec(masked))) {
      var mStart = m.index + m[0].indexOf("!.") + 2;
      if (!(m[1] in METHODS)) {
        diags.push({ from: mStart, to: mStart + m[1].length, severity: "warning", message: 'Unknown array method ".' + m[1] + '"' });
      } else if (m[3]) {
        var at = m.index + m[0].length - 2;
        diags.push({ from: at, to: at + 2, severity: "warning", message: "Array methods can't be chained — each returns a plain string" });
      }
    }

    if (!syms.hasImports) {
      re = /@arr\.([\w-]+)/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.arrays)) {
          diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: 'Array "' + m[1] + '" is not declared in this file' });
        }
      }
      re = /@fun\.([\w-]+)/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.funs)) {
          diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: '@fun "' + m[1] + '" is not declared in this file' });
        }
      }
      re = /@event\.([\w-]+)/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.events)) {
          diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: '@event "' + m[1] + '" is not declared in this file' });
        }
      }
      re = /\$([A-Za-z_][\w-]*)!/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.vars)) {
          diags.push({ from: m.index, to: m.index + m[0].length - 1, severity: "warning", message: 'Variable "$' + m[1] + '" is not declared in this file' });
        }
      }
      re = /@([A-Za-z_][\w-]*)\s*\(/g;
      while ((m = re.exec(masked))) {
        var name = m[1];
        if (name in AT || CSS_AT.has(name) || name in syms.defines) continue;
        diags.push({ from: m.index, to: m.index + name.length + 1, severity: "warning", message: "@" + name + "() — no @define " + name + " in this file" });
      }
    }

    diags.sort(function (a, b) { return a.from - b.from; });
    return diags;
  }

  function lineCol(text, offset) {
    var before = text.slice(0, offset);
    var line = before.split("\n").length;
    return line + ":" + (offset - before.lastIndexOf("\n"));
  }

  /* ------------------------------------------------------------------ */
  /* Definitions / help                                                  */
  /* ------------------------------------------------------------------ */
  var TOKEN_CH = /[@$%\w.!-]/;

  function tokenAt(text, idx) {
    var s = idx, e = idx;
    while (s > 0 && TOKEN_CH.test(text.charAt(s - 1))) s--;
    while (e < text.length && TOKEN_CH.test(text.charAt(e))) e++;
    if (s === e) return null;
    return { start: s, end: e, text: text.slice(s, e), rel: idx - s };
  }

  function describeToken(token, rel, syms) {
    var name, i;
    // method after "!"
    i = token.indexOf("!.");
    if (i >= 0 && rel > i) {
      name = token.slice(i + 2).split(/[.(]/)[0];
      if (name in METHODS) return { title: "." + name, body: "Array method (use after @arr.name!). " + METHODS[name] + "." };
    }
    if (token.charAt(0) === "@") {
      name = token.slice(1).split(/[.(!]/)[0];
      if (name in syms.defines) {
        return { title: "@" + name + "(" + syms.defines[name] + ")", body: "@define in this file. Parameters are read with @use(param)." };
      }
      if (name in AT) return { title: AT[name].sig, body: AT[name].doc };
      return null;
    }
    if (token.charAt(0) === "$") {
      name = token.slice(1).replace(/!$/, "");
      if (name in syms.vars) {
        return { title: "$" + name, body: "FSCSS variable" + (syms.vars[name] ? " = " + syms.vars[name] : "") + ". Read it with $" + name + "!" };
      }
      return null;
    }
    if (token.charAt(0) === "%") return { title: "%n(...)", body: PCT_INFO };
    name = token.replace(/[.!]+$/, "");
    if (name in FUNCS) return { title: FUNCS[name].sig, body: FUNCS[name].doc };
    if (name in SHORT) return { title: name, body: "FSCSS shorthand → " + SHORT[name] };
    if (name in syms.strs) return { title: name, body: "str() block defined in this file — injects its stored CSS." };
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Autocomplete (CodeMirror 6)                                         */
  /* ------------------------------------------------------------------ */
  var cmAuto = null;
  try { cmAuto = acode.require("@codemirror/autocomplete"); } catch (e) { cmAuto = null; }

  function flattenTemplate(tpl) {
    var out = "", cursor = -1, re = /\$\{(?:\d*:?)([^}]*)\}/g, last = 0, m;
    while ((m = re.exec(tpl))) {
      out += tpl.slice(last, m.index);
      if (cursor < 0) cursor = out.length;
      out += m[1];
      last = m.index + m[0].length;
    }
    out += tpl.slice(last);
    return { text: out, cursor: cursor < 0 ? out.length : cursor };
  }

  function snip(tpl, opts) {
    if (cmAuto && typeof cmAuto.snippetCompletion === "function") {
      return cmAuto.snippetCompletion(tpl, opts);
    }
    var flat = flattenTemplate(tpl);
    opts.apply = function (view, completion, from, to) {
      view.dispatch({
        changes: { from: from, to: to, insert: flat.text },
        selection: { anchor: from + flat.cursor }
      });
    };
    return opts;
  }

  var staticCache = null;
  function staticOptions() {
    if (staticCache) return staticCache;
    var c = { at: [], words: [], props: [], values: [], methods: [] };

    Object.keys(AT).forEach(function (k) {
      var a = AT[k];
      if (a.tpl) c.at.push(snip(a.tpl.replace(/^@/, "@"), { label: "@" + k, detail: a.sig, info: a.doc, type: "keyword", boost: 2 }));
      else c.at.push({ label: "@" + k, detail: a.sig, info: a.doc, type: "keyword" });
    });

    SNIPPETS.forEach(function (s) {
      c.words.push(snip(s[2], { label: s[0], detail: s[1], type: "text", boost: -1 }));
    });
    Object.keys(FUNCS).forEach(function (k) {
      var f = FUNCS[k];
      c.words.push(snip(f.tpl, { label: k, detail: f.sig, info: f.doc, type: "function", boost: 1 }));
    });
    LISTS.builtins.forEach(function (b) {
      if (NON_CSS_BUILTINS.has(b)) return;
      c.words.push(snip(b + "(${})", { label: b, detail: "CSS function", type: "function", boost: -2 }));
    });
    c.words.push(snip("%${1:2}(${2:width}, ${3:height}[: ${4:50px};])", { label: "%2", detail: "%n(prop, prop[: value;])", info: PCT_INFO, type: "function" }));
    c.words.push(snip("-*-${1:transform}: ${2:value};", { label: "-*-", detail: "vendor prefixes", info: "Expands a property across -webkit-, -moz-, -ms-, -o- and the unprefixed form.", type: "keyword" }));

    Object.keys(SHORT).forEach(function (k) {
      var tpl = NO_VALUE[k] ? k + ";" : k + ": ${};";
      c.props.push(snip(tpl, { label: k, detail: "→ " + SHORT[k], info: "FSCSS shorthand (1.2.5+): " + k + " → " + SHORT[k], type: "property", boost: 1 }));
    });

    LISTS.values.forEach(function (v) { c.values.push({ label: v, type: "constant", boost: -1 }); });
    LISTS.colors.forEach(function (v) { c.values.push({ label: v, type: "constant", boost: -2 }); });

    Object.keys(METHODS).forEach(function (k) {
      var tpl = METHODS_WITH_ARGS[k] ? k + "(${})" : k;
      c.methods.push(snip(tpl, { label: k, detail: "array method", info: METHODS[k], type: "method" }));
    });

    staticCache = c;
    return c;
  }

  function isValuePosition(state, from) {
    var line = state.doc.lineAt(from);
    var before = line.text.slice(0, from - line.from);
    var cut = Math.max(before.lastIndexOf(";"), before.lastIndexOf("{"), before.lastIndexOf("}"));
    return before.slice(cut + 1).indexOf(":") >= 0;
  }

  function fscssCompletionSource(ctx) {
    var c = staticOptions();
    var syms = collectSymbols(ctx.state.doc.toString());
    var m, opts = [];

    // @arr.name!.<method>
    m = ctx.matchBefore(/!\.[A-Za-z]*$/);
    if (m) return { from: m.from + 2, options: c.methods, validFor: /^[A-Za-z]*$/ };

    // @arr. / @fun. / @event. <name>
    m = ctx.matchBefore(/@(arr|fun|event)\.[\w-]*$/);
    if (m) {
      var kind = /^@(\w+)\./.exec(m.text)[1];
      var from = m.from + kind.length + 2;
      var table = kind === "arr" ? syms.arrays : kind === "fun" ? syms.funs : syms.events;
      Object.keys(table).forEach(function (name) {
        var o = { label: name, type: "variable" };
        if (kind === "arr") { o.detail = "array"; o.info = "[" + table[name] + "]"; }
        else if (kind === "event") {
          o.detail = "@event(" + table[name] + ")";
          o = snip(name + "(${1:" + (table[name] || "arg") + "})", o);
        } else o.detail = "@fun";
        opts.push(o);
      });
      return { from: from, options: opts, validFor: /^[\w-]*$/ };
    }

    // $variables
    m = ctx.matchBefore(/\$[\w-]*$/);
    if (m) {
      Object.keys(syms.vars).forEach(function (name) {
        var v = syms.vars[name];
        opts.push({ label: "$" + name, apply: "$" + name + "!", detail: v ? v.slice(0, 40) : "variable", info: "Read with $" + name + "!", type: "variable" });
      });
      return { from: m.from, options: opts, validFor: /^\$[\w-]*$/ };
    }

    // @at-rules and calls to @define blocks in this file
    m = ctx.matchBefore(/@[\w-]*$/);
    if (m) {
      opts = c.at.slice();
      Object.keys(syms.defines).forEach(function (name) {
        var ps = paramNames(syms.defines[name]);
        var tpl = "@" + name + "(" + ps.map(function (p, i) { return "${" + (i + 1) + ":" + p + "}"; }).join(", ") + ")";
        opts.push(snip(tpl, { label: "@" + name, detail: "@define " + name + "(" + syms.defines[name] + ")", type: "function", boost: 3 }));
      });
      return { from: m.from, options: opts, validFor: /^@[\w-]*$/ };
    }

    // plain words: snippets, functions, shorthands, values
    m = ctx.matchBefore(/[A-Za-z_%-][\w-]*$/);
    if (!m && !ctx.explicit) return null;
    var wFrom = m ? m.from : ctx.pos;
    if (m && !ctx.explicit && m.text.length < 1) return null;

    var value = isValuePosition(ctx.state, wFrom);
    opts = c.words.slice();
    if (value) {
      opts = opts.concat(c.values);
    } else {
      opts = opts.concat(c.props);
    }
    Object.keys(syms.strs).forEach(function (name) {
      opts.push({ label: name, detail: "str() block", type: "variable", boost: 1 });
    });
    return { from: wFrom, options: opts, validFor: /^[\w%-]*$/ };
  }

  /* ------------------------------------------------------------------ */
  /* CodeMirror extensions: lint + hover help                            */
  /* ------------------------------------------------------------------ */
  function linterExtension() {
    try {
      var cmLint = acode.require("@codemirror/lint");
      if (!cmLint || typeof cmLint.linter !== "function") return null;
      return cmLint.linter(function (view) {
        var text = view.state.doc.toString();
        var len = text.length;
        return fscssDiagnostics(text).map(function (d) {
          var from = Math.min(d.from, len);
          return { from: from, to: Math.min(Math.max(d.to, from), len), severity: d.severity, message: d.message };
        });
      }, { delay: 500 });
    } catch (e) {
      console.warn("[FSCSS] lint unavailable:", e);
      return null;
    }
  }

  function hoverExtension() {
    try {
      var cmView = acode.require("@codemirror/view");
      if (!cmView || typeof cmView.hoverTooltip !== "function") return null;
      return cmView.hoverTooltip(function (view, pos) {
        var line = view.state.doc.lineAt(pos);
        var tok = tokenAt(line.text, pos - line.from);
        if (!tok) return null;
        var help = describeToken(tok.text, tok.rel, collectSymbols(view.state.doc.toString()));
        if (!help) return null;
        return {
          pos: line.from + tok.start,
          end: line.from + tok.end,
          above: true,
          create: function () {
            var dom = document.createElement("div");
            dom.style.cssText = "padding:6px 10px;max-width:280px;font-size:13px;line-height:1.4;white-space:normal;";
            var t = document.createElement("strong");
            t.textContent = help.title;
            var b = document.createElement("div");
            b.textContent = help.body;
            dom.appendChild(t);
            dom.appendChild(b);
            return { dom: dom };
          }
        };
      });
    } catch (e) {
      console.warn("[FSCSS] hover unavailable:", e);
      return null;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Commands: "FSCSS: Check file" and "FSCSS: Help for symbol"          */
  /* ------------------------------------------------------------------ */
  var COMMANDS = ["fscss-check", "fscss-help"];

  function notify(title, message) {
    if (typeof acode.alert === "function") acode.alert(title, message);
    else window.alert(title + "\n\n" + message);
  }

  function activeEditor() {
    var file = window.editorManager && editorManager.activeFile;
    var ed = window.editorManager && editorManager.editor;
    var name = file ? (file.filename || file.name || "") : "";
    if (!ed || !FILE_RE.test(name)) return null;
    return ed;
  }

  function editorText(ed) {
    return typeof ed.getValue === "function" ? ed.getValue() : ed.state.doc.toString();
  }

  function editorCursor(ed) {
    if (ed.state && ed.state.selection) return ed.state.selection.main.head;
    return ed.session.doc.positionToIndex(ed.getCursorPosition());
  }

  function registerCommands() {
    try {
      var commands = acode.require("commands");
      if (!commands || typeof commands.addCommand !== "function") return;

      commands.addCommand({
        name: "fscss-check",
        description: "FSCSS: Check current file",
        exec: function () {
          var ed = activeEditor();
          if (!ed) return notify("FSCSS", "Open a .fscss or .xfscss file first.");
          var text = editorText(ed);
          var list = fscssDiagnostics(text);
          if (!list.length) return notify("FSCSS check", "No issues found.");
          var lines = list.slice(0, 40).map(function (d) {
            return d.severity.toUpperCase() + " " + lineCol(text, d.from) + " — " + d.message;
          });
          if (list.length > 40) lines.push("… and " + (list.length - 40) + " more");
          notify("FSCSS check (" + list.length + ")", lines.join("\n"));
        }
      });

      commands.addCommand({
        name: "fscss-help",
        description: "FSCSS: Help for symbol at cursor",
        exec: function () {
          var ed = activeEditor();
          if (!ed) return notify("FSCSS", "Open a .fscss or .xfscss file first.");
          var text = editorText(ed);
          var pos = editorCursor(ed);
          var lineStart = text.lastIndexOf("\n", pos - 1) + 1;
          var lineEnd = text.indexOf("\n", pos);
          if (lineEnd < 0) lineEnd = text.length;
          var tok = tokenAt(text.slice(lineStart, lineEnd), pos - lineStart);
          var help = tok && describeToken(tok.text, tok.rel, collectSymbols(text));
          if (!help) return notify("FSCSS help", "No FSCSS definition found at the cursor.");
          notify(help.title, help.body);
        }
      });
    } catch (e) {
      console.warn("[FSCSS] commands unavailable:", e);
    }
  }

  function unregisterCommands() {
    try {
      var commands = acode.require("commands");
      if (commands && typeof commands.removeCommand === "function") {
        COMMANDS.forEach(function (n) { commands.removeCommand(n); });
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* CodeMirror 6 registration                                           */
  /* ------------------------------------------------------------------ */
  function registerCodeMirror() {
    try {
      var editorLanguages = acode.require("editorLanguages");
      var cmLang = acode.require("@codemirror/language");

      if (!editorLanguages || !cmLang || !cmLang.StreamLanguage) {
        return false;
      }

      var streamParser = createFscssStreamParser();

      editorLanguages.register(
        MODE_NAME,
        EXTENSIONS,
        CAPTION,
        function () {
          var lang = cmLang.StreamLanguage.define(streamParser);
          var support = [lang.data.of({ autocomplete: fscssCompletionSource })];
          var lint = linterExtension();
          if (lint) support.push(lint);
          var hover = hoverExtension();
          if (hover) support.push(hover);
          return new cmLang.LanguageSupport(lang, support);
        }
      );

      var applyToFile = function (file) {
        if (!file) return;
        var name = file.filename || file.name || "";
        if (FILE_RE.test(name) && typeof file.setMode === "function") {
          file.setMode(MODE_NAME);
        }
      };

      if (window.editorManager) {
        (editorManager.files || []).forEach(applyToFile);
        editorManager.on("switch-file", applyToFile);
        editorManager.on("new-file", applyToFile);
      }

      return true;
    } catch (e) {
      console.error("[FSCSS] editorLanguages registration failed:", e);
      return false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Legacy Ace Fallback (Older Acode versions)                          */
  /* ------------------------------------------------------------------ */
  function registerLegacyAce() {
    if (typeof window.ace === "undefined" || typeof window.ace.define !== "function") {
      return false;
    }

    ace.define(
      "ace/mode/fscss_highlight_rules",
      ["require", "exports", "module", "ace/lib/oop", "ace/mode/text_highlight_rules"],
      function (require, exports) {
        var oop = require("../lib/oop");
        var TextHighlightRules = require("./text_highlight_rules").TextHighlightRules;

        var FscssHighlightRules = function () {
          this.$rules = {
            start: [
              { token: "comment", regex: "\\/\\*", push: "comment" },
              { token: "variable", regex: "\\$\\/?[a-zA-Z_][a-zA-Z0-9_-]*!?" },
              { token: "keyword", regex: "@[a-zA-Z_][a-zA-Z0-9_-]*" },
              { token: "support.type", regex: "[-a-zA-Z_][-a-zA-Z0-9_]*(?=\\s*:)" },
              { token: "constant.numeric", regex: "#[0-9a-fA-F]{3,8}\\b|\\b-?\\d+(?:\\.\\d+)?[a-zA-Z%]*\\b" },
              { token: "string", regex: '"', push: "qqstring" },
              { token: "string", regex: "'", push: "qstring" }
            ],
            comment: [
              { token: "comment", regex: "\\*\\/", next: "pop" },
              { defaultToken: "comment" }
            ],
            qqstring: [
              { token: "string", regex: '"', next: "pop" },
              { defaultToken: "string" }
            ],
            qstring: [
              { token: "string", regex: "'", next: "pop" },
              { defaultToken: "string" }
            ]
          };
          this.normalizeRules();
        };

        oop.inherits(FscssHighlightRules, TextHighlightRules);
        exports.FscssHighlightRules = FscssHighlightRules;
      }
    );

    ace.define(
      "ace/mode/fscss",
      ["require", "exports", "module", "ace/lib/oop", "ace/mode/text", "ace/mode/fscss_highlight_rules"],
      function (require, exports) {
        var oop = require("../lib/oop");
        var TextMode = require("./text").Mode;
        var FscssHighlightRules = require("./fscss_highlight_rules").FscssHighlightRules;

        var Mode = function () {
          this.HighlightRules = FscssHighlightRules;
          this.$id = "ace/mode/fscss";
        };
        oop.inherits(Mode, TextMode);
        exports.Mode = Mode;
      }
    );

    var aceModes = acode.require("aceModes");
    if (aceModes && typeof aceModes.addMode === "function") {
      aceModes.addMode(MODE_NAME, EXTENSIONS.join("|"), CAPTION);
    }
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Plugin Lifecycle                                                    */
  /* ------------------------------------------------------------------ */
  if (window.acode) {
    acode.setPluginInit(PLUGIN_ID, function () {
      if (!registerCodeMirror()) {
        registerLegacyAce();
      }
      registerCommands();
    });

    acode.setPluginUnmount(PLUGIN_ID, function () {
      unregisterCommands();
      try {
        var editorLanguages = acode.require("editorLanguages");
        if (editorLanguages && typeof editorLanguages.unregister === "function") {
          editorLanguages.unregister(MODE_NAME);
        }
      } catch (e) {}

      if (typeof window.ace !== "undefined") {
        try {
          var aceModes = acode.require("aceModes");
          if (aceModes && aceModes.removeMode) aceModes.removeMode(MODE_NAME);
        } catch (e) {}
      }
    });
  }

})();

