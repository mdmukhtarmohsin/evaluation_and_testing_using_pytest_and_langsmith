const vscode = require('vscode');

// This method is called when your extension is activated
function activate(context) {
    console.log('Congratulations, your extension "cursor-style-agent" is now active!');

    // Register commands
    let disposableEdit = vscode.commands.registerCommand('extension.editCode', editCode);
    let disposableSearch = vscode.commands.registerCommand('extension.searchCode', searchCode);

    context.subscriptions.push(disposableEdit);
    context.subscriptions.push(disposableSearch);
}

// Function to edit code in the active text editor
async function editCode() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor found!');
        return;
    }

    const line = await vscode.window.showInputBox({ prompt: 'Enter line number to edit' });
    const newText = await vscode.window.showInputBox({ prompt: 'Enter new text' });

    if (line && newText) {
        const lineNumber = parseInt(line) - 1; // Convert to zero-based index
        const position = new vscode.Position(lineNumber, 0);
        editor.edit(editBuilder => {
            editBuilder.replace(new vscode.Range(position, position.translate(0, editor.document.lineAt(lineNumber).text.length)), newText);
        });
    }
}

// Function to search code in the active text editor
async function searchCode() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor found!');
        return;
    }

    const searchTerm = await vscode.window.showInputBox({ prompt: 'Enter search term' });
    if (searchTerm) {
        const regex = new RegExp(searchTerm, 'g');
        const text = editor.document.getText();
        const matches = [...text.matchAll(regex)];

        if (matches.length > 0) {
            vscode.window.showInformationMessage(`Found ${matches.length} matches.`);
            matches.forEach(match => {
                const startPos = editor.document.positionAt(match.index);
                const endPos = editor.document.positionAt(match.index + match[0].length);
                const range = new vscode.Range(startPos, endPos);
                editor.selection = new vscode.Selection(startPos, endPos);
                editor.revealRange(range);
            });
        } else {
            vscode.window.showInformationMessage('No matches found.');
        }
    }
}

// This method is called when your extension is deactivated
function deactivate() {}

module.exports = {
    activate,
    deactivate
};