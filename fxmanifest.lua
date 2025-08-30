fx_version "cerulean"
game "gta5"
lua54 "yes"

author "Emulate - Taxzyyy"

client_scripts {
  'client.lua'
}

server_scripts {
  'server.lua'
}

shared_scripts {
  'config.lua',
}

ui_page 'web/build/index.html'

files {
  'web/index.html',
  'web/**/*'
}