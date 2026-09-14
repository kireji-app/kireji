function passFocus() {
 Q(`#terminal_desktop_parts .input`).focus()
}

Q(`body>title-bar`).addEventListener('focus', passFocus)
Q(`body>wallpaper-`).addEventListener('focus', passFocus)

__base()