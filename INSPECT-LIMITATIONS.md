# Browser inspection and source protection

This site is a static HTML/CSS/JavaScript website. A browser must download its HTML, stylesheets, scripts, fonts, and images to render the page. Therefore visitors can inspect the DOM in Elements and view downloaded resources in Network and Sources. Client-side code cannot reliably disable or conceal those browser tools.

This release keeps the site's runtime files and behavior unchanged. The `.git` directory has been excluded from the delivery archive so repository history and local Git metadata are not shipped with the site.

For stronger protection of valuable logic, move that logic to a server-side API and send only the result needed by the browser. Never put API secrets, passwords, private keys, or privileged credentials in frontend files. Minification/obfuscation can make source less readable, but it does not make it secret.
