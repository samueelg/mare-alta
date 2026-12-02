@echo off
rem Inicializador do jogo Mare Alta: basta dar dois cliques. Precisa apenas do Node.js instalado.
title Mare Alta - nao feche esta janela enquanto joga
pushd "%~dp0"

if not exist "servidor.cjs" goto sem_arquivos
if not exist "index.html" goto sem_arquivos

set "NODE_EXE="
for %%I in (node.exe) do set "NODE_EXE=%%~$PATH:I"
if defined NODE_EXE goto rodar
if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if defined NODE_EXE goto rodar
if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE_EXE=%LocalAppData%\Programs\nodejs\node.exe"
if defined NODE_EXE goto rodar
goto sem_node

:rodar
echo.
echo   Iniciando o Mare Alta...
"%NODE_EXE%" servidor.cjs %*
echo.
echo   O jogo foi encerrado.
goto fim

:sem_arquivos
echo.
echo   Nao encontrei os arquivos do jogo.
echo.
echo   Se voce abriu este arquivo por dentro do .zip, faca assim:
echo     1. Feche esta janela.
echo     2. Clique com o botao direito no .zip e escolha "Extrair tudo".
echo     3. Abra a pasta extraida e clique duas vezes em INICIAR-JOGO.bat.
goto fim

:sem_node
echo.
echo   O Node.js nao esta instalado neste computador.
echo.
echo     1. Acesse  https://nodejs.org/pt
echo     2. Baixe a versao LTS e instale (pode avancar em todas as telas).
echo     3. Clique duas vezes em INICIAR-JOGO.bat de novo.
goto fim

:fim
echo.
pause
popd
