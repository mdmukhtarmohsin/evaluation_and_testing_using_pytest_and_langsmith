import * as vscode from 'vscode';

/**
 * Class to handle code editing functionalities in VS Code.
 */
export class CodeEditor {
    private editor: vscode.TextEditor;

    constructor(editor: vscode.TextEditor) {
        this.editor = editor;
    }

    /**
     * Replace text in specific lines.
     * @param lineNumber The line number to replace text in.
     * @param newText The new text to insert.
     */
    public async replaceTextInLine(lineNumber: number, newText: string): Promise<void> {
        const document = this.editor.document;
        const line = document.lineAt(lineNumber);
        const edit = new vscode.TextEdit(line.range, newText);
        await this.applyEdit([edit]);
    }

    /**
     * Insert code at the current cursor position.
     * @param code The code to insert.
     */
    public async insertCodeAtCursor(code: string): Promise<void> {
        const position = this.editor.selection.active;
        const edit = new vscode.TextEdit(new vscode.Range(position, position), code);
        await this.applyEdit([edit]);
    }

    /**
     * Search and replace operations in the document.
     * @param searchText The text to search for.
     * @param replaceText The text to replace with.
     */
    public async searchAndReplace(searchText: string, replaceText: string): Promise<void> {
        const document = this.editor.document;
        const edits: vscode.TextEdit[] = [];
        
        for (let line = 0; line < document.lineCount; line++) {
            const lineText = document.lineAt(line).text;
            const startIndex = lineText.indexOf(searchText);
            if (startIndex !== -1) {
                const range = new vscode.Range(line, startIndex, line, startIndex + searchText.length);
                edits.push(new vscode.TextEdit(range, replaceText));
            }
        }
        await this.applyEdit(edits);
    }

    /**
     * Apply the edits to the document.
     * @param edits The array of text edits to apply.
     */
    private async applyEdit(edits: vscode.TextEdit[]): Promise<void> {
        const editBuilder = new vscode.WorkspaceEdit();
        edits.forEach(edit => editBuilder.replace(this.editor.document.uri, edit.range, edit.newText));
        await vscode.workspace.applyEdit(editBuilder);
        await this.editor.document.save();
    }
}

/**
 * Function to activate the extension.
 * @param context The extension context.
 */
export function activate(context: vscode.ExtensionContext) {
    const editor = vscode.window.activeTextEditor;
    if (editor) {
        const codeEditor = new CodeEditor(editor);

        // Example commands
        context.subscriptions.push(vscode.commands.registerCommand('extension.replaceText', async () => {
            await codeEditor.replaceTextInLine(0, 'New Text');
        }));

        context.subscriptions.push(vscode.commands.registerCommand('extension.insertCode', async () => {
            await codeEditor.insertCodeAtCursor('Inserted Code');
        }));

        context.subscriptions.push(vscode.commands.registerCommand('extension.searchAndReplace', async () => {
            await codeEditor.searchAndReplace('oldText', 'newText');
        }));
    }
}

/**
 * Function to deactivate the extension.
 */
export function deactivate() {}