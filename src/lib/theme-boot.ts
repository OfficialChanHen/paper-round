export const THEME_KEY = "paper-round:theme";

// Runs in <head> before first paint so a saved theme never flashes the other one,
// and returning visitors never flash the newcomer headline.
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;if(localStorage.getItem("paper-round:archive:v1"))document.documentElement.dataset.returning=""}catch(e){}`;
