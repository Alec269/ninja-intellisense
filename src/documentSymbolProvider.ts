import * as vscode from 'vscode';

export class NinjaDocumentSymbolProvider implements vscode.DocumentSymbolProvider {
   provideDocumentSymbols(
      document: vscode.TextDocument,
      token: vscode.CancellationToken
   ): vscode.ProviderResult<vscode.SymbolInformation[] | vscode.DocumentSymbol[]> {
      const symbols: vscode.DocumentSymbol[] = [];

      for (let i = 0; i < document.lineCount; i++) {
         const line = document.lineAt(i).text;

         // Find rule definitions
         const ruleMatch = /^rule\s+(\w+)/.exec(line);
         if (ruleMatch) {
            const ruleName = ruleMatch[1];
            const range = new vscode.Range(i, 0, i, line.length);
            const selectionRange = new vscode.Range(i, 5, i, 5 + ruleName.length);

            const symbol = new vscode.DocumentSymbol(
               ruleName,
               'Rule',
               vscode.SymbolKind.Function,
               range,
               selectionRange
            );

            // Find the end of the rule block
            let endLine = i + 1;
            while (endLine < document.lineCount) {
               const nextLine = document.lineAt(endLine).text;
               if (/^\S/.test(nextLine) && !/^\s*#/.test(nextLine)) {
                  break;
               }
               endLine++;
            }
            symbol.range = new vscode.Range(i, 0, endLine - 1, document.lineAt(endLine - 1).text.length);

            symbols.push(symbol);
         }

         // Find build statements
         const buildMatch = /^build\s+([^:]+):/.exec(line);
         if (buildMatch) {
            const outputs = buildMatch[1].trim();
            const range = new vscode.Range(i, 0, i, line.length);
            const selectionRange = new vscode.Range(i, 6, i, 6 + outputs.length);

            const symbol = new vscode.DocumentSymbol(
               outputs,
               'Build Target',
               vscode.SymbolKind.Method,
               range,
               selectionRange
            );

            symbols.push(symbol);
         }

         // Find variable definitions
         const varMatch = /^(\w+)\s*=/.exec(line);
         if (varMatch && !ruleMatch && !buildMatch) {
            const varName = varMatch[1];
            const range = new vscode.Range(i, 0, i, line.length);
            const selectionRange = new vscode.Range(i, 0, i, varName.length);

            const symbol = new vscode.DocumentSymbol(
               varName,
               'Variable',
               vscode.SymbolKind.Variable,
               range,
               selectionRange
            );

            symbols.push(symbol);
         }

         // Find pool definitions
         const poolMatch = /^pool\s+(\w+)/.exec(line);
         if (poolMatch) {
            const poolName = poolMatch[1];
            const range = new vscode.Range(i, 0, i, line.length);
            const selectionRange = new vscode.Range(i, 5, i, 5 + poolName.length);

            const symbol = new vscode.DocumentSymbol(
               poolName,
               'Pool',
               vscode.SymbolKind.Namespace,
               range,
               selectionRange
            );

            symbols.push(symbol);
         }
      }

      return symbols;
   }
}