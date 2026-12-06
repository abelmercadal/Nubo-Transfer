# Nubo Transfer

Página que abre los enlaces de **Nubo Transfer** (Nubo Pass). El contenido va cifrado en el propio enlace, tras «#»: el navegador nunca envía esa parte a ningún servidor (tampoco a GitHub), y se descifra aquí, en tu dispositivo.

Los archivos se bajan cifrados del equipo de Nubo Transfer (tu PC, por Tailscale Funnel) y se descifran aquí; `sw.js` los va guardando en el disco sin tenerlos enteros en memoria.

Se publica desde la carpeta de Nubo Pass (`docs/send/`) con «Publicar en GitHub».
