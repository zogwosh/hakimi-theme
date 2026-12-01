/**
 * Hakimi Theme Syntax Highlighting Engine for Zed Editor
 *
 * Fully and strictly aligned with:
 * 1. Zed Language Extensions Official Tree-sitter Captures Specification:
 *    https://zed.dev/docs/extensions/languages
 *    - All 43 Official Theme Captures
 *    - Standard Tree-sitter Grammar Sub-captures (Rust, TS/JS, Python, Go, C++, etc.)
 *    - Fallback captures architecture
 * 2. Cognitive Dual-Coding Matrix (Color × Font Style) sourced exclusively
 *    from tokens.syntaxStyles (VS Code canonical reference).
 */

const FONT_WEIGHT_BOLD = 700;
const FONT_STYLE_ITALIC = 'italic';

/**
 * Generates the complete syntax style map for Zed editor themes.
 * Organizes tokens into intentional semantic groups with consistent abstraction.
 */
export function getZedSyntax(tokens) {
  const { styles: syntaxStyles } = tokens.syntax;
  const { fgColor } = tokens;

  return {
    ...getKeywordSyntax(syntaxStyles),
    ...getTypeSyntax(syntaxStyles),
    ...getFunctionSyntax(syntaxStyles),
    ...getVariableAndPropertySyntax(syntaxStyles),
    ...getAttributeSyntax(syntaxStyles),
    ...getLiteralAndStringSyntax(syntaxStyles, fgColor),
    ...getCommentSyntax(syntaxStyles, fgColor),
    ...getPunctuationAndOperatorSyntax(syntaxStyles),
    ...getMarkupAndTagSyntax(syntaxStyles),
    ...getDiagnosticSyntax(syntaxStyles, fgColor),
  };
}

/**
 * Keywords, control flow, declarations, and preprocessors.
 * Role: Structural skeleton and control flow anchors (Bold).
 */
function getKeywordSyntax(syntaxStyles) {
  return {
    // Official captures
    keyword: toZedStyle(syntaxStyles.keyword),
    label: toZedStyle(syntaxStyles.label),
    preproc: toZedStyle(syntaxStyles.keyword),

    // Sub-captures & control grammar
    'keyword.control': toZedStyle(syntaxStyles.keyword),
    'keyword.function': toZedStyle(syntaxStyles.keyword),
    'keyword.return': toZedStyle(syntaxStyles.keyword),
    'keyword.conditional': toZedStyle(syntaxStyles.keyword),
    'keyword.conditional.ternary': toZedStyle(syntaxStyles.keyword),
    'keyword.repeat': toZedStyle(syntaxStyles.keyword),
    'keyword.import': toZedStyle(syntaxStyles.keyword),
    'keyword.export': toZedStyle(syntaxStyles.keyword),
    'keyword.type': toZedStyle(syntaxStyles.keyword),
    'keyword.storage': toZedStyle(syntaxStyles.keyword),
    'keyword.operator': toZedStyle(syntaxStyles.operator),
    'keyword.debug': toZedStyle(syntaxStyles.keyword),
    'keyword.exception': toZedStyle(syntaxStyles.keyword),
    'keyword.modifier': toZedStyle(syntaxStyles.keyword),
    'keyword.directive': toZedStyle(syntaxStyles.keyword),
    'keyword.directive.define': toZedStyle(syntaxStyles.keyword),

    // Asynchronous & Coroutine flow contract (Bold Italic)
    'keyword.coroutine': toZedStyle(syntaxStyles.keywordAsync),
  };
}

/**
 * Types, interfaces, classes, and generic type parameters.
 * Role: Type hierarchy and abstract contracts (Color × Font Style duality).
 */
function getTypeSyntax(syntaxStyles) {
  return {
    // Official captures
    type: toZedStyle(syntaxStyles.type),
    'type.builtin': toZedStyle(syntaxStyles.typeBuiltin),
    constructor: toZedStyle(syntaxStyles.typeConcrete),
    enum: toZedStyle(syntaxStyles.typeConcrete),

    // Concrete type definitions (Bold)
    'type.class': toZedStyle(syntaxStyles.typeConcrete),
    'type.class.definition': toZedStyle(syntaxStyles.typeConcrete),
    'type.struct': toZedStyle(syntaxStyles.typeConcrete),
    'type.enum': toZedStyle(syntaxStyles.typeConcrete),
    'type.super': toZedStyle(syntaxStyles.typeBuiltin),
    'type.definition': toZedStyle(syntaxStyles.typeConcrete),
    'type.tag': toZedStyle(syntaxStyles.type),

    // Abstract type contracts & generic parameters (Italic)
    'type.interface': toZedStyle(syntaxStyles.typeAbstract),
    'type.parameter': toZedStyle(syntaxStyles.typeAbstract),
    namespace: toZedStyle(syntaxStyles.typeAbstract),
    module: toZedStyle(syntaxStyles.typeAbstract),
    lifetime: toZedStyle(syntaxStyles.typeAbstract),
  };
}

/**
 * Functions, methods, and executable invocations.
 * Role: Dynamic execution and declarations.
 */
function getFunctionSyntax(syntaxStyles) {
  return {
    // Official captures
    function: toZedStyle(syntaxStyles.function),

    // Invocations & Methods (Regular)
    'function.method': toZedStyle(syntaxStyles.function),
    'function.call': toZedStyle(syntaxStyles.function),
    'function.method.call': toZedStyle(syntaxStyles.function),
    'function.special': toZedStyle(syntaxStyles.function),
    parent: toZedStyle(syntaxStyles.function),

    // Declarations & Macros (Bold)
    'function.definition': toZedStyle(syntaxStyles.functionDeclaration),
    'function.special.definition': toZedStyle(syntaxStyles.functionDeclaration),
    'function.macro': toZedStyle(syntaxStyles.functionDeclaration),

    // Platform built-ins (Bold Italic)
    'function.builtin': toZedStyle(syntaxStyles.functionBuiltin),

    // Method decorators (Italic, aligned with VS Code entity.name.function.decorator)
    'function.decorator': toZedStyle(syntaxStyles.decorator),
  };
}

/**
 * Variables, parameters, and struct/object properties.
 * Calibrated deuteranopia-safe separation between variables and properties.
 */
function getVariableAndPropertySyntax(syntaxStyles) {
  return {
    // Official captures
    variable: toZedStyle(syntaxStyles.variable),
    'variable.parameter': toZedStyle(syntaxStyles.parameter),
    'variable.special': toZedStyle(syntaxStyles.contextKeyword), // this, self, super (aligned with VS Code variable.language)
    property: toZedStyle(syntaxStyles.property),
    primary: toZedStyle(syntaxStyles.variable),

    // Sub-captures & Fallback aliases
    parameter: toZedStyle(syntaxStyles.parameter),
    'variable.member': toZedStyle(syntaxStyles.property),
    field: toZedStyle(syntaxStyles.property),

    // Platform built-in globals (Bold Italic)
    'variable.builtin': toZedStyle(syntaxStyles.variableBuiltin),
  };
}

/**
 * Attributes, annotations, and decorators.
 * Role: Metadata and structural annotations (Italic).
 */
function getAttributeSyntax(syntaxStyles) {
  return {
    // Official capture
    attribute: toZedStyle(syntaxStyles.attribute),
  };
}

/**
 * Literals, strings, regular expressions, and numeric constants.
 */
function getLiteralAndStringSyntax(syntaxStyles, fg) {
  return {
    // Official captures
    string: toZedStyle(syntaxStyles.string),
    'string.escape': toZedStyle(syntaxStyles.regex),
    'string.regex': toZedStyle(syntaxStyles.regex),
    'string.special': toZedStyle(syntaxStyles.string),
    'string.special.symbol': createStyle(syntaxStyles.constant.color),
    number: toZedStyle(syntaxStyles.number),
    boolean: toZedStyle(syntaxStyles.constant),
    constant: toZedStyle(syntaxStyles.constant),
    'constant.builtin': toZedStyle(syntaxStyles.constantBuiltin),
    variant: toZedStyle(syntaxStyles.constant),
    'text.literal': toZedStyle(syntaxStyles.markupCode),
    link_text: createStyle(syntaxStyles.markupLink.color),
    link_uri: createStyle(syntaxStyles.markupLink.color, { italic: true }),
    embedded: createStyle(fg.default),

    // Sub-captures & Numeric formats
    'number.float': toZedStyle(syntaxStyles.number),
    float: toZedStyle(syntaxStyles.number),
    'constant.macro': toZedStyle(syntaxStyles.constant),
    'string.regexp': toZedStyle(syntaxStyles.regex),
    'string.special.path': toZedStyle(syntaxStyles.string),
    'string.special.url': createStyle(syntaxStyles.markupLink.color, {
      italic: true,
    }),
    character: toZedStyle(syntaxStyles.string),
    'character.special': toZedStyle(syntaxStyles.regex),
    symbol: createStyle(syntaxStyles.constant.color),
    text: createStyle(fg.default),
  };
}

/**
 * Code comments and authoritative documentation.
 * Role: Contextual explanations and formal documentation specifications.
 */
function getCommentSyntax(syntaxStyles, fg) {
  return {
    // Official captures
    comment: toZedStyle(syntaxStyles.comment),
    'comment.doc': toZedStyle(syntaxStyles.commentDoc),

    // Aliases
    'comment.documentation': toZedStyle(syntaxStyles.commentDoc),
    hint: createStyle(fg.subtle),
  };
}

/**
 * Operators, punctuation, and structural brackets.
 * Role: Neutral framing that doesn't distract from semantic code tokens.
 */
function getPunctuationAndOperatorSyntax(syntaxStyles) {
  return {
    // Official captures
    operator: toZedStyle(syntaxStyles.operator),
    punctuation: toZedStyle(syntaxStyles.punctuation),
    'punctuation.bracket': toZedStyle(syntaxStyles.punctuation),
    'punctuation.delimiter': toZedStyle(syntaxStyles.punctuation),
    'punctuation.list_marker': toZedStyle(syntaxStyles.punctuation),
    'punctuation.special': toZedStyle(syntaxStyles.punctuation),
  };
}

/**
 * Markup, titles, emphasis, and HTML/XML tags (aligned with VS Code).
 */
function getMarkupAndTagSyntax(syntaxStyles) {
  return {
    // Official captures
    tag: toZedStyle(syntaxStyles.tag),
    'tag.doctype': toZedStyle(syntaxStyles.tag),
    title: toZedStyle(syntaxStyles.markupHeading),
    emphasis: toZedStyle(syntaxStyles.markupItalic),
    'emphasis.strong': toZedStyle(syntaxStyles.markupBold),

    // Sub-captures
    strong: toZedStyle(syntaxStyles.markupBold),
  };
}

/**
 * Diagnostic indicators, diff markers, and predictive ghost text.
 */
function getDiagnosticSyntax(syntaxStyles, fgColor) {
  return {
    // Official captures
    predictive: createStyle(fgColor.subtle, { italic: true }),

    // Error and invalid tokens (Bold)
    error: toZedStyle(syntaxStyles.error),
    invalid: toZedStyle(syntaxStyles.error),

    // Diff highlights
    'diff.plus': createStyle(fgColor.success),
    'diff.minus': createStyle(fgColor.danger),
  };
}

function toZedStyle(style) {
  return createStyle(style.color, {
    bold: Boolean(style.bold),
    italic: Boolean(style.italic),
  });
}

/**
 * Pure factory for Zed HighlightStyleContent objects.
 * Enforces consistency and eliminates repetitive object structuring.
 */
function createStyle(color, { bold = false, italic = false } = {}) {
  return {
    color,
    font_style: italic ? FONT_STYLE_ITALIC : null,
    font_weight: bold ? FONT_WEIGHT_BOLD : null,
  };
}
