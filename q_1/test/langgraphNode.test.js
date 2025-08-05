const assert = require('assert');
const vscode = require('vscode');
const LangGraphNode = require('../src/langgraphNode'); // Adjust the path as necessary

describe('LangGraphNode', function() {
    let editor;

    beforeEach(async function() {
        // Create a new text document for testing
        editor = await vscode.workspace.openTextDocument({ content: 'function test() {\n    return true;\n}' });
        await vscode.window.showTextDocument(editor);
    });

    afterEach(async function() {
        // Clean up after each test
        await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
    });

    it('should replace text in specific lines', async function() {
        const node = new LangGraphNode();
        await node.replaceTextInLine(editor, 1, 'return false;');
        const text = editor.lineAt(1).text;
        assert.strictEqual(text, '    return false;');
    });

    it('should insert code at cursor position', async function() {
        const node = new LangGraphNode();
        const position = new vscode.Position(0, 7); // Cursor position
        await node.insertCodeAtCursor(editor, position, 'console.log("Hello World");\n');
        const text = editor.getText();
        assert(text.includes('console.log("Hello World");'));
    });

    it('should perform search and replace operations', async function() {
        const node = new LangGraphNode();
        await node.searchAndReplace(editor, 'true', 'false');
        const text = editor.getText();
        assert.strictEqual(text, 'function test() {\n    return false;\n}');
    });

    it('should perform semantic code search', async function() {
        const node = new LangGraphNode();
        const results = await node.semanticSearch(editor, 'test');
        assert.strictEqual(results.length, 1);
        assert.strictEqual(results[0].name, 'test');
    });

    it('should perform regex-based code search', async function() {
        const node = new LangGraphNode();
        const results = await node.regexSearch(editor, /return\s+\w+;/g);
        assert.strictEqual(results.length, 1);
    });
});