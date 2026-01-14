import * as vscode from 'vscode';

export class NinjaCompletionProvider implements vscode.CompletionItemProvider {
   provideCompletionItems(
      document: vscode.TextDocument,
      position: vscode.Position,
      token: vscode.CancellationToken,
      context: vscode.CompletionContext
   ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
      const linePrefix = document.lineAt(position).text.substr(0, position.character);
      const completions: vscode.CompletionItem[] = [];

      // Check if we're at the start of a line (for keywords)
      if (linePrefix.trim() === '' || /^\s+$/.test(linePrefix)) {
         completions.push(...this.getKeywordCompletions());
      }

      // Check if we're inside a rule definition
      if (this.isInsideRule(document, position)) {
         completions.push(...this.getRuleVariableCompletions());
      }

      // Check if we're typing a variable (look for $ character)
      const dollarIndex = linePrefix.lastIndexOf('$');
      if (dollarIndex !== -1) {
         completions.push(...this.getBuiltInVariableCompletions(document, position, linePrefix));
         completions.push(...this.getUserDefinedVariables(document, position, linePrefix));
      }

      return completions;
   }

   private getKeywordCompletions(): vscode.CompletionItem[] {
      const keywords = [
         { label: 'rule', detail: 'Define a build rule', snippet: 'rule ${1:name}\n  command = ${2:command}\n  description = ${3:description}\n$0' },
         { label: 'build', detail: 'Define a build edge', snippet: 'build ${1:output}: ${2:rule} ${3:input}$0' },
         { label: 'default', detail: 'Specify default target', snippet: 'default ${1:target}$0' },
         { label: 'pool', detail: 'Define a pool', snippet: 'pool ${1:name}\n  depth = ${2:1}\n$0' },
         { label: 'include', detail: 'Include another ninja file', snippet: 'include ${1:path.ninja}$0' },
         { label: 'subninja', detail: 'Include another ninja file in a scope', snippet: 'subninja ${1:path.ninja}$0' }
      ];

      return keywords.map(k => {
         const item = new vscode.CompletionItem(k.label, vscode.CompletionItemKind.Keyword);
         item.detail = k.detail;
         item.insertText = new vscode.SnippetString(k.snippet);
         return item;
      });
   }

   private getRuleVariableCompletions(): vscode.CompletionItem[] {
      const ruleVars = [
         { label: 'command', detail: 'Command to execute', doc: 'The command to execute. Required for every rule.' },
         { label: 'description', detail: 'Short description', doc: 'A short description of the command, used to pretty-print the command as it\'s running.' },
         { label: 'depfile', detail: 'Dependency file path', doc: 'Path to an optional Makefile that contains extra implicit dependencies.' },
         { label: 'deps', detail: 'Dependency type', doc: 'If present, must be one of gcc or msvc to specify special dependency processing.' },
         { label: 'msvc_deps_prefix', detail: 'MSVC dependency prefix', doc: 'Defines the string which should be stripped from msvc\'s /showIncludes output.' },
         { label: 'generator', detail: 'Mark as generator', doc: 'If present, specifies that this rule is used to re-invoke the generator program.' },
         { label: 'restat', detail: 'Restat outputs', doc: 'If present, causes Ninja to re-stat the command\'s outputs after execution.' },
         { label: 'rspfile', detail: 'Response file path', doc: 'If present, Ninja will use a response file for the given command.' },
         { label: 'rspfile_content', detail: 'Response file content', doc: 'The content to be written to the response file.' },
         { label: 'dyndep', detail: 'Dynamic dependencies', doc: 'Path to a file containing dynamic dependencies.' }
      ];

      return ruleVars.map(v => {
         const item = new vscode.CompletionItem(v.label, vscode.CompletionItemKind.Property);
         item.detail = v.detail;
         item.documentation = new vscode.MarkdownString(v.doc);
         item.insertText = new vscode.SnippetString(`${v.label} = \${1}`);
         return item;
      });
   }

   private getBuiltInVariableCompletions(document: vscode.TextDocument, position: vscode.Position, linePrefix: string): vscode.CompletionItem[] {
      const builtInVars = [
         { label: 'in', detail: 'Input files', doc: 'The space-separated list of inputs to the build line.' },
         { label: 'out', detail: 'Output files', doc: 'The space-separated list of outputs to the build line.' },
         { label: 'in_newline', detail: 'Inputs (newline-separated)', doc: 'Same as $in but separated by newlines.' },
         { label: 'builddir', detail: 'Build directory', doc: 'The build directory, set at the top of the file.' }
      ];

      // Find the position of $ and what comes after it
      const match = linePrefix.match(/\$(\w*)$/);

      return builtInVars.map(v => {
         const item = new vscode.CompletionItem(`$${v.label}`, vscode.CompletionItemKind.Variable);
         item.detail = v.detail;
         item.documentation = new vscode.MarkdownString(v.doc);
         item.filterText = `$${v.label}`;
         item.sortText = v.label;

         if (match) {
            // Calculate the range to replace (from $ to cursor)
            const replaceStart = position.character - match[0].length;
            item.range = new vscode.Range(
               position.line,
               replaceStart,
               position.line,
               position.character
            );
            item.insertText = `$${v.label}`;
         } else {
            item.insertText = `$${v.label}`;
         }

         return item;
      });
   }

   private getUserDefinedVariables(document: vscode.TextDocument, position: vscode.Position, linePrefix: string): vscode.CompletionItem[] {
      const variables = new Set<string>();

      // Find all variable definitions in the document
      for (let i = 0; i < document.lineCount; i++) {
         const line = document.lineAt(i).text;
         const match = /^(\w+)\s*=/.exec(line);
         if (match) {
            variables.add(match[1]);
         }
      }

      // Find the position of $ and what comes after it
      const match = linePrefix.match(/\$(\w*)$/);

      return Array.from(variables).map(v => {
         const item = new vscode.CompletionItem(`$${v}`, vscode.CompletionItemKind.Variable);
         item.detail = 'User-defined variable';
         item.filterText = `$${v}`;
         item.sortText = v;

         if (match) {
            // Calculate the range to replace (from $ to cursor)
            const replaceStart = position.character - match[0].length;
            item.range = new vscode.Range(
               position.line,
               replaceStart,
               position.line,
               position.character
            );
            item.insertText = `$${v}`;
         } else {
            item.insertText = `$${v}`;
         }

         return item;
      });
   }

   private isInsideRule(document: vscode.TextDocument, position: vscode.Position): boolean {
      // Search backwards to find if we're inside a rule block
      for (let i = position.line; i >= 0; i--) {
         const line = document.lineAt(i).text;
         if (/^rule\s+\w+/.test(line)) {
            return true;
         }
         if (/^\S/.test(line) && i < position.line) {
            // Found a non-indented line before current position
            return false;
         }
      }
      return false;
   }
}