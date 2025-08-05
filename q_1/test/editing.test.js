const vscode = require('vscode');
const assert = require('assert');

// Mocking the TextEditor API for testing
class MockTextEditor {
    constructor() {
        this.document = {
            getText: () => this.text,
            lineCount: 0,
            getLine: (line) => this.text.split('\n')[line] || '',
        };
        this.text = '';
    }

    setText(text) {
        this.text = text;
        this.document.lineCount = text.split('\n').length;
    }

    edit(callback) {
        const editBuilder = {
            replace: (range, newText) => {
                const start = range.start.line;
                const end = range.end.line;
                const lines = this.text.split('\n');
                const newLines = lines.slice(0, start).concat(newText.split('\n')).concat(lines.slice(end)).join('\n');
                this.setText(newLines);
            },
            insert: (position, newText) => {
                const lines = this.text.split('\n');
                lines.splice(position.line, 0, newText);
                this.setText(lines.join('\n'));
            }
        };
        callback(editBuilder);
    }
}

// Test suite for editing functionalities
suite('Editing Tests', () => {
    let editor;

    setup(() => {
        editor = new MockTextEditor();
    });

    test('Replace text in specific lines', () => {
        editor.setText('Line 1\nLine 2\nLine 3');
        const range = new vscode.Range(new vscode.Position(1, 0), new vscode.Position(2, 0));
        editor.edit(editBuilder => {
            editBuilder.replace(range, 'Replaced Line 2\nReplaced Line 3');
        });
        assert.strictEqual(editor.document.getText(), 'Line 1\nReplaced Line 2\nReplaced Line 3');
    });

    test('Insert code at cursor position', () => {
        editor.setText('Line 1\nLine 2');
        const position = new vscode.Position(1, 0);
        editor.edit(editBuilder => {
            editBuilder.insert(position, 'Inserted Line 2.5\n');
        });
        assert.strictEqual(editor.document.getText(), 'Line 1\nInserted Line 2.5\nLine 2');
    });

    test('Search and replace operations', () => {
        editor.setText('Hello World\nHello Universe');
        const searchText = 'Hello';
        const replaceText = 'Hi';
        const regex = new RegExp(searchText, 'g');
        editor.setText(editor.document.getText().replace(regex, replaceText));
        assert.strictEqual(editor.document.getText(), 'Hi World\nHi Universe');
    });
});

// Test suite for search functionalities
suite('Search Tests', () => {
    let editor;

    setup(() => {
        editor = new MockTextEditor();
    });

    test('Semantic code search', () => {
        editor.setText('function test() {}\nfunction example() {}');
        const searchTerm = 'example';
        const found = editor.document.getText().includes(searchTerm);
        assert.strictEqual(found, true);
    });

    test('Regex-based code search', () => {
        editor.setText('const a = 1;\nconst b = 2;\nconst c = 3;');
        const regex = /const\s+\w+/g;
        const matches = editor.document.getText().match(regex);
        assert.strictEqual(matches.length, 3);
    });
});