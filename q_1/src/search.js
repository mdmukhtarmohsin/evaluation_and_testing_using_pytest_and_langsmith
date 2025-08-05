import * as vscode from 'vscode';

/**
 * Class to handle code search functionalities.
 */
export class CodeSearch {
    private editor: vscode.TextEditor;

    constructor(editor: vscode.TextEditor) {
        this.editor = editor;
    }

    /**
     * Searches for a specific term in the active document.
     * @param searchTerm The term to search for.
     * @returns An array of positions where the term is found.
     */
    public searchTerm(searchTerm: string): vscode.Position[] {
        const document = this.editor.document;
        const positions: vscode.Position[] = [];
        const regex = new RegExp(searchTerm, 'g');

        for (let line = 0; line < document.lineCount; line++) {
            const text = document.lineAt(line).text;
            let match;
            while ((match = regex.exec(text)) !== null) {
                positions.push(new vscode.Position(line, match.index));
            }
        }
        return positions;
    }

    /**
     * Replaces a specific term in the active document.
     * @param searchTerm The term to search for.
     * @param replaceTerm The term to replace with.
     */
    public async replaceTerm(searchTerm: string, replaceTerm: string): Promise<void> {
        const document = this.editor.document;
        const edit = new vscode.WorkspaceEdit();
        const regex = new RegExp(searchTerm, 'g');

        for (let line = 0; line < document.lineCount; line++) {
            const text = document.lineAt(line).text;
            let match;
            while ((match = regex.exec(text)) !== null) {
                const range = new vscode.Range(line, match.index, line, match.index + searchTerm.length);
                edit.replace(document.uri, range, replaceTerm);
            }
        }
        await vscode.workspace.applyEdit(edit);
    }

    /**
     * Searches for a term using regex in the active document.
     * @param regexPattern The regex pattern to search for.
     * @returns An array of positions where the pattern is found.
     */
    public searchWithRegex(regexPattern: string): vscode.Position[] {
        const document = this.editor.document;
        const positions: vscode.Position[] = [];
        const regex = new RegExp(regexPattern, 'g');

        for (let line = 0; line < document.lineCount; line++) {
            const text = document.lineAt(line).text;
            let match;
            while ((match = regex.exec(text)) !== null) {
                positions.push(new vscode.Position(line, match.index));
            }
        }
        return positions;
    }
}

/**
 * Activates the search functionality in the extension.
 * @param context The extension context.
 */
export function activate(context: vscode.ExtensionContext) {
    const disposableSearch = vscode.commands.registerCommand('extension.searchCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor found.');
            return;
        }

        const searchTerm = await vscode.window.showInputBox({ prompt: 'Enter search term' });
        if (searchTerm) {
            const codeSearch = new CodeSearch(editor);
            const positions = codeSearch.searchTerm(searchTerm);
            if (positions.length > 0) {
                vscode.window.showInformationMessage(`Found ${positions.length} occurrences of "${searchTerm}".`);
            } else {
                vscode.window.showInformationMessage(`No occurrences of "${searchTerm}" found.`);
            }
        }
    });

    context.subscriptions.push(disposableSearch);
}

/**
 * Deactivates the extension.
 */
export function deactivate() {}