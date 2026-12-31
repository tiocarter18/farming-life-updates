# Servidor de atualizações — Farming Life Simulator
Carter Interactive · Versão inicial hospedada: 0.8.0

Este projeto está pronto para publicação na Vercel. Nenhum backend pago, API key ou banco de dados é necessário.

## Publicar pelo GitHub e Vercel

1. Extraia este ZIP.
2. Crie um NOVO repositório GitHub, por exemplo farming-life-updates. Não use o repositório Carter TV.
3. Envie a pasta public inteira e o arquivo vercel.json para a raiz do repositório. O README é opcional.
4. Acesse https://vercel.com/new, importe o novo repositório e escolha o framework **Other**.
5. Se solicitado, configure a pasta de saída como public, sem comando de build. Clique em Deploy.
6. Copie o endereço **de produção** do projeto, normalmente https://NOME-DO-PROJETO.vercel.app.
7. Abra esse endereço + /latest.json num navegador sem login. Deve aparecer JSON com versionCode, versionName, apk e sha256. O link do APK deve baixar o arquivo. Se houver proteção de acesso, o servidor precisa permitir leitura pública desses arquivos.
8. Instale o APK v0.8 no celular por cima do anterior.
9. No jogo, toque na engrenagem → Atualizações do jogo → Configurar servidor Vercel. Cole o endereço HTTPS de produção (não é necessário incluir /latest.json). Salve, autorize as notificações se desejar e toque em Verificar atualizações.

A versão 0.8 é a primeira com atualizador. Como ela também é a versão publicada inicialmente, o jogo deverá informar que está atualizado.

## Publicar uma nova versão no futuro

- O novo APK DEVE usar o mesmo identificador com.carterinteractive.farminglife, a mesma chave digital de assinatura e um versionCode maior (por exemplo 9, versão 0.9.0).
- Envie o APK para public/downloads com um nome novo; mantenha o APK anterior caso queira disponibilizá-lo.
- Atualize public/latest.json: versionCode, versionName, apk, sha256 e notes. O campo apk deve ser um caminho HTTPS relativo deste mesmo servidor, por exemplo /downloads/Farming-Life-Simulator-v0.9.apk.
- O SHA-256 deve corresponder ao arquivo exato. No PC: sha256sum ARQUIVO.apk, ou no Windows PowerShell Get-FileHash ARQUIVO.apk -Algorithm SHA256.
- Faça commit dos dois arquivos juntos; a Vercel publica a versão nova. O jogo então detectará a nova versão nas consultas automáticas ou manuais.
- A notificação de segundo plano é agendada pelo Android aproximadamente a cada hora, mas o sistema pode adiar por bateria, rede, modo economia, força de parada ou restrições do aparelho. Não é notificação push instantânea.
- O usuário deve confirmar a instalação no Android. Não há atualização silenciosa, e o usuário pode precisar permitir instalações a partir deste aplicativo.
- Não envie chaves privadas de assinatura, senhas ou arquivos de keystore ao GitHub/Vercel.

## Conteúdo do manifesto
- versionCode: inteiro crescente, usado para comparar versões.
- versionName: nome exibido.
- apk: caminho do APK no mesmo domínio.
- sha256: hash hexadecimal de 64 caracteres, validado antes da instalação.
- notes: descrição breve das novidades.

## Estado
Pacote preparado, não publicado. A integridade do APK e do manifesto foram verificadas localmente. É necessário publicar este projeto e testar em um dispositivo Android.
