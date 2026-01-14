import * as vscode from 'vscode';

export class NinjaDefinitionProvider implements vscode.DefinitionProvider {
   provideDefinition(
      document: vscode.TextDocument,
      position: vscode.Position,
      token: vscode.CancellationToken
   ): vscode.ProviderResult<vscode.Definition | vscode.LocationLink[]> {
      const range = document.getWordRangeAtPosition(position);
      if (!range) {
         return null;
      }

      const word = document.getText(range);
      const line = document.lineAt(position).text;

      // Check if this is a variable reference
      if (line.includes('$' + word) || line.includes('${' + word + '}')) {
         return this.findVariableDefinition(word, document);
      }

      // Check if this is a rule reference in a build statement
      if (/^build\s+.*:\s*/.test(line)) {
         return this.findRuleDefinition(word, document);
      }

      return null;
   }

   private findVariableDefinition(varName: string, document: vscode.TextDocument): vscode.Location | null {
      for (let i = 0; i < document.lineCount; i++) {
         const line = document.lineAt(i).text;
         const match = new RegExp(`^${varName}\\s*=`).exec(line);
         if (match) {
            const range = new vscode.Range(i, 0, i, varName.length);
            return new vscode.Location(document.uri, range);
         }
      }
      return null;
   }

   private findRuleDefinition(ruleName: string, document: vscode.TextDocument): vscode.Location | null {
      for (let i = 0; i < document.lineCount; i++) {
         const line = document.lineAt(i).text;
         const match = new RegExp(`^rule\\s+${ruleName}\\b`).exec(line);
         if (match) {
            const range = new vscode.Range(i, 5, i, 5 + ruleName.length);
            return new vscode.Location(document.uri, range);
         }
      }
      return null;
   }
}