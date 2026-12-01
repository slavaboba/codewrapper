import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('code-wrapper.wrapCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor){
            return;
        }

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);

        if (!selectedText) {
            vscode.window.showInformationMessage('Сначала выделите код!');
            return;
        }




        const choice = await vscode.window.showQuickPick(['if', 'for', 'while'], {
            placeHolder: 'Выберите конструкцию для обертывания'
        });

        if (!choice){
            return;
        }

        

        let promptText = '';
        let defaultVal = '';

        if (choice === 'if') {
            promptText = 'Введите условие для if';
            defaultVal = 'condition';
        } 
        if (choice === 'for') {
            promptText = 'Введите заголовок для for';
            defaultVal = 'let i = 0; i < n; i++';
        } 
        if (choice === 'while') {
            promptText = 'Введите условие для while';
            defaultVal = 'condition';
        }



        const param = await vscode.window.showInputBox({
            prompt: promptText,
            value: defaultVal
        });
        
        if (!param){
            return;
        }



        const line = editor.document.lineAt(selection.start.line);
        const lineText = line.text;
        
        
        const indentMatch = lineText.match(/^[\t ]*/);
        const baseIndent = indentMatch ? indentMatch[0] : '';
        
        

        const useSpaces = editor.options.insertSpaces as boolean;
        const tabSize = editor.options.tabSize as number;
        const indentChar = useSpaces ? ' '.repeat(tabSize) : '\t';

        

        const lines = selectedText.split('\n');
        const indentedLines = lines.map((l) => { return indentChar + l;});

        



        let newCode = baseIndent + `${choice} (${param}) {\n`;
        newCode += indentedLines.join('\n') + '\n';
        newCode += baseIndent + '}'; 

        


        await editor.edit(editBuilder => { editBuilder.replace(selection, newCode);});

        
        
        await vscode.commands.executeCommand('editor.action.formatDocument');
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}