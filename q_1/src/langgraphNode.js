import * as vscode from 'vscode';

/**
 * LangGraphNode class to handle code editing and search functionalities
 */
export class LangGraphNode {
    private editor: vscode.TextEditor;

    constructor(editor: vscode.TextEditor) {
        this.editor = editor;
    }

    /**
     * Replace text in specific lines
     * @param lineNumber - The line number to replace text
     * @param newText - The new text to insert
     */
    public replaceTextInLine(lineNumber: number, newText: string): void {
        const document = this.editor.document;
        const range = new vscode.Range(lineNumber, 0, lineNumber, document.lineAt(lineNumber).text.length);
        this.editor.edit(editBuilder => {
            editBuilder.replace(range, newText);
        });
    }

    /**
     * Insert code at the current cursor position
     * @param code - The code to insert
     */
    public insertCodeAtCursor(code: string): void {
        const position = this.editor.selection.active;
        this.editor.edit(editBuilder => {
            editBuilder.insert(position, code);
        });
    }

    /**
     * Search and replace operations
     * @param searchText - The text to search for
     * @param replaceText - The text to replace with
     */
    public searchAndReplace(searchText: string, replaceText: string): void {
        const document = this.editor.document;
        const text = document.getText();
        const newText = text.replace(new RegExp(searchText, 'g'), replaceText);
        const fullRange = new vscode.Range(0, 0, document.lineCount, 0);
        this.editor.edit(editBuilder => {
            editBuilder.replace(fullRange, newText);
        });
    }

    /**
     * Perform semantic code search using VS Code's symbol provider
     * @param searchTerm - The term to search for
     * @returns Promise of symbols found
     */
    public async semanticSearch(searchTerm: string): Promise<vscode.SymbolInformation[]> {
        const symbols = await vscode.commands.executeCommand<vscode.SymbolInformation[]>('vscode.executeDocumentSymbolProvider', this.editor.document.uri);
        return symbols.filter(symbol => symbol.name.includes(searchTerm));
    }

    /**
     * Perform regex-based code search
     * @param regex - The regex pattern to search for
     * @returns Array of matches found
     */
    public regexSearch(regex: RegExp): string[] {
        const document = this.editor.document;
        const text = document.getText();
        const matches = text.match(regex);
        return matches ? matches : [];
    }
}