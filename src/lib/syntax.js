import Prism from 'prismjs';
import 'prismjs/components/prism-json.js';
import 'prismjs/components/prism-yaml.js';
import 'prismjs/components/prism-bash.js';
import 'prismjs/components/prism-python.js';
import 'prismjs/components/prism-sql.js';
import 'prismjs/components/prism-ini.js';
import 'prismjs/components/prism-javascript.js';

/**
 * Split Prism tokenized HTML into balanced line HTML strings so each line can be rendered
 * in an independent row with perfectly aligned line numbers.
 *
 * @param {string} html - Prism highlighted HTML string
 * @returns {string[]} Array of line HTML strings
 */
function splitHtmlIntoLines(html) {
  if (!html) return [];
  const rawLines = html.split('\n');
  const result = [];
  const openStack = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    // Re-open tags that were open in previous lines
    const prefix = openStack.map((cls) => `<span class="${cls}">`).join('');

    // Scan for tags opened or closed in this line
    const tagRegex = /<span class="([^"]+)">|<\/span>/g;
    let match;
    while ((match = tagRegex.exec(line)) !== null) {
      if (match[1]) {
        openStack.push(match[1]);
      } else {
        openStack.pop();
      }
    }

    // Close any tags that remain open at line boundary
    const suffix = openStack.map(() => '</span>').join('');
    result.push(prefix + (line.length > 0 ? line : '&nbsp;') + suffix);
  }
  return result;
}

/**
 * Detect language, prettify minified JSON, and produce syntax-highlighted line-by-line HTML.
 *
 * @param {string} text - Raw secret plaintext
 * @returns {{
 *   isCode: boolean,
 *   language: string,
 *   badgeLabel: string,
 *   formattedText: string,
 *   rawText: string,
 *   lines: string[],
 *   lineCount: number
 * }}
 */
export function analyzeAndHighlight(text) {
  if (!text || typeof text !== 'string') {
    return {
      isCode: false,
      language: 'text',
      badgeLabel: 'Text',
      formattedText: '',
      rawText: text || '',
      lines: [],
      lineCount: 0
    };
  }

  const rawText = text;
  const trimmed = text.trim();

  // 1. Check for JSON
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      const parsed = JSON.parse(trimmed);
      const formattedText = JSON.stringify(parsed, null, 2);
      const highlightedHtml = Prism.highlight(formattedText, Prism.languages.json, 'json');
      const lines = splitHtmlIntoLines(highlightedHtml);

      return {
        isCode: true,
        language: 'json',
        badgeLabel: 'JSON',
        formattedText,
        rawText,
        lines,
        lineCount: lines.length
      };
    } catch {
      // Not valid JSON, continue to other heuristics
    }
  }

  // 2. Check for PEM cryptographic keys / certificates
  if (trimmed.includes('-----BEGIN ') && trimmed.includes('-----END ')) {
    const highlightedHtml = Prism.highlight(trimmed, Prism.languages.bash, 'bash');
    const lines = splitHtmlIntoLines(highlightedHtml);
    return {
      isCode: true,
      language: 'pem',
      badgeLabel: 'Certificate',
      formattedText: trimmed,
      rawText,
      lines,
      lineCount: lines.length
    };
  }

  // 3. Check for .env / INI / Key-Value
  const rawLines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
  if (rawLines.length >= 1) {
    const envLineRegex = /^[A-Z0-9_]{2,}\s*=\s*.*$/;
    const commentRegex = /^#.*$/;
    let envMatches = 0;

    for (const line of rawLines) {
      if (envLineRegex.test(line) || commentRegex.test(line)) {
        envMatches++;
      }
    }

    const isSingleEnv = rawLines.length === 1 && /^[A-Z0-9_]{3,}\s*=\s*.{4,}$/.test(rawLines[0]);
    const isMultiEnv = rawLines.length >= 2 && envMatches / rawLines.length >= 0.5 && envMatches >= 2;

    if (isSingleEnv || isMultiEnv) {
      const highlightedHtml = Prism.highlight(trimmed, Prism.languages.ini, 'ini');
      const lines = splitHtmlIntoLines(highlightedHtml);
      return {
        isCode: true,
        language: 'ini',
        badgeLabel: '.env',
        formattedText: trimmed,
        rawText,
        lines,
        lineCount: lines.length
      };
    }
  }

  // 4. Check for YAML
  if (rawLines.length >= 2) {
    const yamlLineRegex = /^([a-zA-Z0-9_-]+:\s+.*|^\s*-\s+.*)$/;
    let yamlMatches = 0;
    for (const line of rawLines) {
      if (yamlLineRegex.test(line)) yamlMatches++;
    }
    if (yamlMatches / rawLines.length >= 0.5 && !trimmed.includes('{') && !trimmed.includes(';')) {
      const highlightedHtml = Prism.highlight(trimmed, Prism.languages.yaml, 'yaml');
      const lines = splitHtmlIntoLines(highlightedHtml);
      return {
        isCode: true,
        language: 'yaml',
        badgeLabel: 'YAML',
        formattedText: trimmed,
        rawText,
        lines,
        lineCount: lines.length
      };
    }
  }

  // 5. Check for Bash / Shell script or commands
  if (
    trimmed.startsWith('#!/bin/') ||
    trimmed.startsWith('#!/usr/bin/env') ||
    /^(curl|wget|chmod|chown|export|source|alias|docker|git|npm|pnpm|yarn|kubectl|ssh)\s+[^\n]+/m.test(trimmed)
  ) {
    const highlightedHtml = Prism.highlight(trimmed, Prism.languages.bash, 'bash');
    const lines = splitHtmlIntoLines(highlightedHtml);
    return {
      isCode: true,
      language: 'bash',
      badgeLabel: 'Bash',
      formattedText: trimmed,
      rawText,
      lines,
      lineCount: lines.length
    };
  }

  // 6. Check for SQL
  if (
    /^\s*(SELECT\s+[\s\S]+?\s+FROM|INSERT\s+INTO\s+|UPDATE\s+[\w.]+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE|GRANT\s+[\s\S]+?\s+TO)\b/i.test(
      trimmed
    )
  ) {
    const highlightedHtml = Prism.highlight(trimmed, Prism.languages.sql, 'sql');
    const lines = splitHtmlIntoLines(highlightedHtml);
    return {
      isCode: true,
      language: 'sql',
      badgeLabel: 'SQL',
      formattedText: trimmed,
      rawText,
      lines,
      lineCount: lines.length
    };
  }

  // 7. Check for Python
  if (
    /^\s*(import\s+[a-zA-Z0-9_]+|from\s+[a-zA-Z0-9_]+\s+import|def\s+[a-zA-Z0-9_]+\s*\(|class\s+[a-zA-Z0-9_]+(\(|:)|if\s+__name__\s*==\s*['"]__main__['"]:)/m.test(
      trimmed
    )
  ) {
    const highlightedHtml = Prism.highlight(trimmed, Prism.languages.python, 'python');
    const lines = splitHtmlIntoLines(highlightedHtml);
    return {
      isCode: true,
      language: 'python',
      badgeLabel: 'Python',
      formattedText: trimmed,
      rawText,
      lines,
      lineCount: lines.length
    };
  }

  // 8. Check for JavaScript / TypeScript
  if (
    /^\s*(const|let|var)\s+[a-zA-Z0-9_$]+\s*=\s*[\s\S]+/m.test(trimmed) ||
    /^\s*(function\s+[a-zA-Z0-9_$]+\s*\(|export\s+(default|const|let|function)|console\.log\()/m.test(trimmed)
  ) {
    const highlightedHtml = Prism.highlight(trimmed, Prism.languages.javascript, 'javascript');
    const lines = splitHtmlIntoLines(highlightedHtml);
    return {
      isCode: true,
      language: 'javascript',
      badgeLabel: 'JavaScript',
      formattedText: trimmed,
      rawText,
      lines,
      lineCount: lines.length
    };
  }

  // Default: Plain Text (Single password, API key, URL, or general message)
  const escaped = escapeHtml(text);
  const plainLines = escaped.split('\n');
  return {
    isCode: false,
    language: 'text',
    badgeLabel: 'Text',
    formattedText: text,
    rawText,
    lines: plainLines,
    lineCount: plainLines.length
  };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
