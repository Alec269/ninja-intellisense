import * as vscode from 'vscode';
import { NinjaCompletionProvider } from './completionProvider';
import { NinjaHoverProvider } from './hoverProvider';
import { NinjaDefinitionProvider } from './definitionProvider';
import { NinjaDocumentSymbolProvider } from './documentSymbolProvider';

export function activate(context: vscode.ExtensionContext) {
   console.log('Ninja IntelliSense extension is now active');

   const selector: vscode.DocumentSelector = { scheme: 'file', language: 'ninja' };

   // Register completion provider
   context.subscriptions.push(
      vscode.languages.registerCompletionItemProvider(
         selector,
         new NinjaCompletionProvider(),
         '$', '{', ' '
      )
   );

   // Register hover provider
   context.subscriptions.push(
      vscode.languages.registerHoverProvider(
         selector,
         new NinjaHoverProvider()
      )
   );

   // Register definition provider
   context.subscriptions.push(
      vscode.languages.registerDefinitionProvider(
         selector,
         new NinjaDefinitionProvider()
      )
   );

   // Register document symbol provider
   context.subscriptions.push(
      vscode.languages.registerDocumentSymbolProvider(
         selector,
         new NinjaDocumentSymbolProvider()
      )
   );
}

export function deactivate() { }