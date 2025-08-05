const assert = require('assert');
const vscode = require('vscode');
const { searchCode, replaceText, insertTextAtCursor } = require('../src/search');

suite('Search Functionality Tests', () => {
    let editor;

    setup(async () => {
        // Create a new text document for testing
        const document = await vscode.workspace.openTextDocument({ content: 'function test() {\n  console.log("Hello World");\n}' });
        editor = await vscode.window.showTextDocument(document);
    });

    teardown(async () => {
        await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
    });

    test('should search for a specific term in the code', async () => {
        const searchTerm = 'console';
        const results = await searchCode(editor.document, searchTerm);
        assert.strictEqual(results.length, 1, 'Search should find one occurrence of "console"');
    });

    test('should replace text in specific lines', async () => {
        const lineNumber = 1;
        const newText = '  console.log("Replaced Text");';
        await replaceText(editor.document, lineNumber, newText);
        const updatedLine = editor.document.lineAt(lineNumber).text;
        assert.strictEqual(updatedLine, newText, 'Line should be replaced with new text');
    });

    test('should insert text at cursor position', async () => {
        const cursorPosition = new vscode.Position(0, 0);
        editor.selection = new vscode.Selection(cursorPosition, cursorPosition);
        const textToInsert = 'Inserted Text\n';
        await insertTextAtCursor(editor, textToInsert);
        const firstLine = editor.document.lineAt(0).text;
        assert.strictEqual(firstLine, textToInsert.trim(), 'Text should be inserted at the cursor position');
    });

    test('should perform regex-based search', async () => {
        const regex = /console/;
        const results = await searchCode(editor.document, regex);
        assert.strictEqual(results.length, 1, 'Regex search should find one occurrence of "console"');
    });
});