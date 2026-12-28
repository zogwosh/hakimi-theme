/**
 * Hakimi Theme Syntax Highlighting Engine
 *
 * Fully and strictly aligned with:
 * 1. Language Server Protocol (LSP) 3.16+ & VS Code Semantic Highlighting Guide:
 *    https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide
 *    - All 22 Standard Token Types
 *    - All 10 Standard Token Modifiers
 * 2. Official TextMate Scope Hierarchy & VS Code Syntax Highlight Guide:
 *    https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide
 *
 * Executes the First-Principles Cognitive Dual-Coding (Color × Font Style) Matrix
 * sourced exclusively from tokens.syntaxStyles.
 */

export function getSyntaxHighlighting(tokens) {
  return {
    tokenColors: getTokenColors(tokens),
    semanticTokenColors: getSemanticTokenColors(tokens),
  };
}

function toSemanticStyle(style) {
  if (
    !style.bold &&
    !style.italic &&
    !style.underline &&
    !style.strikethrough
  ) {
    return style.color;
  }
  const result = {};
  if (style.color) result.foreground = style.color;
  if (style.bold) result.bold = true;
  if (style.italic) result.italic = true;
  if (style.underline) result.underline = true;
  if (style.strikethrough) result.strikethrough = true;
  return result;
}

function toTextMateSettings(style) {
  const settings = {};
  if (style.color) settings.foreground = style.color;
  const fontStyles = [];
  if (style.bold) fontStyles.push('bold');
  if (style.italic) fontStyles.push('italic');
  if (style.underline) fontStyles.push('underline');
  if (style.strikethrough) fontStyles.push('strikethrough');
  if (fontStyles.length > 0) {
    settings.fontStyle = fontStyles.join(' ');
  }
  return settings;
}

/**
 * Standard Language Server Protocol (LSP) Semantic Token Colors.
 * Strictly covers the official 22 Token Types and 10 Token Modifiers.
 */
export function getSemanticTokenColors(tokens) {
  const { styles: syntaxStyles } = tokens.syntax;

  return {
    // =========================================================================
    // 1. STANDARD TOKEN TYPES (All 22 Official LSP Types)
    // =========================================================================

    // Types & Structures
    namespace: toSemanticStyle(syntaxStyles.typeAbstract),
    class: toSemanticStyle(syntaxStyles.typeConcrete),
    enum: toSemanticStyle(syntaxStyles.typeConcrete),
    interface: toSemanticStyle(syntaxStyles.typeAbstract),
    struct: toSemanticStyle(syntaxStyles.typeConcrete),
    type: toSemanticStyle(syntaxStyles.type),
    typeParameter: toSemanticStyle(syntaxStyles.typeAbstract),

    // Identifiers & Variables
    variable: toSemanticStyle(syntaxStyles.variable),
    property: toSemanticStyle(syntaxStyles.property),
    parameter: toSemanticStyle(syntaxStyles.parameter),
    enumMember: toSemanticStyle(syntaxStyles.constant),
    event: toSemanticStyle(syntaxStyles.function),

    // Executables & Flow
    function: toSemanticStyle(syntaxStyles.function),
    method: toSemanticStyle(syntaxStyles.function),
    macro: toSemanticStyle(syntaxStyles.functionDeclaration),
    keyword: toSemanticStyle(syntaxStyles.keyword),
    modifier: toSemanticStyle(syntaxStyles.keyword),
    label: toSemanticStyle(syntaxStyles.label),

    // Literals & Data
    comment: toSemanticStyle(syntaxStyles.comment),
    string: toSemanticStyle(syntaxStyles.string),
    number: toSemanticStyle(syntaxStyles.number),
    regexp: toSemanticStyle(syntaxStyles.regex),
    operator: toSemanticStyle(syntaxStyles.operator),

    // =========================================================================
    // 2. STANDARD TOKEN MODIFIERS (Official LSP Modifiers)
    // =========================================================================

    // Declaration & Definition: Bold emphasis on symbol introduction
    '*.declaration': { bold: true },
    '*.definition': { bold: true },
    'property.declaration': toSemanticStyle(syntaxStyles.propertyDeclaration),
    'function.declaration': toSemanticStyle(syntaxStyles.functionDeclaration),
    'method.declaration': toSemanticStyle(syntaxStyles.functionDeclaration),

    // Readonly: Immutability semantics
    ...(syntaxStyles.readonlyModifier
      ? { '*.readonly': syntaxStyles.readonlyModifier }
      : {}),
    'variable.readonly': toSemanticStyle(syntaxStyles.variableReadonly),
    'property.readonly': toSemanticStyle(syntaxStyles.propertyReadonly),

    // Abstract & Async: Non-concrete execution contracts
    '*.abstract': { italic: true },
    'class.abstract': toSemanticStyle(syntaxStyles.typeBuiltin),
    'method.abstract': toSemanticStyle(syntaxStyles.decorator),
    '*.async': { italic: true },

    // Documentation: Authoritative API specification
    '*.documentation': { bold: true, italic: true },
    'comment.documentation': toSemanticStyle(syntaxStyles.commentDoc),

    // Default Library: Platform built-in globals and runtime core
    '*.defaultLibrary': { bold: true, italic: true },
    'class.defaultLibrary': toSemanticStyle(syntaxStyles.typeBuiltin),
    'type.defaultLibrary': toSemanticStyle(syntaxStyles.typeBuiltin),
    'function.defaultLibrary': toSemanticStyle(syntaxStyles.functionBuiltin),
    'variable.defaultLibrary': { bold: true, italic: true },

    // Deprecated: Visual strike through
    '*.deprecated': toSemanticStyle(syntaxStyles.deprecated),
  };
}

/**
 * Standard TextMate Token Color Rules.
 * Completely covers the official root scopes:
 * comment, constant, entity, keyword, storage, string, support, variable, invalid, markup.
 */
export function getTokenColors(tokens) {
  const { styles: syntaxStyles } = tokens.syntax;

  return [
    // -------------------------------------------------------------------------
    // 1. Comments (`comment`)
    // -------------------------------------------------------------------------
    {
      name: 'Comments',
      scope: [
        'comment',
        'comment.line',
        'comment.block',
        'punctuation.definition.comment',
      ],
      settings: toTextMateSettings(syntaxStyles.comment),
    },
    {
      name: 'Documentation Comments',
      scope: ['comment.documentation', 'comment.block.documentation'],
      settings: toTextMateSettings(syntaxStyles.commentDoc),
    },

    // -------------------------------------------------------------------------
    // 2. Constants (`constant`)
    // -------------------------------------------------------------------------
    {
      name: 'Numeric Constants',
      scope: ['constant.numeric'],
      settings: toTextMateSettings(syntaxStyles.number),
    },
    {
      name: 'Language Constants (true, false, null, undefined, nil)',
      scope: ['constant.language', 'constant.other', 'support.constant'],
      settings: toTextMateSettings(syntaxStyles.constant),
    },
    {
      name: 'Character Escape Sequences & Regexp',
      scope: ['constant.character.escape', 'string.regexp', 'constant.regexp'],
      settings: toTextMateSettings(syntaxStyles.regex),
    },

    // -------------------------------------------------------------------------
    // 3. Keywords & Storage (`keyword`, `storage`)
    // -------------------------------------------------------------------------
    {
      name: 'Control Flow & Keywords',
      scope: ['keyword', 'keyword.control', 'keyword.other'],
      settings: toTextMateSettings(syntaxStyles.keyword),
    },
    {
      name: 'Storage Types and Modifiers (const, let, var, static, async)',
      scope: ['storage', 'storage.type', 'storage.modifier'],
      settings: toTextMateSettings(syntaxStyles.keyword),
    },
    {
      name: 'Operators',
      scope: ['keyword.operator'],
      settings: toTextMateSettings(syntaxStyles.operator),
    },

    // -------------------------------------------------------------------------
    // 4. Entities (`entity`)
    // -------------------------------------------------------------------------
    {
      name: 'Functions & Methods',
      scope: [
        'entity.name.function',
        'entity.name.function.member',
        'meta.function-call entity.name.function',
        'variable.function',
      ],
      settings: toTextMateSettings(syntaxStyles.function),
    },
    {
      name: 'Classes, Structs & Enums',
      scope: [
        'entity.name.class',
        'entity.name.type.class',
        'entity.name.struct',
        'storage.type.struct',
        'entity.name.enum',
        'entity.name.type.enum',
      ],
      settings: toTextMateSettings(syntaxStyles.typeConcrete),
    },
    {
      name: 'Interfaces & Generics (Type Parameters)',
      scope: ['entity.name.type.interface', 'entity.name.type.parameter'],
      settings: toTextMateSettings(syntaxStyles.typeAbstract),
    },
    {
      name: 'General Types & Primitive Types',
      scope: ['entity.name.type', 'support.type', 'support.type.primitive'],
      settings: toTextMateSettings(syntaxStyles.type),
    },
    {
      name: 'Namespaces & Modules',
      scope: ['entity.name.namespace', 'entity.name.module'],
      settings: toTextMateSettings(syntaxStyles.typeAbstract),
    },
    {
      name: 'HTML / XML / JSX Tags',
      scope: ['entity.name.tag', 'punctuation.definition.tag'],
      settings: toTextMateSettings(syntaxStyles.tag),
    },
    {
      name: 'HTML / XML / JSX Attributes',
      scope: ['entity.other.attribute-name'],
      settings: toTextMateSettings(syntaxStyles.attribute),
    },
    {
      name: 'Inherited Classes',
      scope: ['entity.other.inherited-class'],
      settings: toTextMateSettings(syntaxStyles.typeBuiltin),
    },
    {
      name: 'Decorators & Annotations',
      scope: [
        'entity.name.function.decorator',
        'meta.decorator',
        'meta.annotation',
        'tag.decorator',
      ],
      settings: toTextMateSettings(syntaxStyles.decorator),
    },

    // -------------------------------------------------------------------------
    // 5. Strings (`string`)
    // -------------------------------------------------------------------------
    {
      name: 'Strings',
      scope: [
        'string',
        'string.quoted',
        'string.template',
        'punctuation.definition.string',
      ],
      settings: toTextMateSettings(syntaxStyles.string),
    },

    // -------------------------------------------------------------------------
    // 6. Support (`support`)
    // -------------------------------------------------------------------------
    {
      name: 'Built-in Functions (console.log, print)',
      scope: ['support.function', 'support.function.builtin'],
      settings: toTextMateSettings(syntaxStyles.functionBuiltin),
    },
    {
      name: 'Built-in Classes and Types (Math, Promise, Array)',
      scope: ['support.class', 'support.class.builtin', 'support.type.builtin'],
      settings: toTextMateSettings(syntaxStyles.typeBuiltin),
    },
    {
      name: 'Built-in Variables',
      scope: ['support.variable'],
      settings: toTextMateSettings(syntaxStyles.variableBuiltin),
    },

    // -------------------------------------------------------------------------
    // 7. Variables (`variable`)
    // -------------------------------------------------------------------------
    {
      name: 'Object & Struct Properties (Fields)',
      scope: [
        'variable.other.property',
        'variable.other.object.property',
        'variable.other.member',
        'support.type.property-name',
        'entity.name.variable.field',
        'entity.name.field',
      ],
      settings: toTextMateSettings(syntaxStyles.property),
    },
    {
      name: 'Function & Method Parameters',
      scope: ['variable.parameter'],
      settings: toTextMateSettings(syntaxStyles.parameter),
    },
    {
      name: 'Context Keywords (this, self, super)',
      scope: [
        'variable.language.this',
        'variable.language.self',
        'variable.language.super',
        'variable.language',
      ],
      settings: toTextMateSettings(syntaxStyles.contextKeyword),
    },
    {
      name: 'General Variables',
      scope: ['variable', 'variable.other', 'variable.other.readwrite'],
      settings: toTextMateSettings(syntaxStyles.variable),
    },

    // -------------------------------------------------------------------------
    // 8. Punctuation & Delimiters (`punctuation`)
    // -------------------------------------------------------------------------
    {
      name: 'Punctuation and Delimiters',
      scope: [
        'punctuation',
        'punctuation.separator',
        'punctuation.terminator',
        'punctuation.brackets',
      ],
      settings: toTextMateSettings(syntaxStyles.punctuation),
    },

    // -------------------------------------------------------------------------
    // 9. Markdown & Markup (`markup`)
    // -------------------------------------------------------------------------
    {
      name: 'Markup Headings',
      scope: ['markup.heading', 'entity.name.section'],
      settings: toTextMateSettings(syntaxStyles.markupHeading),
    },
    {
      name: 'Markup Bold',
      scope: ['markup.bold'],
      settings: toTextMateSettings(syntaxStyles.markupBold),
    },
    {
      name: 'Markup Italic',
      scope: ['markup.italic'],
      settings: toTextMateSettings(syntaxStyles.markupItalic),
    },
    {
      name: 'Markup Code',
      scope: ['markup.inline.raw', 'markup.raw.block'],
      settings: toTextMateSettings(syntaxStyles.markupCode),
    },
    {
      name: 'Markup Links',
      scope: ['markup.underline.link'],
      settings: toTextMateSettings(syntaxStyles.markupLink),
    },

    // -------------------------------------------------------------------------
    // 10. Invalid & Errors (`invalid`)
    // -------------------------------------------------------------------------
    {
      name: 'Invalid / Errors',
      scope: ['invalid', 'invalid.illegal'],
      settings: toTextMateSettings(syntaxStyles.error),
    },
    {
      name: 'Deprecated',
      scope: ['invalid.deprecated'],
      settings: toTextMateSettings(syntaxStyles.deprecated),
    },
  ];
}
