/* A ponte entre o Escritor (a página) e o programa instalado: só o que a
   página precisa para trocar o ícone. No navegador nada disto existe, e a
   escolha do ícone fica escondida. */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('escritorPrograma', {
  icone: () => ipcRenderer.invoke('icone:atual'),
  trocarIcone: (id) => ipcRenderer.invoke('icone:trocar', String(id))
});
