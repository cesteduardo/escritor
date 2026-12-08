#!/usr/bin/env bash
# Instala o Escritor (AppImage) só para o seu usuário, sem sudo:
#   ~/.local/share/escritor/Escritor.AppImage   o programa
#   ~/.local/share/applications/escritor.desktop o atalho no menu de aplicativos
#
# Uso:
#   ./instalar-linux.sh                    baixa o último lançamento, ícone de sempre
#   ./instalar-linux.sh vermelho           com o ícone do switch Vermelho
#   ./instalar-linux.sh vermelho Escritor-2.9.0-linux-x86_64.AppImage   usa um arquivo já baixado
#   ./instalar-linux.sh --remover          tira o programa e o atalho (as notas ficam)
#
# Cores: original, vermelho, amarelo, preto, creamy, marrom, roxo, azul, turquesa.
# Depois de instalado, o ícone se troca dentro do Escritor: Ajustes → Sons → Ícone do programa.
set -euo pipefail

DADOS="${XDG_DATA_HOME:-$HOME/.local/share}"
PASTA="$DADOS/escritor"
DESTINO="$PASTA/Escritor.AppImage"

if [[ "${1:-}" == "--remover" ]]; then
  rm -f "$DESTINO" "$DADOS/applications/escritor.desktop"
  rm -rf "$PASTA/icones"
  command -v update-desktop-database >/dev/null && update-desktop-database "$DADOS/applications" || true
  echo "Escritor removido. As notas continuam em ~/.config/Escritor."
  exit 0
fi

COR="${1:-original}"
ARQUIVO="${2:-}"
mkdir -p "$PASTA"

if [[ -z "$ARQUIVO" ]]; then
  echo "Procurando o último lançamento do Escritor…"
  URL=$(curl -fsSL https://api.github.com/repos/cesteduardo/escritor/releases/latest \
        | grep -o '"browser_download_url": *"[^"]*\.AppImage"' | head -1 | cut -d'"' -f4)
  [[ -n "$URL" ]] || { echo "Não achei o AppImage no último lançamento." >&2; exit 1; }
  echo "Baixando $(basename "$URL")…"
  curl -fL --progress-bar -o "$DESTINO.novo" "$URL"
else
  cp "$ARQUIVO" "$DESTINO.novo"
fi
# troca pelo nome: funciona mesmo com o Escritor aberto (vale na próxima abertura)
chmod +x "$DESTINO.novo"
mv -f "$DESTINO.novo" "$DESTINO"

# o próprio Escritor grava o atalho e o ícone, sem abrir a janela
"$DESTINO" --icone="$COR"
echo "Pronto: o Escritor está no menu de aplicativos."
