# Create start.sh in your project folder
@"
#!/bin/bash
npm install
node server.js
"@ | Out-File -FilePath .\start.sh -Encoding utf8